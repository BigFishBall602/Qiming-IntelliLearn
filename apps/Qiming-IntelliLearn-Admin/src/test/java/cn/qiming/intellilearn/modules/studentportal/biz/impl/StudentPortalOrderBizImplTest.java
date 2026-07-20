package cn.qiming.intellilearn.modules.studentportal.biz.impl;

import cn.qiming.intellilearn.config.YeepayDynamicProperties;
import cn.qiming.intellilearn.integration.yeepay.service.YeepayCashierService;
import cn.qiming.intellilearn.modules.payment.domain.entity.PaymentOrderEntity;
import cn.qiming.intellilearn.modules.payment.enums.PaymentOrderStatusEnum;
import cn.qiming.intellilearn.modules.payment.service.PaymentDelayCloseService;
import cn.qiming.intellilearn.modules.payment.service.PaymentOrderService;
import cn.qiming.intellilearn.modules.sales.domain.entity.OrderEntity;
import cn.qiming.intellilearn.modules.sales.service.OrderService;
import cn.qiming.intellilearn.modules.student.service.StudentService;
import cn.qiming.intellilearn.modules.studentportal.biz.support.StudentPortalBizSupport;
import cn.qiming.intellilearn.modules.studentportal.domain.vo.req.StudentPaymentUnifiedOrderReq;
import cn.qiming.intellilearn.modules.studentportal.domain.vo.res.StudentPaymentCashierRes;
import org.junit.jupiter.api.Test;
import org.redisson.api.RLock;
import org.redisson.api.RedissonClient;

