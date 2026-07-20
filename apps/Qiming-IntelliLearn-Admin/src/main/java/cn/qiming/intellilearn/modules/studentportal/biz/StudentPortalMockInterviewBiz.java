package cn.qiming.intellilearn.modules.studentportal.biz;

import cn.qiming.intellilearn.modules.studentportal.domain.vo.req.mockinterview.MockInterviewCreateSessionReq;
import cn.qiming.intellilearn.modules.studentportal.domain.vo.res.mockinterview.MockInterviewSessionRes;

public interface StudentPortalMockInterviewBiz {

    MockInterviewSessionRes createSession(MockInterviewCreateSessionReq request);
}
