package cn.qiming.intellilearn.modules.system.service;

import cn.qiming.intellilearn.common.api.PageResult;
import cn.qiming.intellilearn.modules.system.domain.entity.SysRoleEntity;
import cn.qiming.intellilearn.modules.system.domain.vo.req.AssignPermissionReq;
import cn.qiming.intellilearn.modules.system.domain.vo.req.RoleCreateReq;
import cn.qiming.intellilearn.modules.system.domain.vo.req.RoleQueryReq;
import cn.qiming.intellilearn.modules.system.domain.vo.req.RoleUpdateReq;
import cn.qiming.intellilearn.modules.system.domain.vo.res.RoleDetailRes;

/**
 * 角色服务接口。
 */
public interface SysRoleService {

    PageResult<SysRoleEntity> page(RoleQueryReq request);

    Long create(RoleCreateReq request);

    void update(Long id, RoleUpdateReq request);

    RoleDetailRes detail(Long id);

    void delete(Long id);

    void assignPermissions(Long roleId, AssignPermissionReq request);
}
