# GitHub 新用户 README 重写设计

## 目标

重写仓库根目录 `README.md`，让第一次访问 GitHub 仓库的用户能快速理解项目用途、确认已有功能，并按照可靠步骤完成配置、启动和验证。

本次只修改文档，不修改业务代码、运行配置、依赖或数据库迁移，因此不会改变项目功能。

## 主要读者

README 面向第一次接触项目的开发者和体验者。默认读者了解基础命令行操作，但不了解仓库的四模块结构、环境变量和启动顺序。

## 内容原则

- 功能描述以现有前端页面、Java Controller、Python API/Service 和启动脚本为准。
- 不宣传仅有规划、注释或空壳但尚未形成可用链路的能力。
- README 负责快速理解和成功启动；完整环境变量清单继续链接 `docs/startup-config.md`。
- 不写入真实主机、账号、密码、API Key、Token 或其他敏感值。
- 所有仓库内链接使用 GitHub 可解析的相对路径，不使用本机绝对路径。
- 命令从仓库根目录出发，明确工作目录，避免读者复制后在错误目录执行。
- 兼顾篇幅与可维护性，不把 README 扩展成完整 API 手册。

## 章节结构

### 1. 项目概览

用简短中文说明 Qiming-IntelliLearn 是一个由管理端、学生端、Java 业务后端和 Python AI Agent 组成的智能教学平台。

首屏直接列出四类核心价值：

- 教务运营与组织管理；
- 学生报名、学习和作业闭环；
- 知识库、问答、面试、诊断和数据分析等 AI 能力；
- 权限、支付、上传与第三方集成等平台支撑。

### 2. 核心功能

按业务能力而不是代码目录组织：

- 教务管理：校区、班级、课程、课程详情、排课、教师安排、值班；
- 学生与教学：学生档案、权限模板、作业发布/提交/批改、成长动态；
- 招生交易：产品、订单、支付单、报名资料和支付结果；
- AI 能力：知识文档、RAG 问答、模拟面试、面试复盘、日志诊断、自然语言数据分析、媒体选题和文案；
- 系统能力：用户、角色、权限、配置、JWT/签名校验、飞书登录、对象存储上传。

每项只描述代码中已存在的能力，不承诺未实现的自动化效果。

### 3. 系统架构

使用 GitHub 原生 Mermaid 展示：

- 管理端和学生端调用 Spring Boot 后端；
- Java 后端访问 MySQL、Redis 和对象存储；
- Java 后端调用 Python Agent；
- Python Agent 连接 Milvus、模型服务和知识库服务。

架构图只表达组件关系，不展示真实域名或部署地址。

### 4. 模块与技术栈

使用表格列出四个模块的职责、主要技术和默认端口：

- Spring Boot / MyBatis / Flyway / MySQL / Redis；
- React / TypeScript / Vite / Ant Design；
- FastAPI / Pydantic Settings / LangChain / LlamaIndex / Milvus。

版本只写项目配置中明确的主要版本或最低要求，避免陈旧的泛化描述。

### 5. 快速开始

按照可复制的顺序编写：

1. 克隆仓库并检查 Java、Maven、Node、npm、Python 和 uv；
2. 安装两个前端与 Python Agent 依赖，编译 Java 后端；
3. 从三个非 Java 模块的 `.env.example` 创建本地 `.env`；
4. Java 模块按照 YAML 中的环境变量名创建本地 `.env`，并链接完整配置清单；
5. 准备 MySQL、Redis，按需准备 Milvus 和外部 AI 服务；
6. 运行 `bash scripts/check-env.sh`；
7. 使用 `bash scripts/start-all.sh` 一键启动。

明确说明 Flyway 在后端启动时管理数据库迁移，不要求用户手工执行历史 SQL。

### 6. 访问地址和进程管理

列出四个默认本地地址，以及 `start`、`status`、`logs`、`restart`、`stop` 命令。日志位置保持简洁，通过通配说明而非重复四行。

### 7. 手动启动与验证

提供四模块的手动启动命令，并提供：

- 两个前端 `npm run build`；
- Python `uv run --extra dev pytest`；
- Java 使用项目内 Maven 仓库运行 `mvn test` 的命令；
- 环境检查脚本。

说明验证命令用于确认项目功能仍可构建和测试，README 修改本身不改变功能。

### 8. 配置安全

强调：

- 真实 `.env` 和 `.env.production` 不提交；
- `.env.example` 只放占位值；
- 所有 `VITE_*` 会进入浏览器产物，不能存放 Secret；
- 已经泄露的凭据需要轮换，而不是仅从最新提交删除。

### 9. 文档导航和已知约束

链接模块 README、启动配置文档和 Swagger 地址。列出运行 AI 功能需要外部服务凭据、部分能力依赖 Milvus/对象存储等真实约束。

## 验证标准

重写后执行：

- 检查 README 中所有相对文件链接对应真实文件；
- 检查所有命令引用的脚本和 package script 存在；
- 对照前端页面、Java 模块和 Python 服务抽查功能清单；
- 扫描 README，确认没有真实凭据、本机绝对路径或旧的 Flyway 版本说明；
- 运行 Markdown 基础检查，包括代码块闭合、Mermaid 块存在和行尾空白检查；
- 运行 `bash scripts/check-env.sh`，确认文档推荐的环境检查命令可用。

## 非目标

- 不重写各模块内部 README；
- 不新增截图、徽章或外部托管资产；
- 不把所有 API 和环境变量复制进根 README；
- 不修改代码、配置、依赖、迁移或项目功能。
