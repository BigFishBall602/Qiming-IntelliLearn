package cn.qiming.intellilearn.modules.payment.domain.entity;

import lombok.Data;

import java.math.BigDecimal;
import java.util.Date;

@Data
public class PaymentOrderEntity {

    private Long id;

    private String paymentOrderNo;

    private String orderNo;

    private String studentCode;

    private String studentName;

    private String phone;

    private String productName;

    private BigDecimal paymentAmount;

    private String paymentChannel;

    private String paymentStatus;

    private String uniqueOrderNo;

    private String lastErrorMsg;

    private Date createdAt;

    private Date updatedAt;
}
