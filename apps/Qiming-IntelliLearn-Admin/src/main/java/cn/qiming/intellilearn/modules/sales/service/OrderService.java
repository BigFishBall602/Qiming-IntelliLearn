package cn.qiming.intellilearn.modules.sales.service;

import java.math.BigDecimal;

import cn.qiming.intellilearn.common.api.PageResult;
import cn.qiming.intellilearn.modules.sales.domain.entity.OrderEntity;
import cn.qiming.intellilearn.modules.sales.domain.vo.req.OrderCreateReq;
import cn.qiming.intellilearn.modules.sales.domain.vo.req.OrderQueryReq;
import cn.qiming.intellilearn.modules.sales.domain.vo.req.OrderUpdateReq;

public interface OrderService {

    PageResult<OrderEntity> page(OrderQueryReq request);

    OrderEntity detail(Long id);

    OrderEntity findLatestByStudentCode(String studentCode);

    Long create(OrderCreateReq request);

    void update(Long id, OrderUpdateReq request);

    void markPaid(String orderNo, BigDecimal paidAmount);

    void delete(Long id);
}
