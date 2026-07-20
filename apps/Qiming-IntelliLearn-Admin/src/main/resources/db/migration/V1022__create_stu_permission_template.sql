-- 学生端权限模板表：按学习方式、产品、班级等维度组织权限模板
CREATE TABLE IF NOT EXISTS stu_permission_template (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '模板ID',
    template_code VARCHAR(64) NOT NULL UNIQUE COMMENT '模板编码',
    template_name VARCHAR(100) NOT NULL COMMENT '模板名称',
    study_mode VARCHAR(32) NULL COMMENT '学习方式：ONLINE、OFFLINE，为空表示通用',
    product_id BIGINT NULL COMMENT '产品ID，为空表示通用',
    class_id BIGINT NULL COMMENT '班级ID，为空表示通用',
    description VARCHAR(255) NULL COMMENT '模板描述',
    status TINYINT NOT NULL DEFAULT 1 COMMENT '状态，1启用，0禁用',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    KEY idx_study_mode (study_mode),
    KEY idx_product_id (product_id),
    KEY idx_class_id (class_id)
) COMMENT='学生端权限模板表';
