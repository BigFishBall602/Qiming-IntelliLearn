# Qiming-IntelliLearn

当前仓库整合了 4 个项目：

- `apps/Qiming-IntelliLearn-Admin`：Java 后端管理服务
- `apps/Qiming-IntelliLearn-Front-Admin`：后台管理前端
- `apps/Qiming-IntelliLearn-Front-Student`：学生端前端
- `apps/Qiming-IntelliLearn-Py-Agent`：Python Agent 服务

## 目录结构

```text
Qiming-IntelliLearn/
  apps/
    Qiming-IntelliLearn-Admin/
    Qiming-IntelliLearn-Front-Admin/
    Qiming-IntelliLearn-Front-Student/
    Qiming-IntelliLearn-Py-Agent/
  docs/
    startup-config.md
  scripts/
    start-all.sh
  logs/
```

## 启动前准备

建议先确认本机已安装以下依赖：

- Java 17
- Maven 3.9+
- Node.js 18+
- npm 9+
- Python 3.11 or 3.12
- `uv`
- MySQL 8.x
- Redis 6.x 或 7.x
- Milvus（如需使用知识库/向量检索能力）

可参考以下命令检查版本：

```bash
java -version
mvn -version
node -v
npm -v
python3 --version
uv --version
```

## 第一次安装依赖

### 1. Java 后端

`Qiming-IntelliLearn-Admin` 使用 Maven 管理依赖，无需单独安装 node_modules 一类目录：

```bash
cd apps/Qiming-IntelliLearn-Admin
mvn clean compile
```

### 2. 后台前端

```bash
cd apps/Qiming-IntelliLearn-Front-Admin
npm install
```

### 3. 学生前端

```bash
cd apps/Qiming-IntelliLearn-Front-Student
npm install
```

### 4. Python Agent

```bash
cd apps/Qiming-IntelliLearn-Py-Agent
uv sync
```

## 数据与配置准备

### 1. 初始化数据库

后端项目默认使用 MySQL。现在开发环境已经接入 Flyway：

- 如果目标库不存在，后端启动时会自动创建数据库
- 如果目标库为空，Flyway 会自动执行 `db/migration/` 下的基线和增量迁移
- 如果目标库已经有表结构但还没有 Flyway 历史表，开发环境会先 baseline 到 `1012`，避免把旧库上的初始化 SQL 重复执行一遍

当前 Flyway 基线来源于这些历史 SQL：

- `src/main/resources/sql/init.sql`
- `src/main/resources/sql/init_permission_data.sql`
- 若干仍未并入基线的 `add_*.sql`
- `V1013__seed_demo_data.sql` 负责初始化演示数据与本地文件路径

演示文件统一放在：

- `apps/Qiming-IntelliLearn-Admin/src/main/resources/seed-files/`

后续新增数据库变更时，请直接往：

- `apps/Qiming-IntelliLearn-Admin/src/main/resources/db/migration/`

继续追加新迁移，版本号从 `V1013__...sql` 往后递增。

### 2. 检查项目配置

敏感配置统一从模块 `.env` 或系统环境变量读取，启动前建议重点确认：

- 后端数据库、Redis、飞书、火山引擎、易宝配置
- 两个前端的 `VITE_API_BASE_URL`
- Python Agent 的 `.env` 中各类模型、知识库、Milvus 配置

详细清单见 [docs/startup-config.md](/Users/nexzir/Code/Java/Qiming-IntelliLearn/docs/startup-config.md)。

## 推荐启动顺序

如果手动启动，建议顺序如下：

1. MySQL / Redis / Milvus 等基础依赖
2. `Qiming-IntelliLearn-Py-Agent`
3. `Qiming-IntelliLearn-Admin`
4. `Qiming-IntelliLearn-Front-Admin`
5. `Qiming-IntelliLearn-Front-Student`

## 一键启动

根目录已提供脚本：

```bash
bash scripts/start-all.sh
```

脚本会做这些事情：

- 检查 `mvn`、`npm`、`uv` 是否可用
- 检查两个前端的 `node_modules` 是否存在
- 检查 Python Agent 的 `.venv` 是否存在
- 后台启动 4 个项目
- 把日志输出到 `logs/`
- 把进程 PID 记录到 `logs/start-all.pids`

默认端口：

- 后端：`8080`
- 后台前端：`5173`
- 学生前端：`5174`
- Python Agent：`9000`

## 脚本常用命令

启动前检查环境：

```bash
bash scripts/check-env.sh
```

启动：

```bash
bash scripts/start-all.sh
```

查看状态：

```bash
bash scripts/start-all.sh status
```

停止全部：

```bash
bash scripts/start-all.sh stop
```

重启全部：

```bash
bash scripts/start-all.sh restart
```

## 日志位置

脚本启动后的日志默认写入：

- `logs/qiming-intellilearn-admin.log`
- `logs/qiming-intellilearn-front-admin.log`
- `logs/qiming-intellilearn-front-student.log`
- `logs/qiming-intellilearn-py-agent.log`

可以配合以下命令查看：

```bash
tail -f logs/qiming-intellilearn-admin.log
tail -f logs/qiming-intellilearn-front-admin.log
tail -f logs/qiming-intellilearn-front-student.log
tail -f logs/qiming-intellilearn-py-agent.log
```
