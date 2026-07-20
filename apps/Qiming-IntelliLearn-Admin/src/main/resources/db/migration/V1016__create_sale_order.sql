-- 订单表：存储销售订单基础信息与金额快照
CREATE TABLE IF NOT EXISTS sale_order (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '订单ID',
    order_no VARCHAR(64) NOT NULL COMMENT '订单编号',
    student_name VARCHAR(64) NOT NULL COMMENT '学员姓名',
    phone VARCHAR(32) NOT NULL COMMENT '手机号',
    product_id BIGINT NOT NULL COMMENT '产品ID',
    class_id BIGINT NULL COMMENT '班级ID，线下产品使用',
    student_code VARCHAR(64) NOT NULL COMMENT '学员编号',
    product_amount DECIMAL(10,2) NOT NULL COMMENT '产品金额',
    discount_amount DECIMAL(10,2) NOT NULL DEFAULT 0 COMMENT '优惠金额',
    receivable_amount DECIMAL(10,2) NOT NULL COMMENT '应收金额',
    paid_amount DECIMAL(10,2) NOT NULL DEFAULT 0 COMMENT '已付金额',
    order_status VARCHAR(32) NOT NULL COMMENT '订单状态',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    UNIQUE KEY uk_order_no (order_no),
    KEY idx_product_id (product_id),
    KEY idx_class_id (class_id),
    KEY idx_phone (phone),
    KEY idx_student_code (student_code),
    KEY idx_order_status (order_status)
) COMMENT='订单表';
