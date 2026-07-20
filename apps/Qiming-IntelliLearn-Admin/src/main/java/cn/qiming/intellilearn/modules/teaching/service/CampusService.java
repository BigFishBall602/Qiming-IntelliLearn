package cn.qiming.intellilearn.modules.teaching.service;

import cn.qiming.intellilearn.common.api.PageResult;
import cn.qiming.intellilearn.modules.teaching.domain.entity.CampusEntity;
import cn.qiming.intellilearn.modules.teaching.domain.vo.req.CampusCreateReq;
import cn.qiming.intellilearn.modules.teaching.domain.vo.req.CampusQueryReq;
import cn.qiming.intellilearn.modules.teaching.domain.vo.req.CampusUpdateReq;

public interface CampusService {

    PageResult<CampusEntity> page(CampusQueryReq request);

    CampusEntity detail(Long id);

    Long create(CampusCreateReq request);

    void update(Long id, CampusUpdateReq request);

    void delete(Long id);
}
