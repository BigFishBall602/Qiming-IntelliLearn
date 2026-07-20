-- 班级课表表：存储班级每一天对应的课程安排
CREATE TABLE IF NOT EXISTS edu_class_schedule (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '课表ID',
    class_id BIGINT NOT NULL COMMENT '班级ID',
    course_id BIGINT NOT NULL COMMENT '课程ID',
    course_detail_id BIGINT NULL COMMENT '课程详情ID，正式上课日才有值',
    course_day_num INT NULL COMMENT '课程第几天，正式上课日才有值',
    schedule_date DATE NOT NULL COMMENT '排课日期',
    schedule_type VARCHAR(32) NOT NULL DEFAULT 'CLASS' COMMENT '排课类型 CLASS/SELF_STUDY/REST',
    course_content VARCHAR(2000) NULL COMMENT '课程内容或当天安排说明',
    stage_name VARCHAR(100) NULL COMMENT '所属阶段快照，自习/休息可为空',
    teacher_id BIGINT NULL COMMENT '当天授课老师ID，仅上课日可能有值',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    UNIQUE KEY uk_class_schedule_date (class_id, schedule_date),
    UNIQUE KEY uk_class_course_day (class_id, course_day_num),
    KEY idx_class_id (class_id),
    KEY idx_course_id (course_id),
    KEY idx_teacher_id (teacher_id)
) COMMENT='班级课表表';
