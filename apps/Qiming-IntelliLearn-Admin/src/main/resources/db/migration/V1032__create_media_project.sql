-- 自媒体 Agent 草稿表

CREATE TABLE IF NOT EXISTS media_project (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '主键',
    theme VARCHAR(255) NOT NULL COMMENT '创作主题',
    topic_json JSON NOT NULL COMMENT '用户选中的选题完整 JSON',
    topic_title VARCHAR(500) NOT NULL COMMENT '选题方向标题，便于列表展示',
    style VARCHAR(100) DEFAULT NULL COMMENT '内容风格',
    status VARCHAR(32) NOT NULL DEFAULT 'DRAFT' COMMENT '状态：DRAFT 草稿 / ARCHIVED 已归档',
    created_by BIGINT DEFAULT NULL COMMENT '创建人',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    KEY idx_created_at (created_at),
    KEY idx_created_by (created_by),
    KEY idx_topic_title (topic_title(191))
) COMMENT='自媒体创作项目';
