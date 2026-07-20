package cn.qiming.intellilearn.integration.yeepay.callback.service.impl;

import com.alibaba.fastjson2.JSON;
import com.alibaba.fastjson2.JSONObject;
import com.yeepay.yop.sdk.service.common.callback.YopCallback;
import cn.qiming.intellilearn.integration.yeepay.callback.service.YeepayPaymentCallbackTxService;
import cn.qiming.intellilearn.modules.payment.domain.entity.PaymentChannelOrderEntity;
import cn.qiming.intellilearn.modules.payment.domain.entity.PaymentOrderEntity;
import cn.qiming.intellilearn.modules.payment.enums.PaymentOrderStatusEnum;
import cn.qiming.intellilearn.modules.payment.service.PaymentChannelOrderService;
import cn.qiming.intellilearn.modules.payment.service.PaymentOrderService;
import cn.qiming.intellilearn.modules.sales.service.OrderService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.Date;

@Slf4j
@Service
@RequiredArgsConstructor
public class YeepayPaymentCallbackTxServiceImpl implements YeepayPaymentCallbackTxService {

    private final PaymentOrderService paymentOrderService;
    private final PaymentChannelOrderService paymentChannelOrderService;
    private final OrderService orderService;

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void persistCallbackResult(YopCallback callback,
                                      String bizData,
                                      String uniqueOrderNo,
                                      String status,
                                      PaymentOrderEntity paymentOrder) {
        JSONObject bizDataJson = parseBizData(bizData);
        paymentChannelOrderService.saveOrUpdate(buildChannelOrder(callback, bizDataJson, paymentOrder));
        if (paymentOrder == null) {
            return;
        }

        paymentOrder.setUniqueOrderNo(uniqueOrderNo);
        paymentOrder.setPaymentStatus(resolvePaymentStatus(status));
        paymentOrder.setLastErrorMsg(resolveLastError(bizDataJson));
        paymentOrderService.handleCallbackResult(paymentOrder);
        if ("SUCCESS".equalsIgnoreCase(status)) {
            orderService.markPaid(paymentOrder.getOrderNo(), resolveOrderPaidAmount(bizDataJson, paymentOrder));
        }
    }

    private PaymentChannelOrderEntity buildChannelOrder(YopCallback callback,
                                                        JSONObject bizData,
                                                        PaymentOrderEntity paymentOrder) {
        PaymentChannelOrderEntity entity = new PaymentChannelOrderEntity();
        entity.setPaymentOrderNo(paymentOrder != null ? paymentOrder.getPaymentOrderNo() : bizData.getString("orderId"));
        entity.setUniqueOrderNo(bizData.getString("uniqueOrderNo"));
        entity.setMerchantNo(bizData.getString("merchantNo"));
        entity.setOrderId(bizData.getString("orderId"));
        entity.setChannelOrderId(bizData.getString("channelOrderId"));
        entity.setOrderAmount(parseAmount(bizData.getString("orderAmount")));
        entity.setPayAmount(parseAmount(bizData.getString("payAmount")));
        entity.setStatus(bizData.getString("status"));
        entity.setPaySuccessDate(bizData.getString("paySuccessDate"));
        entity.setChannel(bizData.getString("channel"));
        entity.setPayerInfo(stringify(bizData.get("payerInfo")));
        entity.setFailCode(bizData.getString("failCode"));
        entity.setFailReason(bizData.getString("failReason"));
        entity.setChannelTrxId(bizData.getString("channelTrxId"));
        entity.setBankOrderId(bizData.getString("bankOrderId"));
        entity.setCallbackType(callback.getType());
        entity.setCallbackBody(callback.getBizData());
        entity.setCallbackTime(new Date());
        return entity;
    }

    private String resolvePaymentStatus(String status) {
        if ("SUCCESS".equalsIgnoreCase(status)) {
            return PaymentOrderStatusEnum.PAY_SUCCESS.getCode();
        }
        if ("FAIL".equalsIgnoreCase(status)) {
            return PaymentOrderStatusEnum.FAILED.getCode();
        }
        return PaymentOrderStatusEnum.UNIFIED_ORDER_CREATED.getCode();
    }

    private String resolveLastError(JSONObject bizData) {
        String failReason = bizData.getString("failReason");
        if (failReason != null && !failReason.trim().isEmpty()) {
            return failReason;
        }
        return bizData.getString("failCode");
    }

    private BigDecimal resolveOrderPaidAmount(JSONObject bizData, PaymentOrderEntity paymentOrder) {
        BigDecimal payAmount = parseAmount(bizData.getString("payAmount"));
        if (payAmount != null) {
            return payAmount;
        }
        return paymentOrder.getPaymentAmount();
    }

    private BigDecimal parseAmount(String amount) {
        if (amount == null || amount.trim().isEmpty()) {
            return null;
        }
        try {
            return new BigDecimal(amount.trim());
        } catch (Exception ex) {
            log.warn("parse amount failed, amount={}", amount, ex);
            return null;
        }
    }

    private String stringify(Object value) {
        if (value == null) {
            return null;
        }
        if (value instanceof String str) {
            return str;
        }
        return JSON.toJSONString(value);
    }

    private JSONObject parseBizData(String bizData) {
        if (bizData == null || bizData.trim().isEmpty()) {
            return new JSONObject();
        }
        try {
            return JSON.parseObject(bizData);
        } catch (Exception ex) {
            log.warn("parse yeepay callback bizData failed, bizData={}", bizData, ex);
            return new JSONObject();
        }
    }
}
