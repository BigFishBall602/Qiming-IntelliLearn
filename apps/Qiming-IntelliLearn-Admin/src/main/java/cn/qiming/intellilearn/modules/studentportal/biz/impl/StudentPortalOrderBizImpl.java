package cn.qiming.intellilearn.modules.studentportal.biz.impl;

import cn.qiming.intellilearn.common.exception.BusinessException;
import cn.qiming.intellilearn.common.redis.RedisKeyConstants;
import cn.qiming.intellilearn.config.YeepayDynamicProperties;
import cn.qiming.intellilearn.integration.yeepay.domain.YeepayUnifiedOrderReq;
import cn.qiming.intellilearn.integration.yeepay.domain.YeepayUnifiedOrderRes;
import cn.qiming.intellilearn.integration.yeepay.service.YeepayCashierService;
import cn.qiming.intellilearn.modules.payment.domain.entity.PaymentOrderEntity;
import cn.qiming.intellilearn.modules.payment.enums.PaymentOrderStatusEnum;
import cn.qiming.intellilearn.modules.payment.service.PaymentDelayCloseService;
import cn.qiming.intellilearn.modules.payment.service.PaymentOrderService;
import cn.qiming.intellilearn.modules.sales.domain.entity.OrderEntity;
import cn.qiming.intellilearn.modules.sales.service.OrderService;
import cn.qiming.intellilearn.modules.student.domain.entity.StudentEntity;
import cn.qiming.intellilearn.modules.student.domain.vo.req.StudentCreateReq;
import cn.qiming.intellilearn.modules.student.service.StudentService;
import cn.qiming.intellilearn.modules.studentportal.biz.StudentPortalOrderBiz;
import cn.qiming.intellilearn.modules.studentportal.biz.support.StudentPortalBizSupport;
import cn.qiming.intellilearn.modules.studentportal.domain.vo.req.StudentEnrollmentSubmitReq;
import cn.qiming.intellilearn.modules.studentportal.domain.vo.req.StudentPaymentUnifiedOrderReq;
import cn.qiming.intellilearn.modules.studentportal.domain.vo.res.StudentEnrollmentDraftRes;
import cn.qiming.intellilearn.modules.studentportal.domain.vo.res.StudentPaymentCashierRes;
import cn.qiming.intellilearn.modules.studentportal.domain.vo.res.StudentPaymentPreviewRes;
import cn.qiming.intellilearn.modules.studentportal.domain.vo.res.StudentPaymentReturnStatusRes;
import cn.qiming.intellilearn.modules.studentportal.domain.vo.res.StudentPortalLoginRes;
import lombok.RequiredArgsConstructor;
import org.redisson.api.RLock;
import org.redisson.api.RedissonClient;
import org.springframework.stereotype.Service;

import java.util.concurrent.TimeUnit;

@Service
@RequiredArgsConstructor
public class StudentPortalOrderBizImpl implements StudentPortalOrderBiz {

    private static final long PAYMENT_CREATE_LOCK_LEASE_MINUTES = 5L;
    private static final String MOCK_UNIQUE_ORDER_NO_PREFIX = "MOCK_";
    private static final String LOCAL_PAYMENT_RETURN_BASE_URL = "http://127.0.0.1:5174/payment-return";

    private final OrderService orderService;
    private final StudentService studentService;
    private final PaymentOrderService paymentOrderService;
    private final PaymentDelayCloseService paymentDelayCloseService;
    private final YeepayCashierService yeepayCashierService;
    private final RedissonClient redissonClient;
    private final StudentPortalBizSupport support;
    private final YeepayDynamicProperties yeepayDynamicProperties;

    @Override
    public StudentPaymentPreviewRes paymentPreview(Long orderId) {
        return support.toPaymentPreview(support.requireAuthorizedUnpaidOrder(orderId));
    }

