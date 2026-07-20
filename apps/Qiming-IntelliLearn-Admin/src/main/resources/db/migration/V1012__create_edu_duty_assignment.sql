CREATE TABLE IF NOT EXISTS edu_duty_assignment (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '值班安排ID',
    duty_date DATE NOT NULL COMMENT '值班日期',
    duty_type VARCHAR(64) NOT NULL COMMENT '值班类型，CLASS_NIGHT_DUTY/GLOBAL_NIGHT_DUTY',
    class_id BIGINT NOT NULL COMMENT '关联班级ID，0 表示全局值班',
    start_time VARCHAR(16) NOT NULL COMMENT '开始时间，格式 HH:mm:ss',
    end_time VARCHAR(16) NOT NULL COMMENT '结束时间，格式 HH:mm:ss',
    teacher_id BIGINT NOT NULL COMMENT '值班老师用户ID',
    remark VARCHAR(500) NULL COMMENT '备注',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    UNIQUE KEY uk_duty_date_type_class (duty_date, duty_type, class_id),
    KEY idx_teacher_id (teacher_id),
    KEY idx_duty_date (duty_date)
) COMMENT='值班安排表';
