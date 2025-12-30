-- 风力发电机实时监控系统数据库修复脚本
-- 解决alerts表枚举值不匹配问题

USE lx0783;

-- 1. 修改alerts表的alert_type枚举，添加新的监控警告类型
ALTER TABLE alerts 
MODIFY COLUMN alert_type ENUM(
    '风机故障',
    '传感器异常', 
    '通信中断',
    '性能下降',
    '温度过高',
    '振动异常',        -- 新增
    '功率异常',        -- 新增
    '设备故障',        -- 新增
    '设备预警',        -- 新增
    '系统温度过高',    -- 新增
    '超速运行',        -- 新增
    '转速异常'         -- 新增
) NOT NULL COMMENT '告警类型';

-- 2. 查看修改后的表结构
DESCRIBE alerts;

-- 3. 测试插入新类型的警告记录
INSERT INTO alerts (turbine_id, alert_type, alert_level, alert_time, description, is_resolved) 
VALUES 
('F01', '振动异常', '紧急', NOW(), '测试振动异常警告', FALSE),
('F02', '功率异常', '重要', NOW(), '测试功率异常警告', FALSE),
('F03', '设备故障', '紧急', NOW(), '测试设备故障警告', FALSE);

-- 4. 查看插入结果
SELECT * FROM alerts WHERE alert_type IN ('振动异常', '功率异常', '设备故障') ORDER BY alert_time DESC LIMIT 5;

-- 5. 清理测试数据（可选）
-- DELETE FROM alerts WHERE description LIKE '测试%警告';

-- 注意事项：
-- 1. 执行此脚本前建议备份数据库
-- 2. 确保在正确的数据库中执行 (lx0783)
-- 3. 修改后重启Flask应用以确保ORM模型同步 