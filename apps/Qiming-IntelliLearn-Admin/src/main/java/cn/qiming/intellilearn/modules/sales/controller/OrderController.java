package cn.qiming.intellilearn.modules.sales.controller;

import cn.qiming.intellilearn.common.api.ApiResponse;
import cn.qiming.intellilearn.common.api.PageResult;
import cn.qiming.intellilearn.modules.sales.domain.entity.OrderEntity;
import cn.qiming.intellilearn.modules.sales.domain.vo.req.OrderCreateReq;
import cn.qiming.intellilearn.modules.sales.domain.vo.req.OrderQueryReq;
import cn.qiming.intellilearn.modules.sales.domain.vo.req.OrderUpdateReq;
import cn.qiming.intellilearn.modules.sales.service.OrderService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

@Validated
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/sales/orders")
public class OrderController {

    private final OrderService orderService;

    /**
     * 订单分页查询。
     */
    @GetMapping
    public ApiResponse<PageResult<OrderEntity>> page(OrderQueryReq request) {
        return ApiResponse.success(orderService.page(request));
    }

    /**
     * 查询订单详情，供编辑弹窗回填使用。
     */
    @GetMapping("/{id}")
    public ApiResponse<OrderEntity> detail(@PathVariable Long id) {
        return ApiResponse.success(orderService.detail(id));
    }

    /**
     * 创建订单。
     * 在支付接入前，订单默认按未支付处理，并由后端自动计算产品金额、应收金额和初始状态。
     */
    @PostMapping
    public ApiResponse<Long> create(@RequestBody @Valid OrderCreateReq request) {
        return ApiResponse.success("创建成功", orderService.create(request));
    }

    /**
     * 更新订单基础信息。
     * 订单金额仍以后端计算为准，避免前端传值造成金额不一致。
     */
    @PutMapping("/{id}")
    public ApiResponse<Void> update(@PathVariable Long id, @RequestBody @Valid OrderUpdateReq request) {
        orderService.update(id, request);
        return ApiResponse.success("更新成功", null);
    }

    /**
     * 删除订单。
     */
    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@PathVariable Long id) {
        orderService.delete(id);
        return ApiResponse.success("删除成功", null);
    }
}
