package cn.qiming.intellilearn.modules.teaching.mapper;

import cn.qiming.intellilearn.modules.teaching.domain.entity.DutyAssignmentEntity;
import cn.qiming.intellilearn.modules.teaching.domain.vo.res.ClassDutyCandidateRecordRes;
import org.apache.ibatis.annotations.Param;

import java.util.Date;
import java.util.List;

public interface DutyAssignmentMapper {

    List<ClassDutyCandidateRecordRes> selectClassDutyCandidates(@Param("dutyDate") Date dutyDate);

    DutyAssignmentEntity selectGlobalDuty(@Param("dutyDate") Date dutyDate, @Param("dutyType") String dutyType);

    int upsert(DutyAssignmentEntity entity);
}
