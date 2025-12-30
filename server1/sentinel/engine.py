import json
import threading
import time
from datetime import datetime
from typing import Any, Dict, List

from flask import current_app

from models import db
from .sentinel_models import SentinelRuleSet, SentinelRun
from .nodes import NODE_REGISTRY


class SentinelEngine:
    def __init__(self, app=None):
        self._thread = None
        self._stop = threading.Event()
        self._app = app

    def start(self, app):
        if self._thread and self._thread.is_alive():
            return
        self._stop.clear()
        self._app = app
        self._thread = threading.Thread(target=self._loop, name="sentinel-engine", daemon=True)
        self._thread.start()

    def stop(self):
        self._stop.set()
        if self._thread:
            self._thread.join(timeout=3)

    def _loop(self):
        with self._app.app_context():
            while not self._stop.is_set():
                try:
                    self._tick()
                except Exception as e:
                    print(f"[Sentinel] tick error: {e}")
                time.sleep(1)

    def _tick(self):
        # Ensure schema before any read
        try:
            ensure_sentinel_schema()
        except Exception as _:
            pass
        now = datetime.utcnow()
        enabled_sets: List[SentinelRuleSet] = (
            SentinelRuleSet.query.filter_by(enabled=True).all()
        )
        for rs in enabled_sets:
            last = rs.last_run_at or datetime.fromtimestamp(0)
            if (now - last).total_seconds() >= max(1, rs.schedule_seconds):
                self._run_ruleset(rs)

    def _run_ruleset(self, rs: SentinelRuleSet):
        run = SentinelRun(ruleset_id=rs.id, status='running', started_at=datetime.utcnow())
        db.session.add(run)
        db.session.commit()
        try:
            ctx: Dict[str, Any] = {"turbine_id": rs.turbine_id}
            definition = json.loads(rs.definition_json)
            nodes: List[Dict[str, Any]] = definition.get("nodes") or []
            for node in nodes:
                node_type = node.get("type")
                func = NODE_REGISTRY.get(node_type)
                if not func:
                    raise ValueError(f"未知节点类型: {node_type}")
                ctx = func(ctx, node.get("config") or {})
            run.status = 'success'
            run.result_json = json.dumps({"ctx": ctx}, ensure_ascii=False)
        except Exception as e:
            run.status = 'failed'
            run.error = str(e)
        finally:
            run.finished_at = datetime.utcnow()
            rs.last_run_at = datetime.utcnow()
            db.session.commit()


engine_singleton = SentinelEngine()


def ensure_sentinel_schema():
    """Ensure sentinel tables have required columns (minimal auto-migration)."""
    try:
        engine = db.engine
        with engine.connect() as conn:
            # Only for MySQL
            # Check and add 'owner' column
            result = conn.exec_driver_sql(
                """
                SELECT COUNT(1) AS cnt
                FROM information_schema.COLUMNS
                WHERE TABLE_SCHEMA = DATABASE()
                  AND TABLE_NAME = 'sentinel_rulesets'
                  AND COLUMN_NAME = 'owner'
                """
            ).fetchone()
            if result and int(result[0]) == 0:
                conn.exec_driver_sql("ALTER TABLE sentinel_rulesets ADD COLUMN owner VARCHAR(100) NULL COMMENT '负责人/创建人'")

            # Check and add 'description' column
            result = conn.exec_driver_sql(
                """
                SELECT COUNT(1) AS cnt
                FROM information_schema.COLUMNS
                WHERE TABLE_SCHEMA = DATABASE()
                  AND TABLE_NAME = 'sentinel_rulesets'
                  AND COLUMN_NAME = 'description'
                """
            ).fetchone()
            if result and int(result[0]) == 0:
                conn.exec_driver_sql("ALTER TABLE sentinel_rulesets ADD COLUMN description VARCHAR(500) NULL COMMENT '规则集描述'")

            # task_type
            result = conn.exec_driver_sql(
                """
                SELECT COUNT(1) AS cnt
                FROM information_schema.COLUMNS
                WHERE TABLE_SCHEMA = DATABASE()
                  AND TABLE_NAME = 'sentinel_rulesets'
                  AND COLUMN_NAME = 'task_type'
                """
            ).fetchone()
            if result and int(result[0]) == 0:
                conn.exec_driver_sql("ALTER TABLE sentinel_rulesets ADD COLUMN task_type VARCHAR(50) NULL COMMENT '任务类型'")

            # priority
            result = conn.exec_driver_sql(
                """
                SELECT COUNT(1) AS cnt
                FROM information_schema.COLUMNS
                WHERE TABLE_SCHEMA = DATABASE()
                  AND TABLE_NAME = 'sentinel_rulesets'
                  AND COLUMN_NAME = 'priority'
                """
            ).fetchone()
            if result and int(result[0]) == 0:
                conn.exec_driver_sql("ALTER TABLE sentinel_rulesets ADD COLUMN priority ENUM('low','medium','high','urgent') NULL DEFAULT 'medium' COMMENT '优先级'")

            # scheduled_start_at
            result = conn.exec_driver_sql(
                """
                SELECT COUNT(1) AS cnt
                FROM information_schema.COLUMNS
                WHERE TABLE_SCHEMA = DATABASE()
                  AND TABLE_NAME = 'sentinel_rulesets'
                  AND COLUMN_NAME = 'scheduled_start_at'
                """
            ).fetchone()
            if result and int(result[0]) == 0:
                conn.exec_driver_sql("ALTER TABLE sentinel_rulesets ADD COLUMN scheduled_start_at DATETIME NULL COMMENT '计划开始时间'")

            # agent_group
            result = conn.exec_driver_sql(
                """
                SELECT COUNT(1) AS cnt
                FROM information_schema.COLUMNS
                WHERE TABLE_SCHEMA = DATABASE()
                  AND TABLE_NAME = 'sentinel_rulesets'
                  AND COLUMN_NAME = 'agent_group'
                """
            ).fetchone()
            if result and int(result[0]) == 0:
                conn.exec_driver_sql("ALTER TABLE sentinel_rulesets ADD COLUMN agent_group VARCHAR(100) NULL COMMENT 'Agent组'")

            # runtime_seconds
            result = conn.exec_driver_sql(
                """
                SELECT COUNT(1) AS cnt
                FROM information_schema.COLUMNS
                WHERE TABLE_SCHEMA = DATABASE()
                  AND TABLE_NAME = 'sentinel_rulesets'
                  AND COLUMN_NAME = 'runtime_seconds'
                """
            ).fetchone()
            if result and int(result[0]) == 0:
                conn.exec_driver_sql("ALTER TABLE sentinel_rulesets ADD COLUMN runtime_seconds BIGINT UNSIGNED NOT NULL DEFAULT 0 COMMENT '累计运行时长(秒)'")

    except Exception as e:
        print(f"[Sentinel] ensure_sentinel_schema error: {e}")


