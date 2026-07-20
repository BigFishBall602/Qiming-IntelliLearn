package cn.qiming.intellilearn.modules.mediaagent.mapper;

import cn.qiming.intellilearn.modules.mediaagent.domain.entity.MediaProjectEntity;
import org.apache.ibatis.annotations.Param;

public interface MediaProjectMapper {

    int insert(MediaProjectEntity entity);

    MediaProjectEntity selectById(@Param("id") Long id);
}
