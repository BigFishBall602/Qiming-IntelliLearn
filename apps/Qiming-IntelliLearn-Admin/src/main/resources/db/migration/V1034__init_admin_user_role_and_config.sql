-- 初始化超级管理员角色
INSERT INTO sys_role (id, role_code, role_name, description, status)
VALUES (1, 'SUPER_ADMIN', '超级管理员', '拥有全部后台权限', 1)
ON DUPLICATE KEY UPDATE role_name = VALUES(role_name), description = VALUES(description), status = VALUES(status);

-- 初始化默认管理员账号，默认密码为 password
INSERT INTO sys_user (id, username, password, nickname, real_name, phone, email, status)
VALUES (1, 'admin', 'password', '系统管理员', '超级管理员', '13800000000', 'admin@qiming-intellilearn.com', 1)
ON DUPLICATE KEY UPDATE nickname = VALUES(nickname), real_name = VALUES(real_name), phone = VALUES(phone), email = VALUES(email), status = VALUES(status);

-- 给管理员绑定超级管理员角色
INSERT INTO sys_user_role (user_id, role_id)
VALUES (1, 1)
ON DUPLICATE KEY UPDATE role_id = VALUES(role_id);

-- 初始化认证与验签相关动态配置
INSERT INTO sys_config (k, v)
VALUES ('jwtSecretKey', 'qiming-intellilearn-admin-jwt-secret'),
       ('jwtExpireTime', '7200'),
       ('signSecretExpireSeconds', '7200'),
       ('signTimestampSkewSeconds', '300'),
       ('signNonceExpireSeconds', '300'),
       ('yeepayEnabled', 'false'),
       ('yeepayUseSandbox', 'false'),
       ('yeepayNotifyUrl', ''),
       ('yeepayReturnUrl', ''),
       ('yeepayExpireMinutes', '30'),
       ('yeepayLimitPayType', ''),
       ('studentAiSummaryTriggerUncompressedCount', '14'),
       ('studentAiSummaryKeepRecentCount', '6'),
       ('studentAiSummaryMaxTokens', '800')
ON DUPLICATE KEY UPDATE v = VALUES(v);