    @Override
    public StudentPaymentCashierRes createCashierOrder(Long orderId, StudentPaymentUnifiedOrderReq request) {
        OrderEntity order = support.requireAuthorizedUnpaidOrder(orderId);
        RLock lock = redissonClient.getLock(RedisKeyConstants.studentPaymentCreateLockKey(order.getOrderNo()));
        boolean locked;
        boolean keepLock = false;
        try {
            locked = lock.tryLock(0, PAYMENT_CREATE_LOCK_LEASE_MINUTES, TimeUnit.MINUTES);
        } catch (InterruptedException ex) {
            Thread.currentThread().interrupt();
            throw new BusinessException(500, "获取支付锁失败，请稍后重试");
        }
        if (!locked) {
            throw new BusinessException(409, "订单正在支付处理中，请勿重复操作");
        }

        try {
            StudentPaymentCashierRes res = createCashierOrderInternal(order, request);
            keepLock = true;
            return res;
        } finally {
            if (!keepLock && lock.isHeldByCurrentThread()) {
                lock.unlock();
            }
        }
    }

    @Override
    public StudentPaymentReturnStatusRes paymentReturnStatus(Long orderId) {
        OrderEntity order = support.requireAuthorizedOrder(orderId);
        PaymentOrderEntity paymentOrder = paymentOrderService.findLatestByOrderNo(order.getOrderNo());
        StudentEntity student = studentService.findByStudentCode(order.getStudentCode());
        return support.buildPaymentReturnStatus(order, paymentOrder, student);
    }

    @Override
    public StudentPaymentReturnStatusRes publicPaymentReturnStatus(Long orderId, String paymentOrderNo) {
        OrderEntity order = orderService.detail(orderId);
        if (order == null) {
            throw new BusinessException(404, "订单不存在");
        }
        PaymentOrderEntity paymentOrder = paymentOrderService.findByPaymentOrderNo(paymentOrderNo);
        if (paymentOrder == null || !order.getOrderNo().equals(paymentOrder.getOrderNo())) {
            throw new BusinessException(403, "支付回跳参数无效");
        }
        StudentEntity student = studentService.findByStudentCode(order.getStudentCode());
        return support.buildPaymentReturnStatus(order, paymentOrder, student);
    }

    @Override
    public StudentEnrollmentDraftRes enrollmentDraft(Long orderId) {
        return support.toEnrollmentDraft(support.requireAuthorizedPaidOrder(orderId));
    }

    @Override
    public StudentPortalLoginRes submitEnrollment(Long orderId, StudentEnrollmentSubmitReq request) {
        OrderEntity order = support.requireAuthorizedPaidOrder(orderId);
        StudentEntity existingStudent = studentService.findByStudentCode(order.getStudentCode());
        if (existingStudent != null) {
            StudentPortalLoginRes res = new StudentPortalLoginRes();
            res.setAction(StudentPortalBizSupport.ACTION_LOGIN_SUCCESS);
            res.setStudentId(existingStudent.getId());
            res.setStudentCode(existingStudent.getStudentCode());
            res.setStudentName(existingStudent.getStudentName());
            support.fillLoginSession(res, existingStudent.getId(), existingStudent.getStudentCode(), existingStudent.getStudentName(), StudentPortalBizSupport.SCOPE_FULL, null);
            return res;
        }

        StudentCreateReq createReq = new StudentCreateReq();
        createReq.setStudentCode(order.getStudentCode());
        createReq.setStudentName(order.getStudentName());
        createReq.setPhone(request.getPhone());
        createReq.setPassword(request.getPassword());
        createReq.setGraduationSession(request.getGraduationSession());
        createReq.setSchool(request.getSchool());
        createReq.setEducation(request.getEducation());
        createReq.setStudyMode(order.getProductStudyMode());
        createReq.setClassId("OFFLINE".equals(order.getProductStudyMode()) ? request.getClassId() : null);
        createReq.setProductId(order.getProductId());
        createReq.setJoinTime(request.getJoinTime());
        Long studentId = studentService.create(createReq);

        StudentPortalLoginRes res = new StudentPortalLoginRes();
        res.setAction(StudentPortalBizSupport.ACTION_LOGIN_SUCCESS);
        res.setStudentId(studentId);
        res.setStudentCode(order.getStudentCode());
        res.setStudentName(order.getStudentName());
        support.fillLoginSession(res, studentId, order.getStudentCode(), order.getStudentName(), StudentPortalBizSupport.SCOPE_FULL, null);
        return res;
    }

