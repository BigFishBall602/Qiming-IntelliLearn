-- 课程详情表：存储课程中每天的具体内容与所属阶段
CREATE TABLE IF NOT EXISTS edu_course_detail (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '课程详情ID',
    course_id BIGINT NOT NULL COMMENT '课程ID',
    stage_name VARCHAR(100) NOT NULL COMMENT '所属阶段',
    day_num INT NOT NULL COMMENT '第几天课',
    course_content VARCHAR(2000) NOT NULL COMMENT '课程内容',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    KEY idx_course_id (course_id),
    KEY idx_stage_day (stage_name, day_num)
) COMMENT='课程详情表';
