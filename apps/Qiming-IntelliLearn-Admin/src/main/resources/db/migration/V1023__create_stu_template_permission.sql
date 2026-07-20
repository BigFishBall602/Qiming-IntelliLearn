-- 模板权限关联表：一个模板可以关联多个权限点
CREATE TABLE IF NOT EXISTS stu_template_permission (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '主键ID',
    template_id BIGINT NOT NULL COMMENT '模板ID',
    permission_id BIGINT NOT NULL COMMENT '权限ID',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    UNIQUE KEY uk_template_permission (template_id, permission_id),
    KEY idx_permission_id (permission_id)
) COMMENT='学生端模板权限关联表';
