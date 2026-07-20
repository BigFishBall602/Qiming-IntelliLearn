package cn.qiming.intellilearn.modules.sales.controller;

import cn.qiming.intellilearn.common.api.ApiResponse;
import cn.qiming.intellilearn.common.api.PageResult;
import cn.qiming.intellilearn.modules.payment.domain.entity.PaymentChannelOrderEntity;
import cn.qiming.intellilearn.modules.payment.domain.entity.PaymentOrderEntity;
import cn.qiming.intellilearn.modules.payment.domain.vo.req.PaymentOrderQueryReq;
import cn.qiming.intellilearn.modules.payment.service.PaymentChannelOrderService;
import cn.qiming.intellilearn.modules.payment.service.PaymentOrderService;
import lombok.RequiredArgsConstructor;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Validated
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/sales/payment-orders")
public class PaymentOrderController {

    private final PaymentOrderService paymentOrderService;

    private final PaymentChannelOrderService paymentChannelOrderService;

    /**
     * 支付订单分页查询。
     */
    @GetMapping
    public ApiResponse<PageResult<PaymentOrderEntity>> page(PaymentOrderQueryReq request) {
        return ApiResponse.success(paymentOrderService.page(request));
    }

    /**
     * 查询支付订单对应的最新渠道扩展信息。
     */
    @GetMapping("/{paymentOrderNo}/channel-order")
    public ApiResponse<PaymentChannelOrderEntity> channelOrder(@PathVariable String paymentOrderNo) {
        return ApiResponse.success(paymentChannelOrderService.findLatestByPaymentOrderNo(paymentOrderNo));
    }
}
