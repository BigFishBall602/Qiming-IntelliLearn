# Qiming-IntelliLearn

Qiming-IntelliLearn 是一个面向教育培训场景的智能学习平台，覆盖教务运营、学员服务、招生交易与 AI 辅助工作流。仓库采用多应用结构，同时提供后台管理端、学生端、Java 业务后端和 Python AI Agent。

项目中的功能说明以当前页面、接口和服务实现为准。你可以使用仓库脚本一次启动四个应用，也可以按模块独立开发和测试。

## 核心功能

- **教务运营**：校区、课程、班级、课程详情、课表、教师课表、阶段教师、值班和作业管理。
- **学生学习**：学生档案、学员权限模板、学习首页、作业查看/提交、成长动态、AI 问答，以及需要独立实时网关支持的模拟面试入口。
- **招生交易**：产品、订单、支付单、支付结果查询、报名资料填写和学生账号衔接。
- **AI 辅助**：知识文档入库与检索、RAG 问答、面试音频复盘与题库、日志诊断、自然语言数据分析、自媒体选题与文案生成。
- **平台支撑**：用户、角色、权限、系统参数、JWT 与请求签名校验、飞书登录/绑定、对象存储上传和支付渠道集成。

## 系统架构

```mermaid
flowchart LR
    AdminUI["后台管理端<br/>React + TypeScript"] --> Backend["Java 业务后端<br/>Spring Boot"]
    StudentUI["学生端<br/>React + TypeScript"] --> Backend
    StudentUI --> RealtimeGateway["实时面试 WebSocket 网关<br/>独立部署"]

    Backend --> MySQL[("MySQL")]
    Backend --> Redis[("Redis")]
    Backend --> Storage["对象存储"]
    Backend --> Agent["Python AI Agent<br/>FastAPI"]

    Agent --> Milvus[("Milvus")]
    Agent --> Models["大模型 / Embedding / Rerank API"]
    Agent --> KnowledgeAPI["外部知识库服务"]
```

## 模块与技术栈

| 模块 | 职责 | 主要技术 | 默认端口 |
| --- | --- | --- | ---: |
| `apps/Qiming-IntelliLearn-Admin` | 业务 API、权限、教务、学生、订单与 AI 编排 | Java 17、Spring Boot 3.2、MyBatis、Flyway、MySQL、Redis | 8080 |
| `apps/Qiming-IntelliLearn-Front-Admin` | 教务、销售、学员、系统与 AI 管理工作台 | React 18、TypeScript、Vite 5、Ant Design | 5173 |
| `apps/Qiming-IntelliLearn-Front-Student` | 登录、支付、报名、学习、问答与模拟面试入口 | React 18、TypeScript、Vite 5、Ant Design | 5174 |
| `apps/Qiming-IntelliLearn-Py-Agent` | RAG、日志诊断、数据分析、媒体生成等 AI 服务 | Python 3.11/3.12、FastAPI、LangChain、LlamaIndex、Milvus | 9000 |

## 目录结构

```text
Qiming-IntelliLearn/
├── apps/
│   ├── Qiming-IntelliLearn-Admin/
│   ├── Qiming-IntelliLearn-Front-Admin/
│   ├── Qiming-IntelliLearn-Front-Student/
│   └── Qiming-IntelliLearn-Py-Agent/
├── docs/
│   └── startup-config.md
├── scripts/
│   ├── check-env.sh
│   └── start-all.sh
└── logs/
```

## 快速开始

以下命令均从仓库根目录执行。

### 1. 获取代码

```bash
git clone https://github.com/BigFishBall602/Qiming-IntelliLearn.git
cd Qiming-IntelliLearn
```

### 2. 准备运行环境

需要安装：

