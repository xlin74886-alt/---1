import json
from datetime import datetime, timedelta
from typing import Any, Dict, List

from models import db, Alerts, Notification, WindTurbineStatus
from routes.ai_diagnosis_routes import DeepSeekClient
from .expr import eval_expr


SEVERITY_ORDER = {"low": 0, "medium": 1, "high": 2}
LEVEL_ORDER = {"一般": 0, "重要": 1, "紧急": 2}
LEVEL_CAPS = {"low": "一般", "medium": "重要", "high": "紧急"}


def _extract_json_block(text: str) -> Dict[str, Any]:
    if not text:
        return {}
    s = text.find("{")
    e = text.rfind("}")
    if s >= 0 and e >= 0 and e > s:
        try:
            return json.loads(text[s : e + 1])
        except Exception:
            return {}
    return {}


def node_db_fetch_status(ctx: Dict[str, Any], config: Dict[str, Any]) -> Dict[str, Any]:
    turbine_id = config.get("turbine_id") or ctx.get("turbine_id")
    if not turbine_id:
        raise ValueError("db.fetch_status 需要 turbine_id")
    latest = (
        WindTurbineStatus.query.filter_by(turbine_id=turbine_id)
        .order_by(WindTurbineStatus.last_updated.desc())
        .first()
    )
    if not latest:
        raise ValueError(f"未找到风机 {turbine_id} 的状态数据")
    status = latest.to_dict()
    ctx["turbine_id"] = turbine_id
    ctx["status"] = status
    return ctx


def node_rule_eval(ctx: Dict[str, Any], config: Dict[str, Any]) -> Dict[str, Any]:
    status = ctx.get("status") or {}
    rules: List[Dict[str, Any]] = config.get("rules") or []
    combine = (config.get("combine") or "any").lower()
    matched_labels: List[str] = []
    max_severity = None
    any_triggered = False
    all_triggered = True if rules else False
    for rule in rules:
        expr = rule.get("when")
        ok = bool(eval_expr(expr, {"status": status, "ctx": ctx}))
        if ok:
            any_triggered = True
            matched_labels.append(rule.get("message") or rule.get("id") or "rule")
            sev = (rule.get("severity") or "low").lower()
            if max_severity is None or SEVERITY_ORDER.get(sev, 0) > SEVERITY_ORDER.get(max_severity, 0):
                max_severity = sev
        else:
            all_triggered = False
    triggered = any_triggered if combine == "any" else all_triggered
    ctx["rule"] = {
        "any_triggered": any_triggered,
        "all_triggered": all_triggered,
        "combine": combine,
        "triggered": triggered,
        "matched_labels": matched_labels,
        "max_severity": max_severity or "low",
    }
    return ctx


def node_ai_evaluate(ctx: Dict[str, Any], config: Dict[str, Any]) -> Dict[str, Any]:
    status = ctx.get("status") or {}
    rule = ctx.get("rule") or {}
    policy = {
        "risk_threshold": float(config.get("risk_threshold", 0.7)),
        "allowed_actions": config.get("allowed_actions") or ["create_alert", "send_notification"],
    }
    client = DeepSeekClient()
    prompt = (
        "你是风机监管助手。必须严格依据提供的‘状态JSON’与‘规则结果JSON’判断，禁止引用任何文档/知识库/外部资料。\n"
        "仅输出JSON且仅含: {need_alert, risk_score, level, reasons, actions}。\n"
        "严重度上限: high→紧急, medium→重要, low→一般；不得超过规则最大严重度。\n"
        f"状态(JSON): {json.dumps(status, ensure_ascii=False)}\n"
        f"规则结果(JSON): {json.dumps(rule, ensure_ascii=False)}\n"
        "输出示例: {\"need_alert\":true,\"risk_score\":0.81,\"level\":\"重要\",\"reasons\":[""],\"actions\":[\"create_alert\"]}"
    )
    res = client.chat_completion(
        [{"role": "user", "content": prompt}],
        temperature=0.2,
        max_tokens=600,
    )
    content = (res or {}).get("choices", [{}])[0].get("message", {}).get("content", "")
    out = _extract_json_block(content) or {}
    # 后端收敛
    cap = LEVEL_CAPS.get((rule.get("max_severity") or "low"), "一般")
    lvl = out.get("level") or "一般"
    if LEVEL_ORDER.get(lvl, 0) > LEVEL_ORDER.get(cap, 0):
        out["level"] = cap
    out["risk_score"] = float(out.get("risk_score") or 0.0)
    out["need_alert"] = bool(out.get("need_alert") or rule.get("triggered"))
    actions = [a for a in (out.get("actions") or []) if a in policy["allowed_actions"]]
    out["actions"] = actions
    ctx["ai"] = out
    return ctx


