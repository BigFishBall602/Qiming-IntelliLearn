package cn.qiming.intellilearn.modules.system.service;

import cn.qiming.intellilearn.common.api.PageResult;
import cn.qiming.intellilearn.modules.system.domain.entity.SysPermissionEntity;
import cn.qiming.intellilearn.modules.system.domain.vo.req.PermissionCreateReq;
import cn.qiming.intellilearn.modules.system.domain.vo.req.PermissionQueryReq;
import cn.qiming.intellilearn.modules.system.domain.vo.req.PermissionUpdateReq;
import cn.qiming.intellilearn.modules.system.domain.vo.res.PermissionTreeRes;
import cn.qiming.intellilearn.modules.studentportal.domain.vo.res.StuPermissionTreeRes;

import java.util.List;

/**
 * 权限服务接口。
 */
public interface SysPermissionService {

    PageResult<SysPermissionEntity> page(PermissionQueryReq request);

    List<PermissionTreeRes> tree();

    List<StuPermissionTreeRes> studentTree();

    Long create(PermissionCreateReq request);

    void update(Long id, PermissionUpdateReq request);

    SysPermissionEntity detail(Long id);

    void delete(Long id);
}
