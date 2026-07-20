import { useEffect, useMemo, useRef, useState } from 'react';
import { App, Button, Card, Result, Spin, Typography } from 'antd';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { getPublicPaymentReturnStatus } from '../../api/auth';
import type { StudentLoginRes, StudentPaymentReturnStatus } from '../../types/student';
import { clearStudentLoginSession, getStudentDefaultRoute, setStudentLoginSession } from '../../utils/auth';

const POLL_INTERVAL_MS = 5000;
const MAX_POLL_ATTEMPTS = 12;

export default function PaymentReturnPage() {
  const { message } = App.useApp();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState<StudentPaymentReturnStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [pollLimitReached, setPollLimitReached] = useState(false);
  const timerRef = useRef<number>();
  const handledRef = useRef(false);
  const pollCountRef = useRef(0);

  const orderId = useMemo(() => Number(searchParams.get('orderId')), [searchParams]);
  const paymentOrderNo = useMemo(() => searchParams.get('paymentOrderNo')?.trim() || '', [searchParams]);

  const handleBackToLogin = () => {
    clearStudentLoginSession();
    navigate('/login', { replace: true });
  };

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!orderId || !paymentOrderNo) {
      setLoading(false);
      return;
    }

    pollCountRef.current = 0;
    setPollLimitReached(false);

    const pollStatus = async () => {
      if (handledRef.current) {
        return;
      }
      try {
        const res = await getPublicPaymentReturnStatus(orderId, paymentOrderNo);
        pollCountRef.current += 1;
        setStatus(res);

        if (res.action === 'PAYING') {
          if (pollCountRef.current >= MAX_POLL_ATTEMPTS) {
            setPollLimitReached(true);
            setLoading(false);
            return;
          }
          if (timerRef.current) {
            window.clearTimeout(timerRef.current);
          }
          timerRef.current = window.setTimeout(pollStatus, POLL_INTERVAL_MS);
          return;
        }

        if ((res.action === 'PROFILE_REQUIRED' || res.action === 'LOGIN_SUCCESS') && res.token && res.signSecret) {
          const loginSession: StudentLoginRes = {
            action: res.action === 'LOGIN_SUCCESS' ? 'LOGIN_SUCCESS' : 'PROFILE_REQUIRED',
            studentId: res.studentId,
            studentCode: res.studentCode,
            studentName: res.studentName,
            token: res.token,
            expiresIn: res.expiresIn ?? 0,
            signSecret: res.signSecret,
            signSecretExpiresIn: res.signSecretExpiresIn ?? 0,
            scope: res.scope ?? 'FULL',
            permissions: res.permissions ?? [],
            enrollmentDraft: res.enrollmentDraft
          };
          setStudentLoginSession(loginSession);
        }

        if (res.action === 'PROFILE_REQUIRED' && res.enrollmentDraft) {
          handledRef.current = true;
          message.success(res.message || '支付成功，请继续补全入学资料');
          navigate(`/enrollment?orderId=${res.orderId}`, {
            replace: true,
            state: { draft: res.enrollmentDraft }
          });
          return;
        }

        if (res.action === 'LOGIN_SUCCESS') {
          handledRef.current = true;
          message.success(res.message || '支付成功，正在进入学习平台');
          navigate(getStudentDefaultRoute(), {
            replace: true,
            state: {
              studentId: res.studentId,
              studentCode: res.studentCode,
              studentName: res.studentName
            }
          });
        }
      } catch {
        navigate('/login', { replace: true });
      } finally {
        setLoading(false);
      }
    };

    pollStatus();

    return () => {
      handledRef.current = false;
      if (timerRef.current) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, [message, navigate, orderId, paymentOrderNo]);

  const renderContent = () => {
    if (!orderId || !paymentOrderNo) {
      return (
        <Result
          status="warning"
          title="未找到订单信息"
          subTitle="请返回登录页重新进入支付流程。"
          extra={<Button onClick={handleBackToLogin}>返回登录</Button>}
        />
      );
    }

    if (loading || status?.action === 'PAYING') {
      return (
        <div className="student-payment-return-loading">
          <Spin size="large" />
          <Typography.Title level={3} className="student-payment-title">
            正在确认支付结果
          </Typography.Title>
          <Typography.Paragraph className="student-payment-desc">
            {status?.message || '支付结果同步中，请稍候，不要重复关闭页面。'}
          </Typography.Paragraph>
          <Typography.Text type="secondary">
            订单号：{status?.orderNo || '-'} {status?.paymentOrderNo || paymentOrderNo ? ` | 支付单号：${status?.paymentOrderNo || paymentOrderNo}` : ''}
          </Typography.Text>
        </div>
      );
    }

    if (pollLimitReached) {
      return (
        <Result
          status="info"
          title="暂未确认支付成功"
          subTitle="支付结果确认超时，你可以返回支付页继续查看，或稍后重新进入。"
          extra={
            <>
              <Button onClick={handleBackToLogin}>返回登录</Button>
              <Button
                type="primary"
                className="student-login-button"
                onClick={() => navigate(`/payment?orderId=${orderId}`)}
              >
                返回支付页
              </Button>
            </>
          }
        />
      );
    }

    if (status?.action === 'PAY_REQUIRED' && status.paymentPreview) {
      return (
        <Result
          status="info"
          title="暂未确认支付成功"
          subTitle={status.message || '你可以返回支付页继续完成支付。'}
          extra={
            <>
              <Button onClick={handleBackToLogin}>返回登录</Button>
              <Button
                type="primary"
                className="student-login-button"
                onClick={() =>
                  navigate(`/payment?orderId=${status.orderId}`, {
                    state: { preview: status.paymentPreview }
                  })
                }
              >
                返回支付页
              </Button>
            </>
          }
        />
      );
    }

    return (
      <Result
        status="success"
        title="支付结果已处理"
        subTitle={status?.message || '页面将自动跳转，你也可以返回登录页重新进入。'}
        extra={<Button onClick={handleBackToLogin}>返回登录</Button>}
      />
    );
  };

  return (
    <div className="student-payment-shell">
      <Card className="student-payment-card" bordered={false}>
        <Typography.Text className="student-login-eyebrow">支付结果确认</Typography.Text>
        {renderContent()}
      </Card>
    </div>
  );
}
