-- 初始化教学业务角色。
-- 老师没有独立业务表，教学排课、值班和班主任选择都基于 sys_user + sys_role。
INSERT INTO sys_role (id, role_code, role_name, description, status)
VALUES
    (2, 'teacher', '授课老师', '可作为课表授课老师和值班老师使用', 1),
    (3, 'head_teacher', '班主任', '可作为班级班主任使用', 1)
ON DUPLICATE KEY UPDATE
    role_code = VALUES(role_code),
    role_name = VALUES(role_name),
    description = VALUES(description),
    status = VALUES(status);
