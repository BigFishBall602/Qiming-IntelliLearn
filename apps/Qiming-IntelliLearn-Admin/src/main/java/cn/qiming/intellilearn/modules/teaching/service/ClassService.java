package cn.qiming.intellilearn.modules.teaching.service;

import cn.qiming.intellilearn.common.api.PageResult;
import cn.qiming.intellilearn.modules.teaching.domain.entity.ClassEntity;
import cn.qiming.intellilearn.modules.teaching.domain.vo.req.ClassCreateReq;
import cn.qiming.intellilearn.modules.teaching.domain.vo.req.ClassQueryReq;
import cn.qiming.intellilearn.modules.teaching.domain.vo.req.ClassUpdateReq;

public interface ClassService {

    PageResult<ClassEntity> page(ClassQueryReq request);

    ClassEntity detail(Long id);

    Long create(ClassCreateReq request);

    void update(Long id, ClassUpdateReq request);

    void delete(Long id);
}
