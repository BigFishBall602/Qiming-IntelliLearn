package cn.qiming.intellilearn.modules.dataanalysis.service;

import cn.qiming.intellilearn.modules.dataanalysis.domain.vo.req.DataAnalysisPlanReq;
import cn.qiming.intellilearn.modules.dataanalysis.domain.vo.req.DataAnalysisAnalyzeReq;
import cn.qiming.intellilearn.modules.dataanalysis.domain.vo.res.DataAnalysisAnalyzeRes;
import cn.qiming.intellilearn.modules.dataanalysis.domain.vo.res.DataAnalysisPlanRes;

public interface DataAnalysisService {

    DataAnalysisPlanRes plan(DataAnalysisPlanReq request);

    DataAnalysisAnalyzeRes analyze(DataAnalysisAnalyzeReq request);
}
