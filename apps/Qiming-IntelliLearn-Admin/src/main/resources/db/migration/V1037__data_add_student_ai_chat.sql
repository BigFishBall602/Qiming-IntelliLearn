-- Initialization data copied from src/main/resources/sql/add_student_ai_chat.sql.
INSERT INTO sys_config (k, v)
VALUES
    ('studentAiSummaryTriggerUncompressedCount', '14'),
    ('studentAiSummaryKeepRecentCount', '6'),
    ('studentAiSummaryMaxTokens', '800')
ON DUPLICATE KEY UPDATE v = VALUES(v);

INSERT INTO stu_permission (id, parent_id, permission_code, permission_name, permission_type, api_path, route_path, icon, sort_num, description, status)
VALUES
    (1007, 0, 'menu:student:ai-chat', 'AI问答菜单', 'MENU', NULL, '/ai-chat', 'MessageOutlined', 7, '学生端AI问答入口', 1),
    (1110, 0, 'api:student:ai-chat:session:create', '创建AI问答会话', 'API', '/student-api/ai-chat/sessions', NULL, NULL, 20, '创建学生AI问答会话接口', 1),
    (1111, 0, 'api:student:ai-chat:session:list', '查询AI问答会话', 'API', '/student-api/ai-chat/sessions', NULL, NULL, 21, '查询学生AI问答会话列表接口', 1),
    (1112, 0, 'api:student:ai-chat:message:list', '查询AI问答消息', 'API', '/student-api/ai-chat/sessions/*/messages', NULL, NULL, 22, '查询学生AI问答消息接口', 1),
    (1113, 0, 'api:student:ai-chat:message:send', '发送AI问答消息', 'API', '/student-api/ai-chat/sessions/*/messages', NULL, NULL, 23, '发送学生AI问答消息接口', 1),
    (1114, 0, 'api:student:ai-chat:session:delete', '删除AI问答会话', 'API', '/student-api/ai-chat/sessions/*', NULL, NULL, 24, '删除学生AI问答会话接口', 1),
    (1115, 0, 'api:student:ai-chat:message:stream', '流式AI问答消息', 'API', '/student-api/ai-chat/sessions/*/messages/stream', NULL, NULL, 25, '流式发送学生AI问答消息接口', 1)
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
    (2001, 1007), (2001, 1110), (2001, 1111), (2001, 1112), (2001, 1113), (2001, 1114), (2001, 1115),
    (2002, 1007), (2002, 1110), (2002, 1111), (2002, 1112), (2002, 1113), (2002, 1114), (2002, 1115)
ON DUPLICATE KEY UPDATE permission_id = VALUES(permission_id);
