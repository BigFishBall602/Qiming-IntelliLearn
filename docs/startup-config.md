# Qiming-IntelliLearn 启动配置梳理

本文档只梳理当前项目启动涉及的配置项与来源，方便本地联调和部署排查。

原则：

- 各模块通过本地 `.env` 或系统环境变量读取敏感配置
- 优先记录配置项名称、用途、当前来源文件
- 对敏感密钥不重复抄写具体值，避免继续扩散

## 一、项目间依赖关系

启动链路大致如下：

- `Qiming-IntelliLearn-Front-Admin` 调用 `Qiming-IntelliLearn-Admin`
- `Qiming-IntelliLearn-Front-Student` 调用 `Qiming-IntelliLearn-Admin`
- `Qiming-IntelliLearn-Admin` 调用 `Qiming-IntelliLearn-Py-Agent`
- `Qiming-IntelliLearn-Admin` 依赖 MySQL、Redis
- `Qiming-IntelliLearn-Py-Agent` 依赖外部模型服务、知识库服务、Milvus

## 二、基础依赖

### 1. MySQL

来源文件：

- `apps/Qiming-IntelliLearn-Admin/.env`
- `apps/Qiming-IntelliLearn-Admin/src/main/resources/application-dev.yaml`
- `apps/Qiming-IntelliLearn-Admin/src/main/resources/application-prod.yaml`
- `apps/Qiming-IntelliLearn-Admin/src/main/resources/db/migration/`

开发环境敏感配置由以下变量提供：

- `SPRING_DATASOURCE_URL`
- `SPRING_DATASOURCE_USERNAME`
- `SPRING_DATASOURCE_PASSWORD`

补充说明：

- 开发环境 JDBC URL 已启用 `createDatabaseIfNotExist=true`
- 后端接入了 Flyway，空库启动时会自动建表和初始化数据
- 当前接管基线版本是 `1012`
- 后续数据库变更应追加到 `apps/Qiming-IntelliLearn-Admin/src/main/resources/db/migration/`，版本从 `V1013__...sql` 往后增加

生产环境变量：

- `SPRING_DATASOURCE_URL`
- `SPRING_DATASOURCE_USERNAME`
- `SPRING_DATASOURCE_PASSWORD`

### 2. Redis

来源文件：

- `apps/Qiming-IntelliLearn-Admin/.env`
- `apps/Qiming-IntelliLearn-Admin/src/main/resources/application-dev.yaml`
- `apps/Qiming-IntelliLearn-Admin/src/main/resources/application-prod.yaml`

开发环境连接凭据由 `SPRING_DATA_REDIS_HOST` 和 `SPRING_DATA_REDIS_PASSWORD` 提供；端口、Database 和超时等普通参数仍保留在 YAML。

生产环境变量：

- `SPRING_DATA_REDIS_HOST`
- `SPRING_DATA_REDIS_PORT`
- `SPRING_DATA_REDIS_PASSWORD`
- `SPRING_DATA_REDIS_DATABASE`
- `SPRING_DATA_REDIS_TIMEOUT`
- `SPRING_DATA_REDIS_LETTUCE_POOL_MAX_ACTIVE`
- `SPRING_DATA_REDIS_LETTUCE_POOL_MAX_IDLE`
- `SPRING_DATA_REDIS_LETTUCE_POOL_MIN_IDLE`
- `SPRING_DATA_REDIS_LETTUCE_POOL_MAX_WAIT`

### 3. Milvus

来源文件：

- `apps/Qiming-IntelliLearn-Py-Agent/.env`
- `apps/Qiming-IntelliLearn-Py-Agent/.env.example`
- `apps/Qiming-IntelliLearn-Py-Agent/app/config/settings.py`

配置项：

- `MILVUS_URI`
- `MILVUS_TOKEN`
- `MILVUS_DB_NAME`
- `MILVUS_COLLECTION`
- `MILVUS_CODE_COLLECTION`
- `MILVUS_DATA_ANALYSIS_COLLECTION`
- `MILVUS_DATA_ANALYSIS_METRIC_COLLECTION`
- `MILVUS_VECTOR_DIM`

当前 `.env` 已存在具体值，这里不重复展开。

