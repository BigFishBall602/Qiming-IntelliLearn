package cn.qiming.intellilearn.integration.yeepay.domain;

import lombok.Builder;
import lombok.Value;

import java.math.BigDecimal;

@Value
@Builder
public class YeepayUnifiedOrderReq {

    Long localPaymentOrderId;

    Long businessOrderId;

    String paymentOrderNo;

    String businessOrderNo;

    BigDecimal orderAmount;

    String goodsName;

    String studentCode;

    String studentName;

    String phone;
}
