# Qiming-IntelliLearn-Py-Agent

日志诊断 Python Agent 服务，负责承接 Java 后端结构化后的日志上下文，并在后续接入 LangChain、知识库检索和大模型分析。

## 技术选型

- Python 3.11 or 3.12
- FastAPI
- LangChain 1.2.15
- uv 管理依赖与虚拟环境

## 目录结构

```text
Qiming-IntelliLearn-Py-Agent/
  app/
    api/
    config/
    models/
    prompts/
    services/
    main.py
  pyproject.toml
  .python-version
```

## 本地启动

安装 uv 后执行：

```bash
cp .env.example .env
uv sync
uv run uvicorn app.main:app --reload --host 0.0.0.0 --port 9000
```

`.env` 中需要至少配置：

```bash
ARK_API_KEY=你的方舟 API Key
ARK_BASE_URL=https://ark.cn-beijing.volces.com/api/v3
ARK_MODEL=doubao-seed-2-0-pro-260215
KB_API_KEY=你的知识库 API Key
KB_BASE_URL=http://api-knowledgebase.mlp.cn-beijing.volces.com
KB_SERVICE_RESOURCE_ID=你的知识库服务资源 ID
```

打开健康检查：

```bash
curl http://127.0.0.1:9000/health
```

## OpenAI 图片生成

`.env` 中增加：

```bash
OPENAI_API_KEY=你的 OpenAI API Key
OPENAI_IMAGE_MODEL=gpt-image-2
```

启动服务后调用：

```bash
curl -X POST http://127.0.0.1:9000/api/images/generate \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": "A clean illustration of a student robot reading a math book",
    "size": "1024x1024",
    "quality": "auto",
    "output_format": "png"
  }'
```

接口会把图片保存到 `generated-images/`，并返回生成文件的绝对路径。

## 当前能力

- `GET /health`
- `POST /api/diagnose-log`
- `POST /api/images/generate`

当前 `POST /api/diagnose-log` 先返回模拟诊断结果，后续会接入：

1. Java 日志诊断接口
2. 火山知识库/RAG
3. 大模型分析
