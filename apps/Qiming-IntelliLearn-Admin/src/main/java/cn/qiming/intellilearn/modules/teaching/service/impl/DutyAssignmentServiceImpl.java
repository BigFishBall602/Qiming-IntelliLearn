package cn.qiming.intellilearn.modules.teaching.service.impl;

import cn.qiming.intellilearn.modules.teaching.domain.entity.DutyAssignmentEntity;
import cn.qiming.intellilearn.modules.teaching.domain.vo.res.ClassDutyCandidateRecordRes;
import cn.qiming.intellilearn.modules.teaching.mapper.DutyAssignmentMapper;
import cn.qiming.intellilearn.modules.teaching.service.DutyAssignmentService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Date;
import java.util.List;

@Service
@RequiredArgsConstructor
public class DutyAssignmentServiceImpl implements DutyAssignmentService {

    private final DutyAssignmentMapper dutyAssignmentMapper;

    @Override
    public List<ClassDutyCandidateRecordRes> listClassDutyCandidates(Date dutyDate) {
        return dutyAssignmentMapper.selectClassDutyCandidates(dutyDate);
    }

    @Override
    public DutyAssignmentEntity getGlobalDuty(Date dutyDate, String dutyType) {
        return dutyAssignmentMapper.selectGlobalDuty(dutyDate, dutyType);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void save(DutyAssignmentEntity entity) {
        dutyAssignmentMapper.upsert(entity);
    }
}
