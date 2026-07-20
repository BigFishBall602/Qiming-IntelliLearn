# 四模块敏感配置环境变量化设计

## 目标

将 `apps` 下四个模块中现有的敏感配置和部署相关连接信息迁移到模块级 `.env`，避免真实凭据进入后续 GitHub 提交，同时保留必要的可提交示例文件。

## 范围

涉及以下模块：

- `Qiming-IntelliLearn-Admin`（Spring Boot）
- `Qiming-IntelliLearn-Py-Agent`（Python / Pydantic Settings）
- `Qiming-IntelliLearn-Front-Admin`（Vite）
- `Qiming-IntelliLearn-Front-Student`（Vite）

迁移的配置限于：

- 数据库、Redis 等外部服务的连接地址、用户名和密码；
- API Key、Access Key、Secret、Token Secret；
- 第三方应用或业务账户标识，例如飞书 App ID、易宝商户号、知识库资源 ID；
- 随部署环境变化的前端 API 地址、回调地址和签名路径。

端口、日志级别、超时时间、连接池大小、功能开关、模型名称、普通接口路径等非敏感默认配置继续保留在源码配置文件中。

## 文件策略

每个模块使用自己的 `.env`，避免依赖根目录启动脚本：

- 三个非 Java 模块保留本地 `.env`，并提交 `.env.example`；
- Java 模块新建本地 `.env`，不创建 `.env.example`；
- 所有真实 `.env` 和 `.env.production` 均加入模块 `.gitignore`；
- `!.env.example` 与 `!.env.production.example` 显式允许提交；
- 已经被 Git 跟踪的真实环境文件从索引移除，但本地文件保留。

示例文件只使用明显的占位值或安全的本地默认值，不包含真实凭据。

## Java 配置加载

`application.yaml` 使用 Spring Config Data 的可选文件导入，把模块根目录 `.env` 按 properties 格式读取。直接执行 `mvn spring-boot:run` 和通过项目启动脚本运行时都能加载同一份配置；文件不存在时仍允许通过系统环境变量启动。

`application-dev.yaml` 中现有 MySQL、Redis 明文连接信息改为无敏感默认值的 `${ENV_NAME}` 占位。已有的第三方凭据占位继续使用，并在 Java `.env` 中集中补齐。生产配置中已经环境变量化的敏感项保持一致，普通运行参数不做无意义迁移。

## Python 与前端

Python 继续使用 `pydantic-settings` 原生读取 `.env`。本地 `.env` 保留现有真实配置，`.env.example` 覆盖 Settings 使用到的外部服务变量，并使用占位值。

Vite 原生读取模块 `.env`。前端的 `VITE_*` 会进入浏览器产物，因此只允许保存公开的 API 地址、飞书 App ID、回调地址等客户端配置，禁止放置 App Secret、API Key 或数据库凭据。补齐学生端 `.env.example`，并校准管理端示例与当前开发配置。

## Git 与历史泄露

本次只停止真实环境文件进入后续提交，不改写现有 Git 历史。已经出现在提交或工作树中的 API Key、数据库密码、Redis 密码等一律视为已泄露，完成迁移后必须在对应平台轮换。

Flyway 迁移和初始化 SQL 中的默认管理员密码、学生默认密码及固定 JWT Secret 不在本次修改范围内。直接修改已执行迁移会造成 Flyway checksum 不一致；这些值作为独立高风险项报告，后续应通过新的迁移或初始化机制治理。

## 验证

完成后执行以下检查：

- `git check-ignore` 确认四个模块真实 `.env` 被忽略；
- `git ls-files` 确认真实 `.env` 不再被跟踪，示例文件仍可提交；
- 定向敏感值扫描确认 YAML 和示例文件不再含已知真实凭据；
- 解析并验证 Java YAML 占位与 `.env` 变量集合；
- 运行两个 Vite 模块构建；
- 运行 Python 配置相关测试或完整测试集；
- 运行 Java Maven 测试，确认 Spring 配置可加载。

## 非目标

- 不引入 Vault、云密钥管理或容器编排 Secret；
- 不把全部配置机械地转换为环境变量；
- 不改写 Git 历史；
- 不修改已执行的 Flyway 历史迁移。
