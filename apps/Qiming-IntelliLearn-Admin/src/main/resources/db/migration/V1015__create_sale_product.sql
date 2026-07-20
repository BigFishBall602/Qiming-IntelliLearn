-- 产品表：存储销售管理中的产品基础信息
CREATE TABLE IF NOT EXISTS sale_product (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '产品ID',
    product_code VARCHAR(64) NOT NULL COMMENT '产品编号',
    product_name VARCHAR(100) NOT NULL COMMENT '产品名称',
    study_mode VARCHAR(32) NOT NULL COMMENT '学习方式：ONLINE/OFFLINE',
    product_price DECIMAL(10,2) NOT NULL COMMENT '产品价格',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    UNIQUE KEY uk_product_code (product_code)
) COMMENT='产品表';
