import { useEffect, useState } from 'react';
import { App, Button, Card, Descriptions, Skeleton, Typography } from 'antd';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { createCashierUnifiedOrder, getPaymentPreview } from '../../api/auth';
import type { StudentPaymentPreview } from '../../types/student';
import { clearStudentLoginSession } from '../../utils/auth';

interface PaymentLocationState {
  preview?: StudentPaymentPreview;
}

export default function PaymentPage() {
  const { message } = App.useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const [preview, setPreview] = useState<StudentPaymentPreview | null>(
    (location.state as PaymentLocationState | null)?.preview ?? null
  );
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const handleBackToLogin = () => {
    clearStudentLoginSession();
    navigate('/login');
  };

  useEffect(() => {
    const orderId = Number(searchParams.get('orderId'));
    if (!orderId) {
      setLoading(false);
      return;
    }
    if (preview) {
      setLoading(false);
      return;
    }
    setLoading(true);
    getPaymentPreview(orderId)
      .then((res) => setPreview(res))
      .catch(() => {
        if (!preview) {
          clearStudentLoginSession();
          navigate('/login', { replace: true });
        }
      })
      .finally(() => setLoading(false));
  }, [navigate, preview, searchParams]);

  const handlePay = async () => {
    if (!preview?.paymentOrderNo) {
      message.error('支付订单号生成失败，请刷新页面重试');
      return;
    }
    setSubmitting(true);
    try {
      const res = await createCashierUnifiedOrder(preview.orderId, preview.paymentOrderNo);
      if (res.cashierUrl) {
        window.location.href = res.cashierUrl;
        return;
      }
      message.error('未获取到收银台地址，请稍后重试');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="student-payment-shell">
      <Card className="student-payment-card" bordered={false}>
        <Typography.Text className="student-login-eyebrow">待支付订单</Typography.Text>
        <Typography.Title level={2} className="student-payment-title">
          请先完成订单支付
        </Typography.Title>
        <Typography.Paragraph className="student-payment-desc">
          系统检测到你的学员账号尚未开通，但存在待支付订单。完成支付后即可继续进入学习平台。
        </Typography.Paragraph>

        {loading ? (
          <Skeleton active paragraph={{ rows: 6 }} />
        ) : preview ? (
          <>
            <Descriptions column={1} bordered className="student-payment-info">
              <Descriptions.Item label="订单编号">{preview.orderNo}</Descriptions.Item>
              <Descriptions.Item label="学号">{preview.studentCode}</Descriptions.Item>
              <Descriptions.Item label="姓名">{preview.studentName}</Descriptions.Item>
              <Descriptions.Item label="产品">{preview.productName || '-'}</Descriptions.Item>
              <Descriptions.Item label="待支付金额">
                <span className="student-payment-amount">¥{Number(preview.receivableAmount ?? 0).toFixed(2)}</span>
              </Descriptions.Item>
            </Descriptions>

            <div className="student-payment-actions">
              <Button className="student-payment-secondary" onClick={handleBackToLogin}>
                返回登录
              </Button>
              <Button
                type="primary"
                className="student-login-button"
                loading={submitting}
                onClick={handlePay}
              >
                去支付
              </Button>
            </div>
          </>
        ) : (
          <Typography.Paragraph>未找到待支付订单，请返回登录页重新尝试。</Typography.Paragraph>
        )}
      </Card>
    </div>
  );
}
