# Qiming-IntelliLearn-Admin

基于 `Spring Boot 3 + MyBatis + MySQL + PageHelper + Swagger` 搭建的后台管理系统基础工程。

当前已完成：

- JWT 登录认证
- 用户管理
- 角色管理
- 权限管理
- 用户角色关联
- 角色权限关联

## 启动前准备

1. 准备 MySQL 与 Redis
2. 在模块根目录创建本地 `.env`，填写 YAML 中引用的敏感环境变量
3. 直接启动应用，Flyway 会在启动时自动处理数据库初始化

Flyway 当前策略：

- 空库：自动执行 `src/main/resources/db/migration/` 下的初始化与增量脚本
- 已有历史表但未接入 Flyway 的库：开发环境会 baseline 到 `1012`，避免重复执行旧 SQL
- 后续新表/新字段/新权限：统一新增 `V1013__...sql` 之后的 Flyway 迁移

原有历史 SQL 仍保留在：

- `src/main/resources/sql/`

它们现在主要作为迁移来源和人工排查参考，不再是默认启动步骤。

开发环境数据库配置由以下环境变量提供：

- `SPRING_DATASOURCE_URL`
- `SPRING_DATASOURCE_USERNAME`
- `SPRING_DATASOURCE_PASSWORD`
- `SPRING_DATA_REDIS_HOST`
- `SPRING_DATA_REDIS_PASSWORD`

`.env` 仅用于本地开发且已被 Git 忽略。可运行 `bash ../../scripts/check-env.sh` 检查必填项是否完整。

## 默认管理员

- 用户名：`admin`
- 密码：`password`

## 登录认证

登录接口：

- `POST /api/auth/login`

请求示例：

```json
{
  "username": "admin",
  "password": "password"
}
```

登录成功后，后续受保护接口请在请求头中携带：

```text
Authorization: Bearer <token>
```

当前后端已启用两层校验：

- JWT 登录校验
- 接口权限校验

接口权限校验会根据当前用户角色下的 `API` 权限，仅按 `api_path` 进行匹配。

## 接口文档

启动后访问：

- Swagger UI: `http://localhost:8080/qiming-intellilearn-admin/swagger-ui/index.html`

## 核心接口

### 用户管理

- `GET /api/system/users`
- `GET /api/system/users/{id}`
- `POST /api/system/users`
- `PUT /api/system/users/{id}`
- `DELETE /api/system/users/{id}`
- `PUT /api/system/users/{id}/roles`

### 角色管理

- `GET /api/system/roles`
- `GET /api/system/roles/{id}`
- `POST /api/system/roles`
- `PUT /api/system/roles/{id}`
- `DELETE /api/system/roles/{id}`
- `PUT /api/system/roles/{id}/permissions`

### 权限管理

- `GET /api/system/permissions`
- `GET /api/system/permissions/{id}`
- `POST /api/system/permissions`
- `PUT /api/system/permissions/{id}`
- `DELETE /api/system/permissions/{id}`
