-- 风力发电机警告系统外键约束修复脚本
-- 删除alerts表的外键约束，允许为任何风机创建警告

USE lx0783;

-- 1. 查看当前的外键约束
SELECT 
    CONSTRAINT_NAME,
    TABLE_NAME,
    COLUMN_NAME,
    REFERENCED_TABLE_NAME,
    REFERENCED_COLUMN_NAME
FROM information_schema.KEY_COLUMN_USAGE 
WHERE TABLE_SCHEMA = 'lx0783' 
    AND TABLE_NAME = 'alerts' 
    AND REFERENCED_TABLE_NAME IS NOT NULL;

-- 2. 删除外键约束
ALTER TABLE alerts DROP FOREIGN KEY alerts_ibfk_1;

-- 3. 验证外键约束已删除
SELECT 
    CONSTRAINT_NAME,
    TABLE_NAME,
    COLUMN_NAME,
    REFERENCED_TABLE_NAME,
    REFERENCED_COLUMN_NAME
FROM information_schema.KEY_COLUMN_USAGE 
WHERE TABLE_SCHEMA = 'lx0783' 
    AND TABLE_NAME = 'alerts' 
    AND REFERENCED_TABLE_NAME IS NOT NULL;

-- 4. 测试插入一个不存在于wind_turbine_status表中的风机警告
INSERT INTO alerts (turbine_id, alert_type, alert_level, alert_time, description, is_resolved) 
VALUES ('TEST_TURBINE', '设备故障', '紧急', NOW(), '测试外键约束删除后的插入', FALSE);

-- 5. 查看插入结果
SELECT * FROM alerts WHERE turbine_id = 'TEST_TURBINE';

-- 6. 清理测试数据（可选）
-- DELETE FROM alerts WHERE turbine_id = 'TEST_TURBINE';

-- 说明：
-- 删除外键约束后，alerts表可以为任何turbine_id创建警告记录
-- 这样监控系统就可以正常工作，不会受到外键约束的限制
-- 如果需要数据完整性，可以在应用层面进行校验 