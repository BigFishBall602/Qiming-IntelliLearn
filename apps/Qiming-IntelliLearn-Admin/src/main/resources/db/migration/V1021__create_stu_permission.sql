-- 学生端权限基础表
-- 适用于已执行过 init.sql 的存量环境

-- 学生端权限表：统一存储菜单、按钮、接口权限点
CREATE TABLE IF NOT EXISTS stu_permission (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '权限ID',
    parent_id BIGINT NOT NULL DEFAULT 0 COMMENT '父权限ID，根节点为0',
    permission_code VARCHAR(100) NOT NULL UNIQUE COMMENT '权限编码',
    permission_name VARCHAR(100) NOT NULL COMMENT '权限名称',
    permission_type VARCHAR(32) NOT NULL COMMENT '权限类型，例如API、MENU、BUTTON',
    api_path VARCHAR(255) NULL COMMENT 'API路径匹配规则，仅API权限使用',
    route_path VARCHAR(255) NULL COMMENT '前端路由路径，菜单权限可用',
    icon VARCHAR(64) NULL COMMENT '菜单图标',
    sort_num INT NOT NULL DEFAULT 0 COMMENT '排序值，越小越靠前',
    description VARCHAR(255) NULL COMMENT '权限描述',
    status TINYINT NOT NULL DEFAULT 1 COMMENT '状态，1启用，0禁用',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间'
) COMMENT='学生端权限表';
