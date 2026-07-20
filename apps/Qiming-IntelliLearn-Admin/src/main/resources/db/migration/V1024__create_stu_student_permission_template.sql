-- 学生模板绑定表：用于给学员分配权限模板
CREATE TABLE IF NOT EXISTS stu_student_permission_template (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '主键ID',
    student_id BIGINT NOT NULL COMMENT '学员ID',
    template_id BIGINT NOT NULL COMMENT '模板ID',
    effective_start_time DATETIME NULL COMMENT '生效开始时间',
    effective_end_time DATETIME NULL COMMENT '生效结束时间',
    status TINYINT NOT NULL DEFAULT 1 COMMENT '状态，1生效，0失效',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    UNIQUE KEY uk_student_template (student_id, template_id),
    KEY idx_template_id (template_id),
    KEY idx_effective_time (effective_start_time, effective_end_time)
) COMMENT='学生端学员模板绑定表';
