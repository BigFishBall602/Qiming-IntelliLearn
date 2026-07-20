package cn.qiming.intellilearn.modules.studentportal.service;

import cn.qiming.intellilearn.modules.student.domain.entity.StudentEntity;
import cn.qiming.intellilearn.modules.studentportal.domain.entity.StuPermissionEntity;

import java.util.List;

public interface StudentPortalPermissionService {

    List<StuPermissionEntity> listPermissions(StudentEntity student);

    List<String> listPermissionCodes(StudentEntity student);

    List<StuPermissionEntity> listApiPermissions(StudentEntity student);
}