    private StudentPaymentCashierRes createCashierOrderInternal(OrderEntity order, StudentPaymentUnifiedOrderReq request) {
        if (!Boolean.TRUE.equals(yeepayDynamicProperties.getEnabled())) {
            PaymentOrderEntity paymentOrder = findOrCreatePaymentOrder(order, request.getPaymentOrderNo());
            return createMockPaidCashierRes(order, paymentOrder);
        }

        PaymentOrderEntity paymentOrder = paymentOrderService.createIfAbsent(order, request.getPaymentOrderNo());
        if (PaymentOrderStatusEnum.UNIFIED_ORDER_CREATED.getCode().equals(paymentOrder.getPaymentStatus())) {
            return toCashierRes(order, paymentOrder, null);
        }
        if (!paymentOrderService.markProcessing(paymentOrder.getId())) {
            throw new BusinessException(409, "支付单正在处理中，请勿重复点击");
        }

        try {
            YeepayUnifiedOrderRes unifiedOrderRes = yeepayCashierService.unifiedOrder(YeepayUnifiedOrderReq.builder()
                    .localPaymentOrderId(paymentOrder.getId())
                    .businessOrderId(order.getId())
                    .paymentOrderNo(paymentOrder.getPaymentOrderNo())
                    .businessOrderNo(order.getOrderNo())
                    .orderAmount(order.getReceivableAmount())
                    .goodsName(order.getProductName())
                    .studentCode(order.getStudentCode())
                    .studentName(order.getStudentName())
                    .phone(order.getPhone())
                    .build());

            paymentOrder.setUniqueOrderNo(unifiedOrderRes.getUniqueOrderNo());
            paymentOrder.setLastErrorMsg(null);
            paymentOrderService.saveUnifiedOrderResult(paymentOrder);
            paymentDelayCloseService.scheduleCloseIfStillWaiting(paymentOrder.getPaymentOrderNo());
            return toCashierRes(order, paymentOrder, unifiedOrderRes);
        } catch (RuntimeException ex) {
            paymentOrderService.markFailed(paymentOrder.getId(), ex.getMessage());
            throw ex;
        }
    }

    private PaymentOrderEntity findOrCreatePaymentOrder(OrderEntity order, String paymentOrderNo) {
        PaymentOrderEntity existingPaymentOrder = paymentOrderService.findByPaymentOrderNo(paymentOrderNo);
        if (existingPaymentOrder == null) {
            return paymentOrderService.createIfAbsent(order, paymentOrderNo);
        }
        if (!order.getOrderNo().equals(existingPaymentOrder.getOrderNo())) {
            throw new BusinessException(403, "支付单与订单不匹配");
        }
        return existingPaymentOrder;
    }

    private StudentPaymentCashierRes createMockPaidCashierRes(OrderEntity order, PaymentOrderEntity paymentOrder) {
        String uniqueOrderNo = MOCK_UNIQUE_ORDER_NO_PREFIX + paymentOrder.getPaymentOrderNo();
        paymentOrderService.markMockPaySuccess(paymentOrder.getId(), uniqueOrderNo);
        orderService.markPaid(order.getOrderNo(), order.getReceivableAmount());
        paymentOrder.setPaymentStatus(PaymentOrderStatusEnum.PAY_SUCCESS.getCode());
        paymentOrder.setUniqueOrderNo(uniqueOrderNo);
        StudentPaymentCashierRes res = toCashierRes(order, paymentOrder, null);
        res.setCashierUrl(buildLocalPaymentReturnUrl(order, paymentOrder));
        return res;
    }

    private String buildLocalPaymentReturnUrl(OrderEntity order, PaymentOrderEntity paymentOrder) {
        return LOCAL_PAYMENT_RETURN_BASE_URL
                + "?orderId=" + order.getId()
                + "&paymentOrderNo=" + paymentOrder.getPaymentOrderNo();
    }

    private StudentPaymentCashierRes toCashierRes(OrderEntity order,
                                                  PaymentOrderEntity paymentOrder,
                                                  YeepayUnifiedOrderRes unifiedOrderRes) {
        StudentPaymentCashierRes res = new StudentPaymentCashierRes();
        res.setOrderId(order.getId());
        res.setOrderNo(order.getOrderNo());
        res.setPaymentOrderId(paymentOrder.getId());
        res.setPaymentOrderNo(paymentOrder.getPaymentOrderNo());
        res.setUniqueOrderNo(unifiedOrderRes != null ? unifiedOrderRes.getUniqueOrderNo() : paymentOrder.getUniqueOrderNo());
        res.setCashierUrl(unifiedOrderRes != null ? unifiedOrderRes.getCashierUrl() : null);
        return res;
    }
}
