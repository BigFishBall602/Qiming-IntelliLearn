CREATE TABLE IF NOT EXISTS interview_question_source (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
    question_id BIGINT NOT NULL COMMENT '题库问题 ID',
    task_id BIGINT NOT NULL COMMENT '来源面试复盘任务 ID',
    original_question VARCHAR(1000) NOT NULL COMMENT '转写中的原始问题',
    answer_context TEXT DEFAULT NULL COMMENT '学生当时回答片段摘要',
    student_answer_quality VARCHAR(32) DEFAULT NULL COMMENT '学生回答质量：GOOD/PARTIAL/WRONG/INSUFFICIENT/UNKNOWN',
    student_answer_score INT DEFAULT NULL COMMENT '学生本次回答评分 0-100',
    student_answer_analysis TEXT DEFAULT NULL COMMENT '学生本次回答质量分析',
    improvement_suggestion TEXT DEFAULT NULL COMMENT '下次回答改进建议',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    UNIQUE KEY uk_interview_question_source (question_id, task_id, original_question(191)),
    KEY idx_interview_question_source_task (task_id),
    KEY idx_interview_question_source_question (question_id)
) COMMENT='面试问题来源记录';