## 三、Qiming-IntelliLearn-Admin 后端配置

来源文件：

- `apps/Qiming-IntelliLearn-Admin/src/main/resources/application.yaml`
- `apps/Qiming-IntelliLearn-Admin/src/main/resources/application-dev.yaml`
- `apps/Qiming-IntelliLearn-Admin/src/main/resources/application-prod.yaml`

### 1. 服务基础配置

- `server.port`
  - 当前值：`8080`
- `server.servlet.context-path`
  - 开发/生产当前值：`/qiming-intellilearn-admin`
- `spring.profiles.active`
  - 当前默认值：`dev`
- `spring.flyway.enabled`
  - 开发环境当前值：`true`
- `spring.flyway.baseline-on-migrate`
  - 开发环境当前值：`true`
- `spring.flyway.baseline-version`
  - 开发环境当前值：`1012`

### 2. Python Agent 对接配置

来源文件：

- `apps/Qiming-IntelliLearn-Admin/src/main/resources/application.yaml`

配置项：

- `QIMING_INTELLILEARN_PYTHON_AGENT_ENABLED`
- `QIMING_INTELLILEARN_PYTHON_AGENT_BASE_URL`
- `QIMING_INTELLILEARN_PYTHON_AGENT_DIAGNOSE_PATH`
- `QIMING_INTELLILEARN_PYTHON_AGENT_STUDENT_CHAT_STREAM_PATH`
- `QIMING_INTELLILEARN_PYTHON_AGENT_KNOWLEDGE_INGEST_TEXT_PATH`
- `QIMING_INTELLILEARN_PYTHON_AGENT_DATA_ANALYSIS_GENERATE_SQL_PATH`
- `QIMING_INTELLILEARN_PYTHON_AGENT_DATA_ANALYSIS_INTERPRET_RESULT_PATH`
- `QIMING_INTELLILEARN_PYTHON_AGENT_DATA_ANALYSIS_GENERATE_SQL_TIMEOUT_MS`
- `QIMING_INTELLILEARN_PYTHON_AGENT_DATA_ANALYSIS_INTERPRET_RESULT_TIMEOUT_MS`
- `QIMING_INTELLILEARN_PYTHON_AGENT_MEDIA_AGENT_TOPICS_PATH`
- `QIMING_INTELLILEARN_PYTHON_AGENT_MEDIA_AGENT_TOPICS_TIMEOUT_MS`
- `QIMING_INTELLILEARN_PYTHON_AGENT_MEDIA_AGENT_TEXT_DRAFT_PATH`
- `QIMING_INTELLILEARN_PYTHON_AGENT_MEDIA_AGENT_TEXT_DRAFT_TIMEOUT_MS`
- `QIMING_INTELLILEARN_PYTHON_AGENT_TIMEOUT_MS`

默认关键值：

- `QIMING_INTELLILEARN_PYTHON_AGENT_BASE_URL=http://127.0.0.1:9000`

### 3. Mock Interview 配置

来源文件：

- `apps/Qiming-IntelliLearn-Admin/src/main/resources/application.yaml`

配置项：

- `QIMING_INTELLILEARN_MOCK_INTERVIEW_REALTIME_TOKEN_SECRET`
- `QIMING_INTELLILEARN_MOCK_INTERVIEW_REALTIME_TOKEN_EXPIRE_SECONDS`
- `QIMING_INTELLILEARN_MOCK_INTERVIEW_PYTHON_REALTIME_WS_URL`

默认关键值：

- `QIMING_INTELLILEARN_MOCK_INTERVIEW_PYTHON_REALTIME_WS_URL=ws://127.0.0.1:9000/api/mock-interview/realtime`

### 4. 飞书配置

来源文件：

- `apps/Qiming-IntelliLearn-Admin/src/main/resources/application.yaml`
- `apps/Qiming-IntelliLearn-Admin/src/main/resources/application-dev.yaml`
- `apps/Qiming-IntelliLearn-Admin/src/main/resources/application-prod.yaml`

配置项：

- `QIMING_INTELLILEARN_FEISHU_APP_ID`
- `QIMING_INTELLILEARN_FEISHU_APP_SECRET`
- `QIMING_INTELLILEARN_FEISHU_REDIRECT_URI`

