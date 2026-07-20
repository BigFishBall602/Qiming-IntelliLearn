package cn.qiming.intellilearn.integration.yeepay.callback.service;

import cn.qiming.intellilearn.common.redis.RedisKeyConstants;
import cn.qiming.intellilearn.modules.payment.domain.entity.PaymentOrderEntity;
import cn.qiming.intellilearn.modules.payment.service.PaymentOrderService;
import com.alibaba.fastjson2.JSON;
import com.alibaba.fastjson2.JSONObject;
import com.yeepay.yop.sdk.service.common.callback.YopCallback;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.redisson.api.RLock;
import org.redisson.api.RedissonClient;
import org.springframework.stereotype.Service;

@Slf4j
@Service
@RequiredArgsConstructor
public class YeepayPaymentCallbackService {

    private final PaymentOrderService paymentOrderService;
    private final YeepayPaymentCallbackTxService yeepayPaymentCallbackTxService;
    private final RedissonClient redissonClient;

    public void handle(YopCallback callback) {
        JSONObject bizData = parseBizData(callback.getBizData());
        String uniqueOrderNo = bizData.getString("uniqueOrderNo");
        String status = bizData.getString("status");
        String paymentOrderNo = bizData.getString("orderId");

        log.info("receive yeepay payment callback, type={}, uniqueOrderNo={}, status={}, validSign={}, bizData={}",
                callback.getType(), uniqueOrderNo, status, callback.isValidSign(), callback.getBizData());
        PaymentOrderEntity paymentOrder = findPaymentOrder(uniqueOrderNo, paymentOrderNo);
        yeepayPaymentCallbackTxService.persistCallbackResult(
                callback,
                callback.getBizData(),
                uniqueOrderNo,
                status,
                paymentOrder
        );

        releasePaymentCreateLock(paymentOrder);
    }

    private void releasePaymentCreateLock(PaymentOrderEntity paymentOrder) {
        if (paymentOrder == null || paymentOrder.getOrderNo() == null || paymentOrder.getOrderNo().trim().isEmpty()) {
            return;
        }
        String lockKey = RedisKeyConstants.studentPaymentCreateLockKey(paymentOrder.getOrderNo().trim());
        RLock lock = redissonClient.getLock(lockKey);
        try {
            if (lock.isLocked()) {
                lock.forceUnlock();
                log.info("release student payment create lock success, lockKey={}", lockKey);
            }
        } catch (Exception ex) {
            log.warn("release student payment create lock failed, lockKey={}", lockKey, ex);
        }
    }

    private PaymentOrderEntity findPaymentOrder(String uniqueOrderNo, String paymentOrderNo) {
        PaymentOrderEntity paymentOrder = paymentOrderService.findByUniqueOrderNo(uniqueOrderNo);
        if (paymentOrder != null) {
            return paymentOrder;
        }
        return paymentOrderService.findByPaymentOrderNo(paymentOrderNo);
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
