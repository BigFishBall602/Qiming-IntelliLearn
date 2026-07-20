import React from 'react';
import ReactDOM from 'react-dom/client';
import { App, ConfigProvider } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import AppRoot from './App';
import './styles/global.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <ConfigProvider
    locale={zhCN}
    theme={{
      token: {
        colorPrimary: '#d66b3d',
        colorSuccess: '#28796a',
        colorInfo: '#3a6ea5',
        borderRadius: 20,
        fontFamily: '"Avenir Next", "PingFang SC", "Hiragino Sans GB", sans-serif'
      }
    }}
  >
    <App>
      <AppRoot />
    </App>
  </ConfigProvider>
);
