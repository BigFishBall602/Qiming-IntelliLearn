package cn.qiming.intellilearn.modules.interviewreview.service;

import cn.qiming.intellilearn.common.api.PageResult;
import cn.qiming.intellilearn.modules.interviewreview.domain.vo.req.InterviewQuestionQueryReq;
import cn.qiming.intellilearn.modules.interviewreview.domain.vo.res.InterviewQuestionBankRes;
import cn.qiming.intellilearn.modules.interviewreview.domain.vo.res.InterviewQuestionGenerateRes;
import cn.qiming.intellilearn.modules.interviewreview.domain.vo.res.InterviewQuestionSourceRes;

import java.util.List;

public interface InterviewQuestionBankService {

    PageResult<InterviewQuestionBankRes> page(InterviewQuestionQueryReq request);

    InterviewQuestionBankRes detail(Long id);

    List<InterviewQuestionSourceRes> sources(Long id);

    InterviewQuestionGenerateRes generateFromTask(Long taskId);
}
