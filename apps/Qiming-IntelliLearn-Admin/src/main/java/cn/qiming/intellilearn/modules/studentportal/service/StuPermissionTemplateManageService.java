package cn.qiming.intellilearn.modules.studentportal.service;

import cn.qiming.intellilearn.common.api.PageResult;
import cn.qiming.intellilearn.modules.studentportal.domain.entity.StuPermissionTemplateEntity;
import cn.qiming.intellilearn.modules.studentportal.domain.vo.req.StuAssignPermissionReq;
import cn.qiming.intellilearn.modules.studentportal.domain.vo.req.StuPermissionTemplateCreateReq;
import cn.qiming.intellilearn.modules.studentportal.domain.vo.req.StuPermissionTemplateQueryReq;
import cn.qiming.intellilearn.modules.studentportal.domain.vo.req.StuPermissionTemplateUpdateReq;
import cn.qiming.intellilearn.modules.studentportal.domain.vo.res.StuPermissionTemplateDetailRes;

public interface StuPermissionTemplateManageService {

    PageResult<StuPermissionTemplateEntity> page(StuPermissionTemplateQueryReq request);

    Long create(StuPermissionTemplateCreateReq request);

    void update(Long id, StuPermissionTemplateUpdateReq request);

    StuPermissionTemplateDetailRes detail(Long id);

    void delete(Long id);

    void assignPermissions(Long id, StuAssignPermissionReq request);
}
