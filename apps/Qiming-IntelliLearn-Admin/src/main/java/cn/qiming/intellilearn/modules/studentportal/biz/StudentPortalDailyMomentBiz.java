package cn.qiming.intellilearn.modules.studentportal.biz;

import cn.qiming.intellilearn.modules.studentportal.domain.vo.req.StudentDailyMomentCreateReq;
import cn.qiming.intellilearn.modules.studentportal.domain.vo.req.StudentDailyMomentUploadPresignReq;
import cn.qiming.intellilearn.modules.studentportal.domain.vo.res.StudentDailyMomentRes;
import cn.qiming.intellilearn.modules.upload.domains.vo.res.UploadPresignRes;

import java.util.List;

public interface StudentPortalDailyMomentBiz {

    List<StudentDailyMomentRes> list();

    UploadPresignRes createUploadPresign(StudentDailyMomentUploadPresignReq request);

    Long create(StudentDailyMomentCreateReq request);
}