- Java 17
- Maven 3.9+
- Node.js 18+ 与 npm 9+
- Python 3.11 或 3.12
- [uv](https://docs.astral.sh/uv/)
- `lsof`（环境检查脚本用于检测端口）
- MySQL 8.x
- Redis 6.x 或 7.x
- Milvus（使用知识库和向量检索功能时需要）

检查本机工具：

```bash
java -version
mvn -version
node -v
npm -v
python3 --version
uv --version
lsof -v
```

### 3. 安装依赖

```bash
mvn -f apps/Qiming-IntelliLearn-Admin/pom.xml \
  -Dmaven.repo.local=.m2/repository \
  -DskipTests compile

npm --prefix apps/Qiming-IntelliLearn-Front-Admin install
npm --prefix apps/Qiming-IntelliLearn-Front-Student install

env UV_CACHE_DIR=.uv-cache \
  uv sync --project apps/Qiming-IntelliLearn-Py-Agent --extra dev
```

### 4. 创建本地环境文件

三个非 Java 模块提供了可提交的示例文件：

```bash
cp apps/Qiming-IntelliLearn-Front-Admin/.env.example \
  apps/Qiming-IntelliLearn-Front-Admin/.env

cp apps/Qiming-IntelliLearn-Front-Student/.env.example \
  apps/Qiming-IntelliLearn-Front-Student/.env

cp apps/Qiming-IntelliLearn-Py-Agent/.env.example \
  apps/Qiming-IntelliLearn-Py-Agent/.env
```

Java 后端在 `apps/Qiming-IntelliLearn-Admin/.env` 读取本地敏感配置。至少需要正确填写：

```bash
touch apps/Qiming-IntelliLearn-Admin/.env
```

- `SPRING_DATASOURCE_URL`
- `SPRING_DATASOURCE_USERNAME`
- `SPRING_DATASOURCE_PASSWORD`
- `SPRING_DATA_REDIS_HOST`
- `SPRING_DATA_REDIS_PASSWORD`
- `QIMING_INTELLILEARN_YEEPAY_PARENT_MERCHANT_NO`
- `QIMING_INTELLILEARN_YEEPAY_MERCHANT_NO`
- `QIMING_INTELLILEARN_MOCK_INTERVIEW_REALTIME_TOKEN_SECRET`
- `VOLCENGINE_ACCESS_KEY_ID`
- `VOLCENGINE_ACCESS_KEY_SECRET`

Python 示例中的 Key 和资源 ID 是占位值。若要通过完整环境检查，需要将以下配置替换为实际可用值：

- `ARK_API_KEY`、`ARK_BASE_URL`、`ARK_MODEL`
- `QWEN_API_KEY`、`QWEN_BASE_URL`、`QWEN_MODEL`
- `KB_API_KEY`、`KB_BASE_URL`、`KB_SERVICE_RESOURCE_ID`
- `MILVUS_URI`

飞书、对象存储及其他可选能力还需要对应的环境变量。完整清单和用途见 [启动配置说明](docs/startup-config.md)。

### 5. 准备外部服务

基础管理和学生业务需要可连接的 MySQL、Redis。AI 能力根据使用场景还需要 Milvus、模型 API、知识库服务或对象存储。

后端启动时由 Flyway 自动处理数据库迁移，不要手工重复执行 `src/main/resources/sql/` 中的历史 SQL。

### 6. 检查环境并启动

```bash
bash scripts/check-env.sh
bash scripts/start-all.sh
```

`check-env.sh` 面向四模块完整联调环境，会拒绝空值和示例占位值。只运行部分模块时，也可以按照对应模块文档单独核对依赖。

一键启动脚本会启动四个应用，将日志写入 `logs/`，并把进程信息记录到 `logs/start-all.pids`。脚本默认跟随全部日志；按 `Ctrl+C` 只退出日志跟随，后台服务会继续运行。

## 服务地址与进程管理

| 服务 | 本地地址 |
| --- | --- |
| 后台管理端 | <http://127.0.0.1:5173> |
| 学生端 | <http://127.0.0.1:5174> |
| Java 后端 Swagger | <http://127.0.0.1:8080/qiming-intellilearn-admin/swagger-ui.html> |
| Python Agent API 文档 | <http://127.0.0.1:9000/docs> |
| Python Agent 健康检查 | <http://127.0.0.1:9000/health> |

常用命令：

```bash
bash scripts/start-all.sh status
bash scripts/start-all.sh logs backend
bash scripts/start-all.sh logs all
bash scripts/start-all.sh restart
bash scripts/start-all.sh stop
```

## 手动启动

需要分别调试模块时，可从仓库根目录执行：

```bash
(cd apps/Qiming-IntelliLearn-Py-Agent && \
  env UV_CACHE_DIR=../../.uv-cache \
  uv run uvicorn app.main:app --host 127.0.0.1 --port 9000)
```

```bash
(cd apps/Qiming-IntelliLearn-Admin && \
  mvn -Dmaven.repo.local=../../.m2/repository spring-boot:run)
```

```bash
(cd apps/Qiming-IntelliLearn-Front-Admin && \
  npm run dev -- --host 127.0.0.1 --port 5173)
```

```bash
(cd apps/Qiming-IntelliLearn-Front-Student && \
  npm run dev -- --host 127.0.0.1 --port 5174)
```

推荐顺序：MySQL / Redis / Milvus → Python Agent → Java 后端 → 两个前端。

## 构建与测试

修改代码后可运行：

```bash
npm --prefix apps/Qiming-IntelliLearn-Front-Admin run build
npm --prefix apps/Qiming-IntelliLearn-Front-Student run build

env UV_CACHE_DIR=.uv-cache \
  uv run --project apps/Qiming-IntelliLearn-Py-Agent --extra dev pytest

env MAVEN_OPTS="-Djdk.attach.allowAttachSelf=true -XX:+EnableDynamicAgentLoading" \
  mvn -f apps/Qiming-IntelliLearn-Admin/pom.xml \
  -Dmaven.repo.local=.m2/repository test

bash scripts/check-env.sh
```

## 数据库迁移

- Java 后端使用 Flyway 管理 MySQL 表结构和初始化数据。
- 新数据库会在后端启动时执行 `src/main/resources/db/migration/` 中的迁移。
- 已存在业务表但没有 Flyway 历史表的开发数据库，会按后端配置执行 baseline。
- 新的数据库变更应追加 Flyway 迁移，不要修改已经执行过的历史迁移。
- `src/main/resources/sql/` 仅保留作历史参考，不是默认启动步骤。

## 配置安全

- 真实 `.env`、`.env.production` 和本地覆盖文件不得提交到 Git。
- `.env.example`、`.env.production.example` 只能包含占位值或安全的本地默认值。
- 所有 `VITE_*` 变量都会进入浏览器构建产物，不能保存 App Secret、API Key、数据库密码或其他服务端凭据。
- 如果凭据曾进入 Git 历史，应立即在对应平台轮换；仅从最新提交删除并不能消除泄露风险。
- 提交前建议再次运行敏感信息扫描，并确认 `git status` 中没有真实环境文件。

## 文档导航

- [完整启动与配置说明](docs/startup-config.md)
- [Java 后端说明](apps/Qiming-IntelliLearn-Admin/README.md)
- [后台管理前端说明](apps/Qiming-IntelliLearn-Front-Admin/README.md)
- [Python Agent 说明](apps/Qiming-IntelliLearn-Py-Agent/README.md)

## 已知运行要求

- AI 问答、日志诊断、数据分析、Embedding、Rerank 和图片/文案生成需要相应模型服务与有效凭据。
- 知识库检索需要可用的 Milvus 或外部知识库服务。
- 文件上传、面试音频和成长动态媒体依赖对象存储配置。
- 模拟面试页面依赖单独部署的实时 WebSocket 网关；本仓库的 Python Agent 当前不提供该端点。通过 `QIMING_INTELLILEARN_MOCK_INTERVIEW_PYTHON_REALTIME_WS_URL` 配置网关地址。
- 飞书登录、支付和报名链路需要对应第三方平台配置。
- 未配置某项外部服务时，与该服务相关的功能不可用，但其他独立模块仍可按其依赖运行。
