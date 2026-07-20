# Qiming-IntelliLearn-Front-Admin

基于 `React + TypeScript + Vite + Ant Design` 的后台前端项目。

当前已完成：

- 后台基础布局
- React Router 路由
- Axios 请求封装
- 用户管理页面
- 角色管理页面
- 权限管理页面
- 用户分配角色
- 角色分配权限

## 启动方式

1. 安装依赖

```bash
npm install
```

2. 配置环境变量

复制可提交的示例文件，再按本地环境填写：

```bash
cp .env.example .env
```

生产环境建议复制 `.env.production.example` 为 `.env.production`，至少补齐：

```bash
VITE_API_BASE_URL=https://api.example.com
VITE_API_SIGN_PATH_PREFIX=/qiming-intellilearn-admin
VITE_FEISHU_APP_ID=cli_xxxxxxxxxxxxxxxxx
VITE_FEISHU_REDIRECT_URI=https://admin.example.com/feishu/callback
```

说明：

- 如果前后端通过同域名反向代理，`VITE_API_BASE_URL` 可以留空，前端会直接请求当前域名下的 `/api/*`
- 如果后端生产环境配置了 `server.servlet.context-path`，需要同步设置 `VITE_API_SIGN_PATH_PREFIX`
- 飞书登录上线时必须确保 `VITE_FEISHU_REDIRECT_URI` 与飞书开放平台配置完全一致
- 未配置 `VITE_FEISHU_APP_ID` 时，登录页中的“飞书登录”按钮会自动禁用

3. 启动开发环境

```bash
npm run dev
```

4. 打包

```bash
npm run build
```

5. 上线前检查

- 确认 `npm run build` 成功
- 确认生产环境接口地址不是 `127.0.0.1` / `localhost`
- 确认飞书回调地址已配置到正式域名
- 如果使用 Nginx/网关代理，确认前端静态资源和 `/api/` 转发规则都已配置

## 对接后端接口

默认对接以下接口：

- `GET /api/system/users`
- `GET /api/system/users/{id}`
- `POST /api/system/users`
- `PUT /api/system/users/{id}`
- `DELETE /api/system/users/{id}`
- `PUT /api/system/users/{id}/roles`
- `GET /api/system/roles`
- `GET /api/system/roles/{id}`
- `POST /api/system/roles`
- `PUT /api/system/roles/{id}`
- `DELETE /api/system/roles/{id}`
- `PUT /api/system/roles/{id}/permissions`
- `GET /api/system/permissions`
- `GET /api/system/permissions/{id}`
- `POST /api/system/permissions`
- `PUT /api/system/permissions/{id}`
- `DELETE /api/system/permissions/{id}`

## 目录结构

- `src/api`: 接口请求
- `src/layouts`: 后台布局
- `src/pages`: 业务页面
- `src/router`: 路由配置
- `src/types`: 类型声明
- `src/components`: 通用组件
