package cn.qiming.intellilearn.modules.system.service;

import cn.qiming.intellilearn.common.api.PageResult;
import cn.qiming.intellilearn.modules.system.domain.entity.SysUserEntity;
import cn.qiming.intellilearn.modules.system.domain.vo.req.AssignRoleReq;
import cn.qiming.intellilearn.modules.system.domain.vo.req.UserCreateReq;
import cn.qiming.intellilearn.modules.system.domain.vo.req.UserQueryReq;
import cn.qiming.intellilearn.modules.system.domain.vo.req.UserUpdateReq;
import cn.qiming.intellilearn.modules.system.domain.vo.res.UserDetailRes;

/**
 * 用户服务接口。
 */
public interface SysUserService {

    PageResult<SysUserEntity> page(UserQueryReq request);

    Long create(UserCreateReq request);

    void update(Long id, UserUpdateReq request);

    UserDetailRes detail(Long id);

    void delete(Long id);

    void assignRoles(Long userId, AssignRoleReq request);
}
