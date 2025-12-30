from flask import Blueprint, request, jsonify
import json
from models import db
from sentinel.sentinel_models import SentinelRuleSet, SentinelRun
from sentinel.engine import engine_singleton


sentinel_bp = Blueprint('sentinel', __name__)


@sentinel_bp.route('/sentinel/rulesets', methods=['GET'])
def list_rulesets():
    rs = SentinelRuleSet.query.order_by(SentinelRuleSet.created_at.desc()).all()
    return jsonify({'rulesets': [r.to_dict() for r in rs]}), 200


@sentinel_bp.route('/sentinel/rulesets', methods=['POST'])
def create_ruleset():
    data = request.get_json() or {}
    required = ['name', 'turbine_id', 'definition_json']
    for f in required:
        if f not in data or not data[f]:
            return jsonify({'error': f'缺少必需字段: {f}'}), 400
    rs = SentinelRuleSet(
        name=data['name'],
        description=data.get('description'),
        owner=data.get('owner'),
        task_type=data.get('task_type'),
        priority=data.get('priority', 'medium'),
        scheduled_start_at=data.get('scheduled_start_at'),
        agent_group=data.get('agent_group'),
        turbine_id=data['turbine_id'],
        schedule_seconds=int(data.get('schedule_seconds', 30)),
        cooldown_minutes=int(data.get('cooldown_minutes', 5)),
        enabled=bool(data.get('enabled', True)),
        definition_json=data['definition_json'],
        runtime_seconds=int(data.get('runtime_seconds', 0)),
    )
    db.session.add(rs)
    db.session.commit()
    return jsonify({'message': '创建成功', 'ruleset': rs.to_dict()}), 201


@sentinel_bp.route('/sentinel/rulesets/<int:rid>', methods=['PUT'])
def update_ruleset(rid: int):
    rs = SentinelRuleSet.query.get(rid)
    if not rs:
        return jsonify({'error': '规则集不存在'}), 404
    data = request.get_json() or {}
    if 'name' in data:
        rs.name = data['name']
    if 'description' in data:
        rs.description = data['description']
    if 'owner' in data:
        rs.owner = data['owner']
    if 'task_type' in data:
        rs.task_type = data['task_type']
    if 'priority' in data:
        rs.priority = data['priority']
    if 'scheduled_start_at' in data:
        rs.scheduled_start_at = data['scheduled_start_at']
    if 'agent_group' in data:
        rs.agent_group = data['agent_group']
    if 'turbine_id' in data:
        rs.turbine_id = data['turbine_id']
    if 'schedule_seconds' in data:
        rs.schedule_seconds = int(data['schedule_seconds'])
    if 'cooldown_minutes' in data:
        rs.cooldown_minutes = int(data['cooldown_minutes'])
    if 'enabled' in data:
        rs.enabled = bool(data['enabled'])
    if 'definition_json' in data:
        rs.definition_json = data['definition_json']
    if 'runtime_seconds' in data:
        rs.runtime_seconds = int(data['runtime_seconds'])
    db.session.commit()
    return jsonify({'message': '更新成功', 'ruleset': rs.to_dict()}), 200


@sentinel_bp.route('/sentinel/rulesets/<int:rid>', methods=['GET'])
def get_ruleset(rid: int):
    rs = SentinelRuleSet.query.get(rid)
    if not rs:
        return jsonify({'error': '规则集不存在'}), 404
    return jsonify({'ruleset': rs.to_dict(), 'definition_json': rs.definition_json}), 200


@sentinel_bp.route('/sentinel/rulesets/<int:rid>', methods=['DELETE'])
def delete_ruleset(rid: int):
    rs = SentinelRuleSet.query.get(rid)
    if not rs:
        return jsonify({'error': '规则集不存在'}), 404
    db.session.delete(rs)
    db.session.commit()
    return jsonify({'message': '删除成功'}), 200


@sentinel_bp.route('/sentinel/rulesets/<int:rid>/enable', methods=['POST'])
def enable_ruleset(rid: int):
    rs = SentinelRuleSet.query.get(rid)
    if not rs:
        return jsonify({'error': '规则集不存在'}), 404
    rs.enabled = True
    db.session.commit()
    return jsonify({'message': '已启用'}), 200


@sentinel_bp.route('/sentinel/rulesets/<int:rid>/disable', methods=['POST'])
def disable_ruleset(rid: int):
    rs = SentinelRuleSet.query.get(rid)
    if not rs:
        return jsonify({'error': '规则集不存在'}), 404
    rs.enabled = False
    db.session.commit()
    return jsonify({'message': '已禁用'}), 200


@sentinel_bp.route('/sentinel/runs', methods=['GET'])
def list_runs():
    rid = request.args.get('ruleset_id')
    q = SentinelRun.query
    if rid:
        q = q.filter(SentinelRun.ruleset_id == int(rid))
    runs = q.order_by(SentinelRun.created_at.desc()).limit(200).all()
    return jsonify({'runs': [r.to_dict() for r in runs]}), 200


@sentinel_bp.route('/sentinel/rulesets/<int:rid>/run-now', methods=['POST'])
def run_now(rid: int):
    # 简化：直接将 last_run_at 置为很早，下一次 tick 会立刻执行
    rs = SentinelRuleSet.query.get(rid)
    if not rs:
        return jsonify({'error': '规则集不存在'}), 404
    rs.last_run_at = None
    db.session.commit()
    return jsonify({'message': '已调度立即执行'}), 200


@sentinel_bp.route('/sentinel/rulesets/<int:rid>/runtime', methods=['POST'])
def report_runtime(rid: int):
    """前端周期上报累计运行时长（秒）。"""
    rs = SentinelRuleSet.query.get(rid)
    if not rs:
        return jsonify({'error': '规则集不存在'}), 404
    data = request.get_json() or {}
    seconds = int(data.get('runtime_seconds', 0))
    if seconds < 0:
        return jsonify({'error': 'runtime_seconds 必须为非负整数'}), 400
    rs.runtime_seconds = seconds
    db.session.commit()
    return jsonify({'message': 'runtime_seconds 已更新', 'ruleset': rs.to_dict()}), 200


