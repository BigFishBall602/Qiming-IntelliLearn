CREATE TABLE IF NOT EXISTS ai_chat_message (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '主键',
    session_id BIGINT NOT NULL COMMENT '会话ID',
    student_id BIGINT NOT NULL COMMENT '学生ID',
    role VARCHAR(20) NOT NULL COMMENT 'user / assistant / system',
    content MEDIUMTEXT NOT NULL COMMENT '消息正文',
    content_type VARCHAR(20) NOT NULL DEFAULT 'markdown' COMMENT 'text / markdown',
    token_count INT NOT NULL DEFAULT 0 COMMENT 'token数',
    retrieval_id BIGINT NULL COMMENT '关联检索记录',
    source_refs_json JSON NULL COMMENT '回答引用来源',
    model_name VARCHAR(100) NULL COMMENT '使用的模型',
    finish_reason VARCHAR(40) NULL COMMENT 'stop / length / error',
    compressed TINYINT(1) NOT NULL DEFAULT 0 COMMENT '是否已压缩进摘要',
    created_at DATETIME NOT NULL COMMENT '创建时间',
    INDEX idx_ai_chat_message_session (session_id, id),
    INDEX idx_ai_chat_message_student_time (student_id, created_at)
) COMMENT='学生端AI问答消息表';
