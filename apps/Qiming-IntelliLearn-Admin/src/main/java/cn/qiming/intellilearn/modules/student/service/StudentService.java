package cn.qiming.intellilearn.modules.student.service;

import cn.qiming.intellilearn.common.api.PageResult;
import cn.qiming.intellilearn.modules.student.domain.entity.StudentEntity;
import cn.qiming.intellilearn.modules.student.domain.vo.req.StudentCreateReq;
import cn.qiming.intellilearn.modules.student.domain.vo.req.StudentQueryReq;
import cn.qiming.intellilearn.modules.student.domain.vo.req.StudentUpdateReq;

public interface StudentService {

    PageResult<StudentEntity> page(StudentQueryReq request);

    StudentEntity detail(Long id);

    StudentEntity findByStudentCode(String studentCode);

    Long create(StudentCreateReq request);

    void update(Long id, StudentUpdateReq request);

    void delete(Long id);
}