开发环境默认回调地址：

- `http://localhost:5173/feishu/callback`

### 5. 易宝配置

来源文件：

- `apps/Qiming-IntelliLearn-Admin/src/main/resources/application-dev.yaml`
- `apps/Qiming-IntelliLearn-Admin/src/main/resources/application-prod.yaml`

配置项：

- `QIMING_INTELLILEARN_YEEPAY_PARENT_MERCHANT_NO`
- `QIMING_INTELLILEARN_YEEPAY_MERCHANT_NO`
- `QIMING_INTELLILEARN_YEEPAY_FUND_PROCESS_TYPE`
- `QIMING_INTELLILEARN_YEEPAY_MEMO_PREFIX`

### 6. 火山引擎 TLS / TOS 配置

来源文件：

- `apps/Qiming-IntelliLearn-Admin/src/main/resources/application.yaml`
- `apps/Qiming-IntelliLearn-Admin/src/main/resources/application-dev.yaml`
- `apps/Qiming-IntelliLearn-Admin/src/main/resources/application-prod.yaml`

配置项：

- `QIMING_INTELLILEARN_VOLCENGINE_TLS_READ_TIMEOUT_MS`
- `QIMING_INTELLILEARN_VOLCENGINE_TLS_CONNECT_TIMEOUT_MS`
- `VOLCENGINE_ACCESS_KEY_ID`
- `VOLCENGINE_ACCESS_KEY_SECRET`
- `volcengine.tos.endpoint`
- `volcengine.tos.region`
- `volcengine.tos.bucketName`
- `TOS_ACCESS_KEY`
- `TOS_SECRET_KEY`

说明：

- `VOLCENGINE_ACCESS_KEY_ID` 和 `VOLCENGINE_ACCESS_KEY_SECRET` 是后端启动的重要外部凭证
- TOS 开发环境当前配置为北京地域，`bucketName=nexzir`
- `TOS_ACCESS_KEY` 和 `TOS_SECRET_KEY` 放在后端模块 `.env` 或系统环境变量中

### 7. 跨域配置

来源文件：

- `apps/Qiming-IntelliLearn-Admin/src/main/resources/application-dev.yaml`
- `apps/Qiming-IntelliLearn-Admin/src/main/resources/application-prod.yaml`

开发环境当前允许来源：

- `http://localhost:5173`
- `http://127.0.0.1:5173`
- `http://localhost:5174`
- `http://127.0.0.1:5174`

## 四、Qiming-IntelliLearn-Front-Admin 配置

来源文件：

- `apps/Qiming-IntelliLearn-Front-Admin/.env`
- `apps/Qiming-IntelliLearn-Front-Admin/.env.example`
- `apps/Qiming-IntelliLearn-Front-Admin/.env.production`
- `apps/Qiming-IntelliLearn-Front-Admin/.env.production.example`

配置项：

- `VITE_API_BASE_URL`
- `VITE_API_SIGN_PATH_PREFIX`
- `VITE_FEISHU_APP_ID`
- `VITE_FEISHU_REDIRECT_URI`
- `VITE_FEISHU_AUTH_URL`

当前开发环境 `.env` 关键值：

- `VITE_API_BASE_URL=http://127.0.0.1:8080/qiming-intellilearn-admin`
- `VITE_API_SIGN_PATH_PREFIX=/qiming-intellilearn-admin`
- `VITE_FEISHU_REDIRECT_URI=http://127.0.0.1:5173/feishu/callback`

说明：

- 后台前端默认端口是 `5173`
- 如果前后端通过同域名代理，`VITE_API_BASE_URL` 可以留空

## 五、Qiming-IntelliLearn-Front-Student 配置

来源文件：

- `apps/Qiming-IntelliLearn-Front-Student/.env`
- `apps/Qiming-IntelliLearn-Front-Student/.env.example`
- `apps/Qiming-IntelliLearn-Front-Student/.env.production`

配置项：

- `VITE_API_BASE_URL`
- `VITE_API_SIGN_PATH_PREFIX`

当前开发环境 `.env` 关键值：

