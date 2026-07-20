package cn.qiming.intellilearn.modules.teaching.service;

import cn.qiming.intellilearn.modules.teaching.domain.entity.StudentDailyMomentEntity;

import java.util.List;

public interface StudentDailyMomentService {

    Long create(StudentDailyMomentEntity entity);

    List<StudentDailyMomentEntity> listByStudentNo(String studentNo);
}
