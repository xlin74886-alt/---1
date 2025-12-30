-- BB 表字段添加脚本
-- 添加 uploader_name 和 downloads 字段

-- 添加 uploader_name 字段（上传人姓名）
-- 如果字段已存在会报错，可以忽略错误
ALTER TABLE bb ADD COLUMN uploader_name VARCHAR(100) COMMENT '上传人姓名';

-- 添加 downloads 字段（下载次数）
-- 如果字段已存在会报错，可以忽略错误
ALTER TABLE bb ADD COLUMN downloads INT DEFAULT 0 COMMENT '下载次数';

-- 验证字段添加结果
DESCRIBE bb;

-- 查看当前 BB 表结构
SELECT 
    COLUMN_NAME,
    DATA_TYPE,
    IS_NULLABLE,
    COLUMN_DEFAULT,
    COLUMN_COMMENT
FROM INFORMATION_SCHEMA.COLUMNS 
WHERE TABLE_SCHEMA = DATABASE() 
AND TABLE_NAME = 'bb'
ORDER BY ORDINAL_POSITION; 