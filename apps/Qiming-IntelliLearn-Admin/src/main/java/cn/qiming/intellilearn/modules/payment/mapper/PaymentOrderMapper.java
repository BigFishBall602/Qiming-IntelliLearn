package cn.qiming.intellilearn.modules.payment.mapper;

import cn.qiming.intellilearn.modules.payment.domain.entity.PaymentOrderEntity;
import org.apache.ibatis.annotations.Param;

import java.util.List;

public interface PaymentOrderMapper {

    int insert(PaymentOrderEntity entity);

    PaymentOrderEntity selectByPaymentOrderNo(@Param("paymentOrderNo") String paymentOrderNo);

    PaymentOrderEntity selectLatestByOrderNo(@Param("orderNo") String orderNo);

    PaymentOrderEntity selectByUniqueOrderNo(@Param("uniqueOrderNo") String uniqueOrderNo);

    List<PaymentOrderEntity> selectPage(@Param("keyword") String keyword,
                                        @Param("paymentStatus") String paymentStatus,
                                        @Param("paymentChannel") String paymentChannel);

    int updateProcessingStatus(@Param("id") Long id,
                               @Param("fromStatus") String fromStatus,
                               @Param("toStatus") String toStatus);

    int updateUnifiedOrderResult(PaymentOrderEntity entity);

    int updateFailure(@Param("id") Long id,
                      @Param("paymentStatus") String paymentStatus,
                      @Param("lastErrorMsg") String lastErrorMsg);

    int updateCallbackResult(PaymentOrderEntity entity);

    int updateSuccess(@Param("id") Long id,
                      @Param("paymentStatus") String paymentStatus,
                      @Param("uniqueOrderNo") String uniqueOrderNo,
                      @Param("lastErrorMsg") String lastErrorMsg);

    int updateStatusByIdAndCurrentStatus(@Param("id") Long id,
                                         @Param("fromStatus") String fromStatus,
                                         @Param("toStatus") String toStatus,
                                         @Param("lastErrorMsg") String lastErrorMsg);
}
