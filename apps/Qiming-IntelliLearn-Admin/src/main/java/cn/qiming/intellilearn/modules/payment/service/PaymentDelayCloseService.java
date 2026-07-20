package cn.qiming.intellilearn.modules.payment.service;

public interface PaymentDelayCloseService {

    void scheduleCloseIfStillWaiting(String paymentOrderNo);
}
