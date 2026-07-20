package cn.qiming.intellilearn.modules.studentportal.biz;

import cn.qiming.intellilearn.modules.studentportal.domain.vo.req.StudentHomeworkSubmitReq;
import cn.qiming.intellilearn.modules.studentportal.domain.vo.req.StudentHomeworkUploadPresignReq;
import cn.qiming.intellilearn.modules.studentportal.domain.vo.res.StudentHomeworkDetailRes;
import cn.qiming.intellilearn.modules.studentportal.domain.vo.res.StudentHomeworkItemRes;
import cn.qiming.intellilearn.modules.upload.domains.vo.res.UploadPresignRes;

import java.util.List;

public interface StudentPortalHomeworkBiz {

    List<StudentHomeworkItemRes> list();

    StudentHomeworkDetailRes detail(Long assignmentId);

    UploadPresignRes createUploadPresign(StudentHomeworkUploadPresignReq request);

    Long submit(Long assignmentId, StudentHomeworkSubmitReq request);
}
