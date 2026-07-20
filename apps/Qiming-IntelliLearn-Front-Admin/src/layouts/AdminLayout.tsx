import { Button, Layout, Menu, Space, Typography } from 'antd';
import { useEffect, useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import PersonalSettingsDrawer from '../components/PersonalSettingsDrawer';
import { menuItems } from '../constants/menu';
import { clearLoginSession, getLoginUser } from '../utils/auth';
import { filterMenuItems, getFirstAccessibleMenuPath } from '../utils/permission';

const { Header, Sider, Content } = Layout;

export default function AdminLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const selectedKey = location.pathname;
  const openKeys = ['/system'];
  const loginUser = getLoginUser();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const filteredMenuItems = filterMenuItems(menuItems);
  const firstAccessiblePath = getFirstAccessibleMenuPath(menuItems);

  useEffect(() => {
    const currentPathVisible = isMenuPathVisible(filteredMenuItems, location.pathname);
    if (!currentPathVisible && firstAccessiblePath !== '/' && firstAccessiblePath !== location.pathname) {
      navigate(firstAccessiblePath, { replace: true });
    }
  }, [filteredMenuItems, firstAccessiblePath, location.pathname, navigate]);

  const onLogout = () => {
    clearLoginSession();
    navigate('/login', { replace: true });
  };

  return (
    <Layout className="app-shell">
      <Sider width={240} className="app-sider">
        <div className="brand-block">
          <Typography.Title level={4} className="brand-title">
            启明智学管理系统
          </Typography.Title>
          <Typography.Text className="brand-subtitle">
            Qiming IntelliLearn Admin
          </Typography.Text>
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[selectedKey]}
          defaultOpenKeys={openKeys}
          items={filteredMenuItems as any}
          onClick={({ key }) => navigate(key)}
        />
      </Sider>
      <Layout>
        <Header className="app-header">
          <div className="header-bar">
            <div>
              <Typography.Title level={3} className="page-title">
                启明智学管理系统
              </Typography.Title>
              <Typography.Text type="secondary">
                系统配置、账号权限与基础资料统一管理
              </Typography.Text>
            </div>
            <Space size={16}>
              <div className="header-user">
                <Typography.Text strong>{loginUser?.nickname || loginUser?.username || '管理员'}</Typography.Text>
                <Typography.Text type="secondary">{loginUser?.username || 'admin'}</Typography.Text>
              </div>
              <Button onClick={() => setSettingsOpen(true)}>个人设置</Button>
              <Button onClick={onLogout}>退出登录</Button>
            </Space>
          </div>
        </Header>
        <Content className="app-content">
          <Outlet />
        </Content>
      </Layout>
      <PersonalSettingsDrawer open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </Layout>
  );
}

function isMenuPathVisible(items: typeof menuItems, targetPath: string): boolean {
  return items.some((item) => {
    if (item.key === targetPath) {
      return true;
    }
    if (item.children?.length) {
      return isMenuPathVisible(item.children, targetPath);
    }
    return false;
  });
}
