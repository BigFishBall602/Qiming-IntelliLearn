package cn.qiming.intellilearn.modules.studentportal.biz;

import cn.qiming.intellilearn.modules.studentportal.domain.vo.req.StudentEnrollmentSubmitReq;
import cn.qiming.intellilearn.modules.studentportal.domain.vo.req.StudentPaymentUnifiedOrderReq;
import cn.qiming.intellilearn.modules.studentportal.domain.vo.res.StudentEnrollmentDraftRes;
import cn.qiming.intellilearn.modules.studentportal.domain.vo.res.StudentPaymentCashierRes;
import cn.qiming.intellilearn.modules.studentportal.domain.vo.res.StudentPaymentPreviewRes;
import cn.qiming.intellilearn.modules.studentportal.domain.vo.res.StudentPaymentReturnStatusRes;
import cn.qiming.intellilearn.modules.studentportal.domain.vo.res.StudentPortalLoginRes;

public interface StudentPortalOrderBiz {

    StudentPaymentPreviewRes paymentPreview(Long orderId);

    StudentPaymentCashierRes createCashierOrder(Long orderId, StudentPaymentUnifiedOrderReq request);

    StudentPaymentReturnStatusRes paymentReturnStatus(Long orderId);

    StudentPaymentReturnStatusRes publicPaymentReturnStatus(Long orderId, String paymentOrderNo);

    StudentEnrollmentDraftRes enrollmentDraft(Long orderId);

    StudentPortalLoginRes submitEnrollment(Long orderId, StudentEnrollmentSubmitReq request);
}
