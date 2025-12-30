-- 维修上报表结构设计
-- 用于记录风机维修问题上报信息

USE lx0783;

-- 创建维修上报表
CREATE TABLE maintenance_reports (
    id INT AUTO_INCREMENT PRIMARY KEY COMMENT '上报记录ID',
    turbine_id VARCHAR(20) NOT NULL COMMENT '风机编号',
    image_url VARCHAR(500) DEFAULT NULL COMMENT '问题图片URL',
    main_problem VARCHAR(100) NOT NULL COMMENT '主要问题',
    problem_description TEXT COMMENT '问题详细描述',
    reporter VARCHAR(50) NOT NULL COMMENT '上传人/报告人',
    report_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '上报时间',
    status ENUM('待处理', '处理中', '已完成', '已关闭') DEFAULT '待处理' COMMENT '处理状态',
    priority ENUM('低', '中', '高', '紧急') DEFAULT '中' COMMENT '优先级',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    -- 创建索引
    INDEX idx_turbine_id (turbine_id),
    INDEX idx_status (status),
    INDEX idx_priority (priority),
    INDEX idx_report_time (report_time),
    INDEX idx_reporter (reporter)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='维修上报记录表';

-- 插入一些示例数据
INSERT INTO maintenance_reports (turbine_id, image_url, main_problem, problem_description, reporter, priority) VALUES
('F01', 'https://example.com/images/turbine_f01_issue1.jpg', '叶片损伤', '发现3号叶片边缘有轻微裂纹，建议尽快检修', '张三', '高'),
('F02', 'https://example.com/images/turbine_f02_issue1.jpg', '振动异常', '运行时振动明显增大，可能是轴承问题', '李四', '中'),
('F03', NULL, '温度过高', '发电机温度持续超过80°C，散热系统可能故障', '王五', '紧急');

-- 查看表结构
DESCRIBE maintenance_reports;

-- 查看示例数据
SELECT * FROM maintenance_reports ORDER BY report_time DESC; 