package cn.qiming.intellilearn.modules.studentportal.biz;

import cn.qiming.intellilearn.modules.studentportal.domain.vo.req.StudentPortalLoginReq;
import cn.qiming.intellilearn.modules.studentportal.domain.vo.res.StudentPortalLoginRes;

public interface StudentPortalAuthBiz {

    StudentPortalLoginRes login(StudentPortalLoginReq request);
}
