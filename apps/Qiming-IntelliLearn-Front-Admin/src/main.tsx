import React from 'react';
import ReactDOM from 'react-dom/client';
import { App, ConfigProvider } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import AppRoot from './App';
import './styles/global.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ConfigProvider
      locale={zhCN}
      theme={{
        token: {
          colorPrimary: '#0f6cbd',
          borderRadius: 12
        }
      }}
    >
      <App>
        <AppRoot />
      </App>
    </ConfigProvider>
  </React.StrictMode>
);
