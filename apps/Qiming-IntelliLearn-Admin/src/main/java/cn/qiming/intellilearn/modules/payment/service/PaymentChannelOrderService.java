package cn.qiming.intellilearn.modules.payment.service;

import cn.qiming.intellilearn.modules.payment.domain.entity.PaymentChannelOrderEntity;

public interface PaymentChannelOrderService {

    void saveOrUpdate(PaymentChannelOrderEntity entity);

    PaymentChannelOrderEntity findLatestByPaymentOrderNo(String paymentOrderNo);
}
