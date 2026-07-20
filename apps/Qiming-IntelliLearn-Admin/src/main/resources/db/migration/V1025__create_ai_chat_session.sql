-- 学生端智能问答基础表和权限

CREATE TABLE IF NOT EXISTS ai_chat_session (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '主键',
    student_id BIGINT NOT NULL COMMENT '学生ID',
    student_code VARCHAR(64) NOT NULL COMMENT '学生编号',
    title VARCHAR(120) NOT NULL DEFAULT '新对话' COMMENT '会话标题',
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE' COMMENT 'ACTIVE / ARCHIVED / DELETED',
    message_count INT NOT NULL DEFAULT 0 COMMENT '消息数量',
    last_message_at DATETIME NOT NULL COMMENT '最后消息时间',
    summary MEDIUMTEXT NULL COMMENT '会话摘要',
    summary_token_count INT NOT NULL DEFAULT 0 COMMENT '摘要token数',
    compressed_until_message_id BIGINT NULL COMMENT '已压缩到的消息ID',
    archive_status VARCHAR(20) NOT NULL DEFAULT 'NONE' COMMENT 'NONE / ARCHIVED / EXPIRED',
    archive_id BIGINT NULL COMMENT '归档记录ID',
    expire_at DATETIME NULL COMMENT '过期时间',
    created_at DATETIME NOT NULL COMMENT '创建时间',
    updated_at DATETIME NOT NULL COMMENT '更新时间',
    INDEX idx_ai_chat_session_student_time (student_id, status, last_message_at),
    INDEX idx_ai_chat_session_student_code (student_code)
) COMMENT='学生端AI问答会话表';
