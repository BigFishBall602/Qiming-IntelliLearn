-- 班级表：存储班级期数、班主任、状态、开班时间和课程等信息
CREATE TABLE IF NOT EXISTS edu_class (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '班级ID',
    class_term INT NOT NULL COMMENT '班级期数',
    campus_id BIGINT NOT NULL COMMENT '校区ID',
    head_teacher_id BIGINT NOT NULL COMMENT '班主任用户ID',
    class_status VARCHAR(32) NOT NULL COMMENT '班级状态 WAITING/TEACHING/FINISHED',
    start_time DATETIME NOT NULL COMMENT '开班时间',
    course_id BIGINT NOT NULL COMMENT '课程ID',
    student_count INT NOT NULL DEFAULT 0 COMMENT '班级人数',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    KEY idx_campus_id (campus_id),
    KEY idx_head_teacher_id (head_teacher_id),
    KEY idx_course_id (course_id),
    KEY idx_class_status (class_status)
) COMMENT='班级表';
