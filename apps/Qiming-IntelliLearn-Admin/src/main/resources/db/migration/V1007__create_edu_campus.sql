-- 校区表：存储教学管理中的校区基础信息
CREATE TABLE IF NOT EXISTS edu_campus (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '校区ID',
    campus_name VARCHAR(100) NOT NULL COMMENT '校区名称',
    principal_user_id BIGINT NOT NULL COMMENT '负责人用户ID',
    address VARCHAR(255) NOT NULL COMMENT '校区地址',
    contact_phone VARCHAR(20) NULL COMMENT '联系电话',
    remark VARCHAR(500) NULL COMMENT '备注',
    status TINYINT NOT NULL DEFAULT 1 COMMENT '状态，1启用，0禁用',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    KEY idx_principal_user_id (principal_user_id)
) COMMENT='校区表';
