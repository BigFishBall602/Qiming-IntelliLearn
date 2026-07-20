package cn.qiming.intellilearn.modules.payment.service;

import cn.qiming.intellilearn.common.api.PageResult;
import cn.qiming.intellilearn.modules.payment.domain.entity.PaymentOrderEntity;
import cn.qiming.intellilearn.modules.payment.domain.vo.req.PaymentOrderQueryReq;
import cn.qiming.intellilearn.modules.sales.domain.entity.OrderEntity;

public interface PaymentOrderService {

    PageResult<PaymentOrderEntity> page(PaymentOrderQueryReq request);

    String generatePaymentOrderNo();

    PaymentOrderEntity createIfAbsent(OrderEntity order, String paymentOrderNo);

    PaymentOrderEntity findByPaymentOrderNo(String paymentOrderNo);

    PaymentOrderEntity findLatestByOrderNo(String orderNo);

    PaymentOrderEntity findByUniqueOrderNo(String uniqueOrderNo);

    boolean markProcessing(Long id);

    void saveUnifiedOrderResult(PaymentOrderEntity entity);

    void markFailed(Long id, String lastErrorMsg);

    void handleCallbackResult(PaymentOrderEntity entity);

    void markMockPaySuccess(Long id, String uniqueOrderNo);

    boolean closeIfUnifiedOrderCreated(Long id, String lastErrorMsg);
}
