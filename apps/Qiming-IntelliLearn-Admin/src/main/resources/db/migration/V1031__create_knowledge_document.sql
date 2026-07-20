-- 知识库文档管理

CREATE TABLE IF NOT EXISTS knowledge_document (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '主键',
    document_code VARCHAR(128) NOT NULL COMMENT '传给向量库的业务文档ID',
    title VARCHAR(200) NOT NULL COMMENT '文档标题',
    content MEDIUMTEXT NOT NULL COMMENT '文档正文',
    source_type VARCHAR(40) NOT NULL DEFAULT 'manual' COMMENT 'manual / markdown / txt / generated_java_md / pdf / word',
    source_path VARCHAR(500) NOT NULL DEFAULT '' COMMENT '来源路径',
    course_id BIGINT NULL COMMENT '课程ID',
    class_id BIGINT NULL COMMENT '班级ID',
    study_mode VARCHAR(20) NOT NULL DEFAULT 'ALL' COMMENT '适用学员范围：ALL / ONLINE / OFFLINE',
    version INT NOT NULL DEFAULT 1 COMMENT '版本号',
    permission_scope VARCHAR(40) NOT NULL DEFAULT 'course' COMMENT '权限范围',
    status VARCHAR(30) NOT NULL DEFAULT 'INDEXING' COMMENT 'PENDING / INDEXING / INDEXED / FAILED / DISABLED',
    chunk_count INT NOT NULL DEFAULT 0 COMMENT '入库chunk数量',
    error_message VARCHAR(1000) NOT NULL DEFAULT '' COMMENT '失败原因',
    indexed_at DATETIME NULL COMMENT '最近入库成功时间',
    created_at DATETIME NOT NULL COMMENT '创建时间',
    updated_at DATETIME NOT NULL COMMENT '更新时间',
    UNIQUE KEY uk_knowledge_document_code (document_code),
    INDEX idx_knowledge_document_status (status, updated_at),
    INDEX idx_knowledge_document_course_scope (course_id, study_mode)
) COMMENT='知识库文档元数据表';
