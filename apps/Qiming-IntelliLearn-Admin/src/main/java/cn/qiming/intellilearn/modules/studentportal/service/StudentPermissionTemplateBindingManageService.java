package cn.qiming.intellilearn.modules.studentportal.service;

import cn.qiming.intellilearn.modules.student.domain.entity.StudentEntity;
import cn.qiming.intellilearn.modules.student.domain.vo.req.StudentBindPermissionTemplateReq;
import cn.qiming.intellilearn.modules.student.domain.vo.res.StudentPermissionTemplateDetailRes;
import cn.qiming.intellilearn.modules.studentportal.domain.entity.StuPermissionTemplateEntity;

public interface StudentPermissionTemplateBindingManageService {

    StudentPermissionTemplateDetailRes detail(Long studentId);

    void bind(Long studentId, StudentBindPermissionTemplateReq request);

    void unbind(Long studentId);

    StuPermissionTemplateEntity resolveEffectiveTemplate(StudentEntity student);

    void fillEffectiveTemplateSummary(StudentEntity student);
}
