-- Initialization data copied from src/main/resources/sql/add_homework_management.sql.
INSERT INTO sys_permission (id, parent_id, permission_code, permission_name, permission_type, api_path, sort_num, description, status)
VALUES
    (121, 106, 'menu:teaching:homework', '作业管理', 'MENU', null, 7, '教学管理下的作业管理菜单', 1),
    (249, 121, 'button:homework:create', '发布作业按钮', 'BUTTON', null, 1, '作业管理页面的发布作业按钮', 1),
    (250, 121, 'button:homework:update', '编辑作业按钮', 'BUTTON', null, 2, '作业管理页面的编辑作业按钮', 1),
    (251, 121, 'button:homework:delete', '删除作业按钮', 'BUTTON', null, 3, '作业管理页面的删除作业按钮', 1),
    (252, 121, 'button:homework:toggle-status', '开关作业按钮', 'BUTTON', null, 4, '作业管理页面的开放关闭按钮', 1),
    (253, 121, 'button:homework:submission-list', '提交列表按钮', 'BUTTON', null, 5, '作业管理页面的提交列表按钮', 1),
    (254, 121, 'button:homework:answer-manage', '答案管理按钮', 'BUTTON', null, 6, '作业管理页面的答案管理按钮', 1),
    (65, 121, 'homework:view', '查看作业', 'API', '/api/teaching/homeworks**', 42, '查看作业列表、详情与发布上下文接口', 1),
    (66, 121, 'homework:create', '创建作业', 'API', '/api/teaching/homeworks', 43, '发布作业接口', 1),
    (67, 121, 'homework:update', '编辑作业', 'API', '/api/teaching/homeworks/*', 44, '编辑作业与删除作业接口', 1),
    (68, 121, 'homework:status', '变更作业状态', 'API', '/api/teaching/homeworks/*/status', 45, '作业开放关闭接口', 1),
    (69, 121, 'homework:answer', '作业答案管理', 'API', '/api/teaching/homeworks/*/answer', 46, '作业答案管理接口', 1),
    (70, 121, 'homework:submission', '查看作业提交', 'API', '/api/teaching/homeworks/*/submissions**', 47, '查看作业提交列表接口', 1),
    (71, 121, 'homework:review', '批改作业提交', 'API', '/api/teaching/homeworks/*/submissions/*/review', 48, '批改作业提交接口', 1)
ON DUPLICATE KEY UPDATE permission_name = VALUES(permission_name), permission_type = VALUES(permission_type), api_path = VALUES(api_path), description = VALUES(description), status = VALUES(status);

INSERT INTO sys_role_permission (role_id, permission_id)
VALUES
    (1, 65), (1, 66), (1, 67), (1, 68), (1, 69), (1, 70), (1, 71),
    (1, 121), (1, 249), (1, 250), (1, 251), (1, 252), (1, 253), (1, 254)
ON DUPLICATE KEY UPDATE permission_id = VALUES(permission_id);
