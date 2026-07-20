-- Initialization data copied from src/main/resources/sql/add_payment_order_management.sql.
INSERT INTO sys_permission (id, parent_id, permission_code, permission_name, permission_type, api_path, sort_num, description, status)
VALUES
    (122, 113, 'menu:sales:payment-order', '支付订单查询', 'MENU', null, 3, '销售管理下的支付订单查询菜单', 1),
    (72, 122, 'payment-order:view', '查看支付订单', 'API', '/api/sales/payment-orders/**', 31, '查看支付订单列表接口', 1)
ON DUPLICATE KEY UPDATE permission_name = VALUES(permission_name), permission_type = VALUES(permission_type), api_path = VALUES(api_path), description = VALUES(description), status = VALUES(status);

INSERT INTO sys_role_permission (role_id, permission_id)
VALUES
    (1, 72), (1, 122)
ON DUPLICATE KEY UPDATE permission_id = VALUES(permission_id);
