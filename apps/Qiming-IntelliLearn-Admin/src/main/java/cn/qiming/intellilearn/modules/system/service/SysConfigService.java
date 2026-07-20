package cn.qiming.intellilearn.modules.system.service;

import cn.qiming.intellilearn.common.api.PageResult;
import cn.qiming.intellilearn.common.dataConfig.entity.SysConfigEntity;
import cn.qiming.intellilearn.modules.system.domain.vo.req.SysConfigCreateReq;
import cn.qiming.intellilearn.modules.system.domain.vo.req.SysConfigQueryReq;
import cn.qiming.intellilearn.modules.system.domain.vo.req.SysConfigUpdateReq;

public interface SysConfigService {

    PageResult<SysConfigEntity> page(SysConfigQueryReq request);

    SysConfigEntity detail(Long id);

    Long create(SysConfigCreateReq request);

    void update(Long id, SysConfigUpdateReq request);

    void delete(Long id);
}