def node_ai_generate_popup(ctx: Dict[str, Any], config: Dict[str, Any]) -> Dict[str, Any]:
    status = ctx.get("status") or {}
    rule = ctx.get("rule") or {}
    ai_eval = ctx.get("ai") or {}
    client = DeepSeekClient()
    prompt = (
        "你是风机监管系统的告警文案助手。仅基于输入生成中文弹窗标题(≤30字)与内容(≤120字)。\n"
        "必须输出JSON且仅含: {title, content, tone}；禁止链接/HTML/Markdown。\n"
        f"状态(JSON): {json.dumps(status, ensure_ascii=False)}\n"
        f"规则结果(JSON): {json.dumps(rule, ensure_ascii=False)}\n"
        f"AI裁决(JSON): {json.dumps(ai_eval, ensure_ascii=False)}\n"
        "输出: {\"title\":\"...\",\"content\":\"...\",\"tone\":\"concise\"}"
    )
    res = client.chat_completion(
        [{"role": "user", "content": prompt}],
        temperature=0.2,
        max_tokens=int(config.get("max_tokens", 400)),
    )
    content = (res or {}).get("choices", [{}])[0].get("message", {}).get("content", "")
    j = _extract_json_block(content) or {}
    title = (j.get("title") or "").strip()[:30]
    body = (j.get("content") or "").strip()[:120]
    if not title or not body:
        labels = "、".join((rule.get("matched_labels") or []))
        level = (ai_eval.get("level") or "一般").strip()
        title = f"{ctx.get('turbine_id','风机')} {level}"
        body = f"命中规则：{labels}。建议复检并按预案处理。"
    ctx["popup"] = {"title": title, "content": body, "tone": j.get("tone") or "concise"}
    return ctx


def _calc_alert_level(ctx: Dict[str, Any], config: Dict[str, Any]) -> str:
    status = ctx.get("status") or {}
    rule = ctx.get("rule") or {}
    ai_eval = ctx.get("ai") or {}
    level_rules = config.get("level_when") or []
    for lr in level_rules:
        cond = lr.get("when") or "true"
        ok = bool(eval_expr(cond, {"status": status, "ctx": ctx}))
        if ok:
            return lr.get("level") or "一般"
    return ai_eval.get("level") or LEVEL_CAPS.get(rule.get("max_severity") or "low", "一般")


def node_alert_create(ctx: Dict[str, Any], config: Dict[str, Any]) -> Dict[str, Any]:
    turbine_id = ctx.get("turbine_id")
    if not turbine_id:
        raise ValueError("alert.create 需要 ctx.turbine_id")
    level = _calc_alert_level(ctx, config)
    ctx["alert_level"] = level
    alert_type = config.get("alert_type") or "设备预警"
    cooldown_minutes = int(config.get("cooldown_minutes", 5))
    now = datetime.utcnow()
    labels = ",".join((ctx.get("rule", {}).get("matched_labels") or []))
    reason_summary = ";".join((ctx.get("ai", {}).get("reasons") or []))
    description = config.get("description_template") or f"命中规则:{labels}; 理由:{reason_summary}"
    # 防抖：在冷却期内避免重复
    window_start = now - timedelta(minutes=cooldown_minutes)
    exists = (
        Alerts.query.filter(
            Alerts.turbine_id == turbine_id,
            Alerts.alert_type == alert_type,
            Alerts.alert_time >= window_start,
        )
        .order_by(Alerts.alert_time.desc())
        .first()
    )
    if not exists:
        alert = Alerts(
            turbine_id=turbine_id,
            alert_type=alert_type,
            alert_level=level,
            alert_time=now,
            description=description,
            is_resolved=False,
        )
        db.session.add(alert)
        db.session.commit()
    return ctx


def node_ui_popup(ctx: Dict[str, Any], config: Dict[str, Any]) -> Dict[str, Any]:
    popup = ctx.get("popup") or {}
    title = popup.get("title") or (config.get("title") or "系统弹窗")
    content = popup.get("content") or (config.get("template") or "")
    notif = Notification(
        title=title,
        content=content,
        date=datetime.utcnow(),
        author="Sentinel",
        type="弹窗",
    )
    db.session.add(notif)
    db.session.commit()
    return ctx


NODE_REGISTRY = {
    "db.fetch_status": node_db_fetch_status,
    "rule.eval": node_rule_eval,
    "ai.evaluate": node_ai_evaluate,
    "ai.generate_popup": node_ai_generate_popup,
    "alert.create": node_alert_create,
    "ui.popup": node_ui_popup,
}


