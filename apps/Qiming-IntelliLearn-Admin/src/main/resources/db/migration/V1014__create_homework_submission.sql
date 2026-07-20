-- 作业提交表：存储学员当前最新一次作业提交与老师批改结果
CREATE TABLE IF NOT EXISTS homework_submission (
    id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT COMMENT '主键',
    assignment_id BIGINT UNSIGNED NOT NULL COMMENT '作业ID',
    student_no VARCHAR(64) NOT NULL COMMENT '学员编号',
    student_name_snapshot VARCHAR(100) NULL COMMENT '学员姓名快照',
    submit_content TEXT NULL COMMENT '提交内容',
    attachment_name VARCHAR(255) NULL COMMENT '提交附件名称',
    attachment_url VARCHAR(500) NULL COMMENT '提交附件地址',
    attachment_type VARCHAR(50) NULL COMMENT '提交附件类型',
    submit_time DATETIME NULL COMMENT '提交时间',
    status VARCHAR(20) NOT NULL DEFAULT 'SUBMITTED' COMMENT '状态：SUBMITTED/REVIEWED/RESUBMIT_REQUIRED',
    score DECIMAL(5,2) NULL COMMENT '得分',
    teacher_comment TEXT NULL COMMENT '老师评语',
    review_teacher_id BIGINT UNSIGNED NULL COMMENT '批改老师ID',
    review_time DATETIME NULL COMMENT '批改时间',
    version INT NOT NULL DEFAULT 1 COMMENT '提交版本号',
    create_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    update_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    UNIQUE KEY uk_assignment_student (assignment_id, student_no),
    KEY idx_student_no (student_no),
    KEY idx_status (status),
    KEY idx_review_teacher_id (review_teacher_id)
) COMMENT='作业提交表';
