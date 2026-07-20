package cn.qiming.intellilearn.modules.sales.mapper;

import cn.qiming.intellilearn.modules.sales.domain.entity.OrderEntity;
import org.apache.ibatis.annotations.Param;

import java.util.List;

public interface OrderMapper {

    int insert(OrderEntity entity);

    int updateById(OrderEntity entity);

    OrderEntity selectById(@Param("id") Long id);

    OrderEntity selectByOrderNo(@Param("orderNo") String orderNo);

    OrderEntity selectByStudentCode(@Param("studentCode") String studentCode);

    OrderEntity selectLatestByStudentCode(@Param("studentCode") String studentCode);

    List<OrderEntity> selectPage(@Param("keyword") String keyword, @Param("orderStatus") String orderStatus);

    int deleteById(@Param("id") Long id);
}