- `VITE_API_BASE_URL=http://127.0.0.1:8080/qiming-intellilearn-admin`
- `VITE_API_SIGN_PATH_PREFIX=/qiming-intellilearn-admin`

说明：

- 学生端默认端口是 `5174`

## 六、Qiming-IntelliLearn-Py-Agent 配置

来源文件：

- `apps/Qiming-IntelliLearn-Py-Agent/.env`
- `apps/Qiming-IntelliLearn-Py-Agent/.env.example`
- `apps/Qiming-IntelliLearn-Py-Agent/app/config/settings.py`

### 1. 服务基础配置

- `APP_NAME`
  - 代码默认：`Qiming-IntelliLearn Python Agent`
- `APP_VERSION`
  - 代码默认：`0.1.0`
- `JAVA_BACKEND_BASE_URL`
  - 代码默认：`http://127.0.0.1:8080/qiming-intellilearn-admin`
- `MODEL_PROVIDER`
- `KNOWLEDGE_BASE_NAME`

### 2. 火山方舟大模型配置

- `ARK_API_KEY`
- `ARK_BASE_URL`
- `ARK_MODEL`

### 3. Embedding 配置

- `EMBEDDING_API_KEY`
- `EMBEDDING_BASE_URL`
- `EMBEDDING_PATH`
- `EMBEDDING_MODEL`
- `EMBEDDING_DIMENSIONS`

### 4. 千问大模型配置

- `QWEN_API_KEY`
- `QWEN_BASE_URL`
- `QWEN_MODEL`
- `QWEN_ROUTER_MODEL`
- `QWEN_DATA_ANALYSIS_SQL_MODEL`
- `QWEN_DATA_ANALYSIS_INTERPRET_MODEL`
- `QWEN_DATA_ANALYSIS_SQL_MAX_TOKENS`
- `QWEN_DATA_ANALYSIS_INTERPRET_MAX_TOKENS`

### 5. 千问重排配置

- `QWEN_RERANK_ENABLED`
- `QWEN_RERANK_API_KEY`
- `QWEN_RERANK_URL`
- `QWEN_RERANK_MODEL`
- `QWEN_RERANK_RECALL_TOP_K`
- `QWEN_RERANK_TOP_N`

当前 `.env` 与 `.env.example` 已包含以上重排变量，可按需填写单独的重排 API Key。

### 9. Python 版本说明

- 当前项目说明调整为支持 `Python 3.11` 或 `Python 3.12`
- `pyproject.toml` 当前约束为 `>=3.11,<3.13`
- 现有 `uv.lock` 仍是按 `3.11` 生成，后续在 `uv` 可用后建议重新执行一次锁定或同步

### 6. 火山知识库配置

- `KB_API_KEY`
- `KB_BASE_URL`
- `KB_SERVICE_RESOURCE_ID`

### 7. OpenAI 图片生成配置

- `OPENAI_API_KEY`
- `OPENAI_IMAGE_MODEL`

### 8. Milvus 配置

- `MILVUS_URI`
- `MILVUS_TOKEN`
- `MILVUS_DB_NAME`
- `MILVUS_COLLECTION`
- `MILVUS_CODE_COLLECTION`
- `MILVUS_DATA_ANALYSIS_COLLECTION`
- `MILVUS_DATA_ANALYSIS_METRIC_COLLECTION`
- `MILVUS_VECTOR_DIM`

## 七、最小可启动配置建议

如果只是先跑通基础联调，建议至少保证以下配置正确：

### 1. 必需

- 后端 MySQL 可连通
- 后端 Redis 可连通
- 前后端 `VITE_API_BASE_URL` 指向后端 `http://127.0.0.1:8080/qiming-intellilearn-admin`
- 后端 `QIMING_INTELLILEARN_PYTHON_AGENT_BASE_URL` 指向 `http://127.0.0.1:9000`
- Python Agent 至少要有一套可用的大模型 API Key

### 2. 按功能启用

- 飞书登录：补齐飞书相关配置
- 图片生成：补齐 OpenAI 配置
- 知识库 / 向量检索：补齐 Milvus、Embedding、KB 配置
- 数据分析 / 媒体 Agent：补齐 Python Agent 中对应模型配置
