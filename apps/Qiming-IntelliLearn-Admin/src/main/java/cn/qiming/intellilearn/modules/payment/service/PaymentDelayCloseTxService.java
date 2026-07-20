package cn.qiming.intellilearn.modules.payment.service;

public interface PaymentDelayCloseTxService {

    void closeIfStillWaiting(String paymentOrderNo);
}