import java.math.BigDecimal;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class StudentPortalOrderBizImplTest {

    @Test
    void createCashierOrderMarksOrderPaidAndReturnsLocalPaymentReturnUrlWhenYeepayDisabled() throws Exception {
        OrderService orderService = mock(OrderService.class);
        StudentService studentService = mock(StudentService.class);
        PaymentOrderService paymentOrderService = mock(PaymentOrderService.class);
        PaymentDelayCloseService paymentDelayCloseService = mock(PaymentDelayCloseService.class);
        YeepayCashierService yeepayCashierService = mock(YeepayCashierService.class);
        RedissonClient redissonClient = mock(RedissonClient.class);
        RLock lock = mock(RLock.class);
        StudentPortalBizSupport support = mock(StudentPortalBizSupport.class);
        YeepayDynamicProperties yeepayDynamicProperties = mock(YeepayDynamicProperties.class);

        OrderEntity order = new OrderEntity();
        order.setId(1L);
        order.setOrderNo("NE20260618540087");
        order.setStudentCode("XS20260618197703");
        order.setStudentName("XuZhe");
        order.setPhone("13800000000");
        order.setProductName("Python基础班");
        order.setReceivableAmount(new BigDecimal("0.01"));

        PaymentOrderEntity paymentOrder = new PaymentOrderEntity();
        paymentOrder.setId(11L);
        paymentOrder.setPaymentOrderNo("ZF2026061891583445");
        paymentOrder.setOrderNo(order.getOrderNo());

        StudentPaymentUnifiedOrderReq request = new StudentPaymentUnifiedOrderReq();
        request.setPaymentOrderNo(paymentOrder.getPaymentOrderNo());

        when(support.requireAuthorizedUnpaidOrder(1L)).thenReturn(order);
        when(redissonClient.getLock("student:payment:create:" + order.getOrderNo())).thenReturn(lock);
        when(lock.tryLock(0, 5L, java.util.concurrent.TimeUnit.MINUTES)).thenReturn(true);
        when(paymentOrderService.createIfAbsent(order, paymentOrder.getPaymentOrderNo())).thenReturn(paymentOrder);
        when(yeepayDynamicProperties.getEnabled()).thenReturn(false);

        StudentPortalOrderBizImpl biz = new StudentPortalOrderBizImpl(
                orderService,
                studentService,
                paymentOrderService,
                paymentDelayCloseService,
                yeepayCashierService,
                redissonClient,
                support,
                yeepayDynamicProperties
        );

        StudentPaymentCashierRes result = biz.createCashierOrder(1L, request);

        assertThat(result.getPaymentOrderId()).isEqualTo(11L);
        assertThat(result.getPaymentOrderNo()).isEqualTo("ZF2026061891583445");
        assertThat(result.getUniqueOrderNo()).isEqualTo("MOCK_ZF2026061891583445");
        assertThat(result.getCashierUrl()).isEqualTo("http://127.0.0.1:5174/payment-return?orderId=1&paymentOrderNo=ZF2026061891583445");
        verify(paymentOrderService).markMockPaySuccess(11L, "MOCK_ZF2026061891583445");
        verify(orderService).markPaid(order.getOrderNo(), order.getReceivableAmount());
        verify(yeepayCashierService, never()).unifiedOrder(org.mockito.ArgumentMatchers.any());
        verify(paymentDelayCloseService, never()).scheduleCloseIfStillWaiting(org.mockito.ArgumentMatchers.anyString());
    }

    @Test
    void createCashierOrderReusesExistingPaymentOrderWhenYeepayDisabled() throws Exception {
        OrderService orderService = mock(OrderService.class);
        StudentService studentService = mock(StudentService.class);
        PaymentOrderService paymentOrderService = mock(PaymentOrderService.class);
        PaymentDelayCloseService paymentDelayCloseService = mock(PaymentDelayCloseService.class);
        YeepayCashierService yeepayCashierService = mock(YeepayCashierService.class);
        RedissonClient redissonClient = mock(RedissonClient.class);
        RLock lock = mock(RLock.class);
        StudentPortalBizSupport support = mock(StudentPortalBizSupport.class);
        YeepayDynamicProperties yeepayDynamicProperties = mock(YeepayDynamicProperties.class);

        OrderEntity order = new OrderEntity();
        order.setId(1L);
        order.setOrderNo("NE20260618540087");
        order.setStudentCode("XS20260618197703");
        order.setStudentName("XuZhe");
        order.setPhone("13800000000");
        order.setProductName("Python基础班");
        order.setReceivableAmount(new BigDecimal("0.01"));

        PaymentOrderEntity existingPaymentOrder = new PaymentOrderEntity();
        existingPaymentOrder.setId(11L);
        existingPaymentOrder.setPaymentOrderNo("ZF2026061891583445");
        existingPaymentOrder.setOrderNo(order.getOrderNo());
        existingPaymentOrder.setPaymentStatus(PaymentOrderStatusEnum.FAILED.getCode());

        StudentPaymentUnifiedOrderReq request = new StudentPaymentUnifiedOrderReq();
        request.setPaymentOrderNo(existingPaymentOrder.getPaymentOrderNo());

        when(support.requireAuthorizedUnpaidOrder(1L)).thenReturn(order);
        when(redissonClient.getLock("student:payment:create:" + order.getOrderNo())).thenReturn(lock);
        when(lock.tryLock(0, 5L, java.util.concurrent.TimeUnit.MINUTES)).thenReturn(true);
        when(yeepayDynamicProperties.getEnabled()).thenReturn(false);
        when(paymentOrderService.findByPaymentOrderNo(existingPaymentOrder.getPaymentOrderNo())).thenReturn(existingPaymentOrder);

        StudentPortalOrderBizImpl biz = new StudentPortalOrderBizImpl(
                orderService,
                studentService,
                paymentOrderService,
                paymentDelayCloseService,
                yeepayCashierService,
                redissonClient,
                support,
                yeepayDynamicProperties
        );

        StudentPaymentCashierRes result = biz.createCashierOrder(1L, request);

        assertThat(result.getPaymentOrderId()).isEqualTo(11L);
        assertThat(result.getUniqueOrderNo()).isEqualTo("MOCK_ZF2026061891583445");
        assertThat(result.getCashierUrl()).isEqualTo("http://127.0.0.1:5174/payment-return?orderId=1&paymentOrderNo=ZF2026061891583445");
        verify(paymentOrderService, never()).createIfAbsent(order, existingPaymentOrder.getPaymentOrderNo());
        verify(paymentOrderService).markMockPaySuccess(11L, "MOCK_ZF2026061891583445");
        verify(orderService).markPaid(order.getOrderNo(), order.getReceivableAmount());
        verify(yeepayCashierService, never()).unifiedOrder(org.mockito.ArgumentMatchers.any());
        verify(paymentDelayCloseService, never()).scheduleCloseIfStillWaiting(org.mockito.ArgumentMatchers.anyString());
    }
}
