-- Initialization data copied from src/main/resources/sql/add_knowledge_document_management.sql.
-- 注意：这里不要手写 sys_permission.id。
-- 线上库的 56、57、58 等 ID 可能已经被其他权限占用，写死主键再配合 ON DUPLICATE KEY UPDATE 会覆盖旧权限。
-- 正确做法是让 MySQL 自增生成 ID，用唯一的 permission_code 做幂等更新。
INSERT INTO sys_permission (parent_id, permission_code, permission_name, permission_type, api_path, sort_num, description, status)
VALUES
    (101, 'menu:system:knowledge-document', '知识库管理', 'MENU', null, 6, '系统配置下的知识库文档管理菜单', 1)
ON DUPLICATE KEY UPDATE
    parent_id = VALUES(parent_id),
    permission_name = VALUES(permission_name),
    permission_type = VALUES(permission_type),
    api_path = VALUES(api_path),
    sort_num = VALUES(sort_num),
    description = VALUES(description),
    status = VALUES(status);

INSERT INTO sys_permission (parent_id, permission_code, permission_name, permission_type, api_path, sort_num, description, status)
VALUES
    (101, 'menu:system:code-knowledge', '代码知识库', 'MENU', null, 7, '系统配置下的代码知识库管理菜单', 1)
ON DUPLICATE KEY UPDATE
    parent_id = VALUES(parent_id),
    permission_name = VALUES(permission_name),
    permission_type = VALUES(permission_type),
    api_path = VALUES(api_path),
    sort_num = VALUES(sort_num),
    description = VALUES(description),
    status = VALUES(status);

INSERT INTO sys_permission (parent_id, permission_code, permission_name, permission_type, api_path, sort_num, description, status)
VALUES
    ((SELECT id FROM (SELECT id FROM sys_permission WHERE permission_code = 'menu:system:knowledge-document') knowledge_menu),
     'knowledge-document:list', '知识库文档列表', 'API', '/api/knowledge/documents', 56, '查询知识库文档列表', 1),
    ((SELECT id FROM (SELECT id FROM sys_permission WHERE permission_code = 'menu:system:knowledge-document') knowledge_menu),
     'knowledge-document:create', '新增知识库文档', 'API', '/api/knowledge/documents', 57, '新增并入库知识库文档', 1),
    ((SELECT id FROM (SELECT id FROM sys_permission WHERE permission_code = 'menu:system:knowledge-document') knowledge_menu),
     'knowledge-document:upload-md', '批量上传Markdown知识文档', 'API', '/api/knowledge/documents/upload-md', 57, '批量上传 Markdown 知识文档，可选择是否立即写入 Milvus', 1),
    ((SELECT id FROM (SELECT id FROM sys_permission WHERE permission_code = 'menu:system:knowledge-document') knowledge_menu),
     'knowledge-document:upload-json', '批量上传JSON知识文档', 'API', '/api/knowledge/documents/upload-json', 58, '批量上传 JSON 指标知识文档，可选择是否立即写入 Milvus', 1),
    ((SELECT id FROM (SELECT id FROM sys_permission WHERE permission_code = 'menu:system:knowledge-document') knowledge_menu),
     'knowledge-document:update', '更新知识库文档', 'API', '/api/knowledge/documents/*/update', 59, '更新并重新入库知识库文档', 1),
    ((SELECT id FROM (SELECT id FROM sys_permission WHERE permission_code = 'menu:system:knowledge-document') knowledge_menu),
     'knowledge-document:detail', '知识库文档详情', 'API', '/api/knowledge/documents/*', 60, '查询知识库文档详情', 1),
    ((SELECT id FROM (SELECT id FROM sys_permission WHERE permission_code = 'menu:system:knowledge-document') knowledge_menu),
     'knowledge-document:chunks', '知识库文档Chunk详情', 'API', '/api/knowledge/documents/*/chunks', 61, '查询知识库文档向量切片详情', 1),
    ((SELECT id FROM (SELECT id FROM sys_permission WHERE permission_code = 'menu:system:knowledge-document') knowledge_menu),
     'knowledge-document:reindex', '重新入库知识库文档', 'API', '/api/knowledge/documents/*/reindex', 62, '重新入库知识库文档', 1),
    ((SELECT id FROM (SELECT id FROM sys_permission WHERE permission_code = 'menu:system:knowledge-document') knowledge_menu),
     'knowledge-document:disable', '禁用知识库文档', 'API', '/api/knowledge/documents/*/disable', 63, '禁用知识库文档', 1)
ON DUPLICATE KEY UPDATE
    parent_id = VALUES(parent_id),
    permission_name = VALUES(permission_name),
    permission_type = VALUES(permission_type),
    api_path = VALUES(api_path),
    sort_num = VALUES(sort_num),
    description = VALUES(description),
    status = VALUES(status);

INSERT INTO sys_role_permission (role_id, permission_id)
SELECT 1, id
FROM sys_permission
WHERE permission_code IN (
    'menu:system:knowledge-document',
    'menu:system:code-knowledge',
    'knowledge-document:list',
    'knowledge-document:create',
    'knowledge-document:upload-md',
    'knowledge-document:upload-json',
    'knowledge-document:update',
    'knowledge-document:detail',
    'knowledge-document:chunks',
    'knowledge-document:reindex',
    'knowledge-document:disable'
)
ON DUPLICATE KEY UPDATE permission_id = VALUES(permission_id);
