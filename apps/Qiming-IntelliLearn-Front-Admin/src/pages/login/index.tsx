import { useState } from 'react';
import { Button, Card, Divider, Form, Input, Typography, message } from 'antd';
import { LinkOutlined } from '@ant-design/icons';
import { useLocation, useNavigate } from 'react-router-dom';
import { login } from '../../api/auth';
import { menuItems } from '../../constants/menu';
import { setLoginSession } from '../../utils/auth';
import { buildFeishuAuthorizeUrl, canLaunchFeishuAuth, saveFeishuBindReturnTo } from '../../utils/feishu';
import { getFirstAccessibleMenuPath } from '../../utils/permission';
import type { LoginReq } from '../../types/auth';

export default function LoginPage() {
  const [form] = Form.useForm<LoginReq>();
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const redirectTo = (location.state as { from?: string } | null)?.from ?? getFirstAccessibleMenuPath(menuItems);
  const feishuLoginEnabled = canLaunchFeishuAuth();

  const onFinish = async () => {
    const values = await form.validateFields();
    setLoading(true);
    try {
      const result = await login(values);
      setLoginSession(result);
      message.success('登录成功');
      navigate(redirectTo, { replace: true });
    } finally {
      setLoading(false);
    }
  };

  const onFeishuLogin = () => {
    const url = buildFeishuAuthorizeUrl('login');
    if (!url) {
      message.warning('飞书授权地址生成失败，请检查配置');
      return;
    }
    saveFeishuBindReturnTo(redirectTo);
    window.location.href = url;
  };

  return (
    <div className="login-page">
      <div className="login-ambient" />
      <Card className="login-card" bordered={false}>
        <Typography.Title level={2} className="login-title">
          启明智学管理系统
        </Typography.Title>
        <Typography.Paragraph className="login-subtitle">
          使用管理员账号登录，进入系统配置与权限管理后台。
        </Typography.Paragraph>
        <Form form={form} layout="vertical" onFinish={onFinish}>
          <Form.Item
            name="username"
            label="用户名"
            rules={[{ required: true, message: '请输入用户名' }]}
          >
            <Input size="large" placeholder="请输入用户名" autoComplete="username" />
          </Form.Item>
          <Form.Item
            name="password"
            label="密码"
            rules={[{ required: true, message: '请输入密码' }]}
          >
            <Input.Password size="large" placeholder="请输入密码" autoComplete="current-password" />
          </Form.Item>
          <Button type="primary" size="large" block loading={loading} htmlType="submit">
            登录系统
          </Button>
        </Form>
        <Divider plain style={{ margin: '24px 0 18px' }}>或</Divider>
        <Button
          size="large"
          block
          icon={<LinkOutlined />}
          onClick={onFeishuLogin}
          disabled={!feishuLoginEnabled}
        >
          飞书登录
        </Button>
      </Card>
    </div>
  );
}
