package cn.qiming.intellilearn.modules.teaching.service;

import cn.qiming.intellilearn.common.api.PageResult;
import cn.qiming.intellilearn.modules.teaching.domain.entity.CourseEntity;
import cn.qiming.intellilearn.modules.teaching.domain.vo.req.CourseCreateReq;
import cn.qiming.intellilearn.modules.teaching.domain.vo.req.CourseQueryReq;
import cn.qiming.intellilearn.modules.teaching.domain.vo.req.CourseUpdateReq;

public interface CourseService {

    PageResult<CourseEntity> page(CourseQueryReq request);

    CourseEntity detail(Long id);

    Long create(CourseCreateReq request);

    void update(Long id, CourseUpdateReq request);

    void delete(Long id);
}
