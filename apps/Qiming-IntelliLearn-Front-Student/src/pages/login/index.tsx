import { useState } from 'react';
import { App, Button, Checkbox, Form, Input, Typography } from 'antd';
import { IdcardOutlined, LockOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { loginStudent } from '../../api/auth';
import { getStudentDefaultRoute, setStudentLoginSession } from '../../utils/auth';

interface LoginFormValues {
  studentCode: string;
  password: string;
  remember?: boolean;
}

const highlights = [
  { title: '课表与上课提醒', description: '登录后第一时间查看当日课程、校区和老师安排。' },
  { title: '学习进度清晰可见', description: '课程安排、学习节点和日常提醒集中呈现。' },
  { title: '学习服务入口', description: '把常用学习功能放在一个统一入口，少找一步就更轻松。' }
];

export default function LoginPage() {
  const { message } = App.useApp();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const onFinish = async (values: LoginFormValues) => {
    setLoading(true);
    try {
      const result = await loginStudent({
        studentCode: values.studentCode.trim(),
        password: values.password
      });
      setStudentLoginSession(result);
      const defaultRoute = getStudentDefaultRoute();
      if (result.action === 'PAY_REQUIRED' && result.paymentPreview) {
        navigate(`/payment?orderId=${result.paymentPreview.orderId}`, {
          state: { preview: result.paymentPreview }
        });
        return;
      }
      if (result.action === 'PROFILE_REQUIRED' && result.enrollmentDraft) {
        navigate(`/enrollment?orderId=${result.enrollmentDraft.orderId}`, {
          state: { draft: result.enrollmentDraft }
        });
        return;
      }
      message.success(`欢迎回来，${result.studentName ?? values.studentCode}`);
      navigate(defaultRoute, {
        state: {
          studentId: result.studentId,
          studentCode: result.studentCode ?? values.studentCode,
          studentName: result.studentName
        }
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="student-login-shell">
      <div className="student-login-backdrop" />
      <div className="student-login-orb student-login-orb-left" />
      <div className="student-login-orb student-login-orb-right" />

      <section className="student-login-layout">
        <div className="student-hero">
          <div className="student-brand-chip">启明智学学员端</div>
          <Typography.Title level={1} className="student-hero-title">
            课程安排与学习进度
            <br />
            登录后一目了然
          </Typography.Title>
          <Typography.Paragraph className="student-hero-subtitle">
            学员端首屏先做到轻盈、清楚、可信赖。登录之后，你可以更快进入课程安排、学习进度与日常服务。
          </Typography.Paragraph>

          <div className="student-hero-stats">
            <div className="student-stat-card">
              <span className="student-stat-value">24h</span>
              <span className="student-stat-label">课程信息随时查看</span>
            </div>
            <div className="student-stat-card">
              <span className="student-stat-value">1站式</span>
              <span className="student-stat-label">学习与服务统一入口</span>
            </div>
          </div>

          <div className="student-highlight-list">
            {highlights.map((item) => (
              <div key={item.title} className="student-highlight-item">
                <div className="student-highlight-dot" />
                <div>
                  <div className="student-highlight-title">{item.title}</div>
                  <div className="student-highlight-desc">{item.description}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="student-login-panel">
          <div className="student-login-card">
            <div className="student-login-card-head">
              <Typography.Text className="student-login-eyebrow">欢迎登录</Typography.Text>
              <Typography.Title level={2} className="student-login-title">
                学员中心
              </Typography.Title>
              <Typography.Paragraph className="student-login-desc">
                使用学号登录。若账号尚未开通，系统会根据订单状态自动引导到支付页面。
              </Typography.Paragraph>
            </div>

            <Form<LoginFormValues>
              layout="vertical"
              initialValues={{ remember: true }}
              onFinish={onFinish}
              size="large"
            >
              <Form.Item
                label="学号"
                name="studentCode"
                rules={[{ required: true, message: '请输入学号' }]}
              >
                <Input prefix={<IdcardOutlined />} placeholder="请输入学号" />
              </Form.Item>

              <Form.Item
                label="登录密码"
                name="password"
                rules={[
                  { required: true, message: '请输入登录密码' },
                  { min: 6, message: '密码至少 6 位' }
                ]}
              >
                <Input.Password prefix={<LockOutlined />} placeholder="首次登录默认密码为 123456" />
              </Form.Item>

              <div className="student-login-tools">
                <Form.Item name="remember" valuePropName="checked" noStyle>
                  <Checkbox>7天内记住我</Checkbox>
                </Form.Item>
                <button type="button" className="student-link-button">
                  首次登录说明
                </button>
              </div>

              <Button type="primary" htmlType="submit" block loading={loading} className="student-login-button">
                登录学员中心
              </Button>
            </Form>

            <div className="student-login-footer">
              <div className="student-footer-tip">
                <span>未创建学员账号但存在未支付订单时，系统会自动进入支付页。</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
