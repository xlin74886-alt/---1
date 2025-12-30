import uuid
from contextlib import contextmanager
from typing import Optional
from datetime import datetime

import pymysql
from pymysql.cursors import DictCursor

from MCP.db_config import DB_CONFIG


def _get_connection():
    """创建并返回一个新的数据库连接"""
    return pymysql.connect(
        host=DB_CONFIG["host"],
        port=DB_CONFIG["port"],
        user=DB_CONFIG["user"],
        password=DB_CONFIG["password"],
        database=DB_CONFIG["database"],
        charset=DB_CONFIG["charset"],
        cursorclass=DictCursor,
        autocommit=True,
    )


@contextmanager
def db_cursor():
    """上下文管理器：获取游标，结束后自动关闭连接"""
    conn = _get_connection()
    try:
        with conn.cursor() as cur:
            yield cur
    finally:
        conn.close()


def init_db():
    """初始化数据库，创建对话记录表（若不存在）"""
    create_logs_sql = """
    CREATE TABLE IF NOT EXISTS conversation_logs (
        id INT AUTO_INCREMENT PRIMARY KEY,
        conversation_id VARCHAR(64) NOT NULL,
        role VARCHAR(16) NOT NULL,
        content TEXT NOT NULL,
        created_at DATETIME NOT NULL
    ) CHARACTER SET utf8mb4;
    """

    create_docs_sql = """
    CREATE TABLE IF NOT EXISTS documents (
        id BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT '文档ID',
        name VARCHAR(255) NOT NULL COMMENT '文档名称',
        file_name VARCHAR(255) NOT NULL COMMENT '原始文件名（含扩展名）',
        file_url VARCHAR(500) NOT NULL COMMENT '文件存储URL',
        file_size BIGINT NOT NULL DEFAULT 0 COMMENT '文件大小（字节）',
        file_extension VARCHAR(10) NOT NULL COMMENT '文件扩展名',
        mime_type VARCHAR(100) DEFAULT NULL COMMENT '文件MIME类型',
        type ENUM('manual','technical','safety','specification','training','quality') NOT NULL COMMENT '文档类型',
        status ENUM('published','draft','reviewing','archived') NOT NULL DEFAULT 'draft' COMMENT '文档状态',
        description TEXT DEFAULT NULL COMMENT '文档描述',
        uploader_id BIGINT NOT NULL COMMENT '上传人ID',
        uploader_name VARCHAR(100) NOT NULL COMMENT '上传人姓名',
        downloads INT NOT NULL DEFAULT 0 COMMENT '下载次数',
        views INT NOT NULL DEFAULT 0 COMMENT '查看次数',
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
        deleted_at TIMESTAMP NULL DEFAULT NULL COMMENT '删除时间（软删除）',
        INDEX idx_type(type),
        INDEX idx_status(status),
        INDEX idx_uploader_id(uploader_id),
        INDEX idx_created_at(created_at),
        INDEX idx_file_extension(file_extension)
    ) CHARACTER SET utf8mb4 COMMENT '文档管理表';
    """

    with db_cursor() as cur:
        cur.execute(create_logs_sql)
        cur.execute(create_docs_sql)


def start_conversation() -> str:
    """生成新的 conversation_id 返回"""
    return uuid.uuid4().hex


def save_message(conversation_id: str, role: str, content: str):
    """保存单条消息到数据库"""
    insert_sql = (
        "INSERT INTO conversation_logs (conversation_id, role, content, created_at) "
        "VALUES (%s, %s, %s, %s)"
    )
    with db_cursor() as cur:
        cur.execute(insert_sql, (conversation_id, role, content, datetime.utcnow()))


def fetch_recent_messages(conversation_id: str, limit: int = 10):
    """获取指定会话最近 limit 条消息，按时间倒序返回列表"""
    query_sql = (
        "SELECT role, content, created_at FROM conversation_logs "
        "WHERE conversation_id = %s ORDER BY id DESC LIMIT %s"
    )
    with db_cursor() as cur:
        cur.execute(query_sql, (conversation_id, limit))
        return cur.fetchall()


def list_conversations(limit: int = 20):
    """列出最近活跃的 conversation_id 列表 (按最新消息时间倒序)"""
    query_sql = (
        "SELECT conversation_id, MAX(created_at) AS last_time FROM conversation_logs "
        "GROUP BY conversation_id ORDER BY last_time DESC LIMIT %s"
    )
    with db_cursor() as cur:
        cur.execute(query_sql, (limit,))
        return cur.fetchall()


def fetch_employee_by_name(name: str):
    """根据员工姓名精确查询员工信息，返回 dict 或 None"""
    query_sql = "SELECT * FROM employees WHERE name = %s LIMIT 1"
    with db_cursor() as cur:
        cur.execute(query_sql, (name,))
        return cur.fetchone()


def fetch_employee_in_text(text: str):
    """从给定文本中尝试提取出与数据库中姓名匹配的员工记录。
    遍历 employees 表，若某姓名作为子串出现在 text 中，则返回该员工记录。
    """
    # 先一次性取出所有姓名及 id
    query_sql = "SELECT * FROM employees"
    with db_cursor() as cur:
        cur.execute(query_sql)
        rows = cur.fetchall()
        for row in rows:
            if row["name"] in text:
                return row
    return None


# 文档查询函数


def fetch_document_by_name(name: str):
    """按文档名称精确匹配"""
    sql = "SELECT * FROM documents WHERE name = %s OR file_name = %s LIMIT 1"
    with db_cursor() as cur:
        cur.execute(sql, (name, name))
        return cur.fetchone()


def fetch_documents_by_type(doc_type: str, limit: int = 10):
    """根据文档类型查询"""
    sql = "SELECT * FROM documents WHERE type = %s LIMIT %s"
    with db_cursor() as cur:
        cur.execute(sql, (doc_type, limit))
        return cur.fetchall()


def fetch_document_in_text(text: str):
    """根据用户文本模糊匹配文档名称或文件名"""
    sql = "SELECT * FROM documents"
    with db_cursor() as cur:
        cur.execute(sql)
        rows = cur.fetchall()
        for row in rows:
            if row["name"] in text or row["file_name"] in text:
                return row
    return None 