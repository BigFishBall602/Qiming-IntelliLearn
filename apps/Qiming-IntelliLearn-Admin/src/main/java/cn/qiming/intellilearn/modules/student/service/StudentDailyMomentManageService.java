package cn.qiming.intellilearn.modules.student.service;

import cn.qiming.intellilearn.common.api.PageResult;
import cn.qiming.intellilearn.modules.student.domain.vo.req.StudentDailyMomentAdminQueryReq;
import cn.qiming.intellilearn.modules.student.domain.vo.res.StudentDailyMomentAdminItemRes;

public interface StudentDailyMomentManageService {

    PageResult<StudentDailyMomentAdminItemRes> page(StudentDailyMomentAdminQueryReq request);
}
