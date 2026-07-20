import logging

from fastapi import FastAPI

from app.api.router import api_router
from app.config.settings import get_settings

# 统一初始化 Python 服务日志。
# 这样在 PyCharm / VS Code / 终端里都能稳定看到我们自己打的 info、error 日志，
# 不会只剩下 uvicorn 的访问日志。
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s %(levelname)s [%(name)s] %(message)s",
)

settings = get_settings()

app = FastAPI(
    title=settings.app_name,
    version=settings.app_version,
    description="Python agent service for structured log diagnosis.",
)
app.include_router(api_router)


@app.get("/health", tags=["system"])
def health() -> dict[str, str]:
    return {"status": "ok", "service": settings.app_name}
