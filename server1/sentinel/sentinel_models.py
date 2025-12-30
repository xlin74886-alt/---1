from datetime import datetime
from typing import Optional

from models import db


class SentinelRuleSet(db.Model):
    __tablename__ = 'sentinel_rulesets'

    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    name = db.Column(db.String(100), nullable=False, comment='规则集名称')
    description = db.Column(db.String(500), nullable=True, comment='规则集描述')
    owner = db.Column(db.String(100), nullable=True, comment='负责人/创建人')
    task_type = db.Column(db.String(50), nullable=True, comment='任务类型')
    priority = db.Column(db.Enum('low', 'medium', 'high', 'urgent'), nullable=True, default='medium', comment='优先级')
    scheduled_start_at = db.Column(db.DateTime, nullable=True, comment='计划开始时间')
    agent_group = db.Column(db.String(100), nullable=True, comment='Agent组')
    turbine_id = db.Column(db.String(20), nullable=False, comment='作用风机编号（单风机场景）')
    schedule_seconds = db.Column(db.Integer, nullable=False, default=30, comment='执行周期（秒）')
    cooldown_minutes = db.Column(db.Integer, nullable=False, default=5, comment='告警/弹窗冷却时间（分钟）')
    enabled = db.Column(db.Boolean, nullable=False, default=True, comment='是否启用')
    definition_json = db.Column(db.Text, nullable=False, comment='规则集定义JSON（含nodes/edges等）')
    runtime_seconds = db.Column(db.BigInteger, nullable=False, default=0, comment='累计运行时长（秒）')
    last_run_at = db.Column(db.DateTime, nullable=True, comment='上次执行时间')
    created_at = db.Column(db.DateTime, nullable=False, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, nullable=False, default=datetime.utcnow, onupdate=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'description': self.description,
            'owner': self.owner,
            'turbine_id': self.turbine_id,
            'task_type': self.task_type,
            'priority': self.priority,
            'scheduled_start_at': self.scheduled_start_at.isoformat() if self.scheduled_start_at else None,
            'agent_group': self.agent_group,
            'schedule_seconds': self.schedule_seconds,
            'cooldown_minutes': self.cooldown_minutes,
            'enabled': self.enabled,
            'runtime_seconds': int(self.runtime_seconds or 0),
            'last_run_at': self.last_run_at.isoformat() if self.last_run_at else None,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None,
        }


class SentinelRun(db.Model):
    __tablename__ = 'sentinel_runs'

    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    ruleset_id = db.Column(db.Integer, db.ForeignKey('sentinel_rulesets.id'), nullable=False)
    status = db.Column(db.Enum('pending', 'running', 'success', 'failed'), nullable=False, default='pending')
    started_at = db.Column(db.DateTime, nullable=True)
    finished_at = db.Column(db.DateTime, nullable=True)
    result_json = db.Column(db.Text, nullable=True)
    error = db.Column(db.Text, nullable=True)
    created_at = db.Column(db.DateTime, nullable=False, default=datetime.utcnow)

    ruleset = db.relationship('SentinelRuleSet', backref=db.backref('runs', lazy=True))

    def to_dict(self):
        return {
            'id': self.id,
            'ruleset_id': self.ruleset_id,
            'status': self.status,
            'started_at': self.started_at.isoformat() if self.started_at else None,
            'finished_at': self.finished_at.isoformat() if self.finished_at else None,
            'result_json': self.result_json,
            'error': self.error,
            'created_at': self.created_at.isoformat() if self.created_at else None,
        }


