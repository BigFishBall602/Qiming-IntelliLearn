CREATE TABLE IF NOT EXISTS interview_question_bank (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
    normalized_question VARCHAR(500) NOT NULL COMMENT '归一后的标准问题',
    category VARCHAR(100) DEFAULT NULL COMMENT '问题分类',
    tags VARCHAR(1000) DEFAULT NULL COMMENT '标签 JSON',
    standard_answer TEXT NOT NULL COMMENT '标准答案',
    short_answer TEXT DEFAULT NULL COMMENT '简短答案',
    follow_up_questions TEXT DEFAULT NULL COMMENT '追问列表 JSON',
    pitfalls TEXT DEFAULT NULL COMMENT '常见扣分点 JSON',
    source_count INT NOT NULL DEFAULT 0 COMMENT '出现次数',
    last_source_task_id BIGINT DEFAULT NULL COMMENT '最近来源任务 ID',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    UNIQUE KEY uk_interview_question_normalized (normalized_question),
    KEY idx_interview_question_category (category),
    KEY idx_interview_question_updated_at (updated_at)
) COMMENT='面试问题题库';
