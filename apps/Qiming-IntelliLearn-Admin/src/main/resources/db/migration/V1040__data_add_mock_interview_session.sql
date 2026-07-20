-- Initialization data copied from src/main/resources/sql/add_mock_interview_session.sql.
INSERT INTO stu_permission (id, parent_id, permission_code, permission_name, permission_type, api_path, route_path, icon, sort_num, description, status)
VALUES
    (1008, 0, 'menu:student:mock-interview', 'AI模拟面试菜单', 'MENU', NULL, '/mock-interview', 'AudioOutlined', 8, '学生端AI模拟面试入口', 1),
    (1116, 0, 'api:student:mock-interview:session:create', '创建AI模拟面试会话', 'API', '/student-api/mock-interviews/sessions', NULL, NULL, 26, '创建学生AI模拟面试会话接口', 1)
ON DUPLICATE KEY UPDATE
    permission_name = VALUES(permission_name),
    permission_type = VALUES(permission_type),
    api_path = VALUES(api_path),
    route_path = VALUES(route_path),
    icon = VALUES(icon),
    sort_num = VALUES(sort_num),
    description = VALUES(description),
    status = VALUES(status);

INSERT INTO stu_template_permission (template_id, permission_id)
VALUES
    (2001, 1008), (2001, 1116),
    (2002, 1008), (2002, 1116)
ON DUPLICATE KEY UPDATE permission_id = VALUES(permission_id);
