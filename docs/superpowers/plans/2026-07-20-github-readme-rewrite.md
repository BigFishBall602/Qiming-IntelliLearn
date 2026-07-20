# GitHub README Rewrite Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (- [ ]) syntax for tracking.

**Goal:** Replace the root README with a truthful GitHub-newcomer guide that explains the implemented platform features and provides reproducible setup, startup, and verification instructions.

**Architecture:** README content is derived from the current frontend routes/menu, Java modules/controllers, Python routers/services, environment examples, and repository scripts. The document remains a concise entry point and links to module documentation for detail instead of duplicating every API or environment variable.

**Tech Stack:** Markdown, GitHub Mermaid, Spring Boot 3.2, React 18, TypeScript, Vite 5, FastAPI, Python 3.11/3.12, MySQL, Redis, Milvus.

## Global Constraints

- Modify only README.md and this implementation plan.
- Do not modify business code, runtime configuration, dependencies, database migrations, or project behavior.
- Describe only functionality verified in existing pages, routes, controllers, services, or scripts.
- Do not include real hosts, usernames, passwords, API keys, tokens, merchant identifiers, or local absolute paths.
- Use GitHub-compatible relative links and commands that start at the repository root.
- Keep detailed environment-variable inventories in docs/startup-config.md.

---

### Task 1: Replace the root README with a newcomer-oriented guide

**Files:**
- Modify: README.md

**Interfaces:**
- Consumes: apps/Qiming-IntelliLearn-Front-Admin/src/constants/menu.tsx, both frontend router files, Java module/controller packages, Python app/api/router.py, scripts/start-all.sh, scripts/check-env.sh, module README files, and docs/startup-config.md.
- Produces: A single GitHub entry document with project summary, verified feature catalog, architecture, module table, quick start, operations, verification, security, and documentation links.

- [ ] **Step 1: Run pre-change structural assertions**

~~~bash
rg -q '^## 核心功能$' README.md
rg -q '^## 系统架构$' README.md
rg -q '^[[:punct:]]{3}mermaid$' README.md
rg -q '^## 配置安全$' README.md
~~~

Expected: each assertion exits 1 because the current README lacks the new structure.

- [ ] **Step 2: Replace README.md**

Write these sections in this exact order:

1. Qiming-IntelliLearn title and two-paragraph project overview.
2. 核心功能, grouped into 教务运营, 学生学习, 招生交易, AI 辅助, and 平台支撑.
3. 系统架构 with one GitHub Mermaid flowchart linking both React frontends, Spring Boot, Python Agent, MySQL, Redis, object storage, Milvus, model APIs, and knowledge-base APIs.
4. 模块与技术栈 table with all four app paths, responsibilities, technologies, and ports.
5. 目录结构 showing apps, docs, scripts, and logs.
6. 快速开始 with clone command, prerequisites including lsof, dependency installation, environment-file preparation, the exact keys required by check-env.sh, infrastructure requirements, environment checking, and one-click startup.
7. 服务地址与进程管理 with URLs and start/status/logs/restart/stop commands.
8. 手动启动 with four root-relative command blocks.
9. 构建与测试 with both Vite builds, Python tests, Java tests using the repository-local Maven cache, and environment validation.
10. 数据库迁移 explaining that Flyway runs migrations during backend startup.
11. 配置安全 describing ignored real env files, safe examples, VITE exposure, and credential rotation.
12. 文档导航 linking the startup guide and three existing module README files.
13. 已知运行要求 stating that AI, vector search, storage, Feishu, payment, and the separately deployed mock-interview WebSocket gateway require their external services and credentials.

Use no badge, screenshot, exhaustive API list, or unimplemented roadmap.

- [ ] **Step 3: Run post-change structural assertions**

~~~bash
rg -q '^## 核心功能$' README.md
rg -q '^## 系统架构$' README.md
rg -q '^[[:punct:]]{3}mermaid$' README.md
rg -q '^## 配置安全$' README.md
rg -q 'bash scripts/check-env.sh' README.md
rg -q 'bash scripts/start-all.sh' README.md
~~~

Expected: all assertions exit 0.

### Task 2: Validate truthfulness, links, safety, and project functionality

**Files:**
- Verify: README.md
- Verify: docs/superpowers/plans/2026-07-20-github-readme-rewrite.md

**Interfaces:**
- Consumes: README from Task 1 and the repository's actual files/scripts.
- Produces: Evidence that README is safe, internally consistent, and does not break the four projects.

- [ ] **Step 1: Validate Markdown fences and relative links**

~~~bash
ruby -e 'text = File.read("README.md"); abort "unclosed fence" unless text.lines.count { |line| line.start_with?(96.chr * 3) }.even?; puts "fences OK"'
ruby -e 'text = File.read("README.md"); links = text.scan(/\[[^\]]+\]\(([^)]+)\)/).flatten.reject { |p| p.start_with?("http", "#") }; missing = links.reject { |p| File.exist?(p) }; abort "missing: #{missing.join(", ")}" unless missing.empty?; puts "links OK"'
~~~

Expected: both commands exit 0 and print fences OK / links OK.

- [ ] **Step 2: Validate referenced commands and safety**

~~~bash
test -f scripts/start-all.sh
test -f scripts/check-env.sh
test -f apps/Qiming-IntelliLearn-Front-Admin/.env.example
test -f apps/Qiming-IntelliLearn-Front-Student/.env.example
test -f apps/Qiming-IntelliLearn-Py-Agent/.env.example
bash -n scripts/start-all.sh
bash -n scripts/check-env.sh
sh -c '! rg -q "/Users/|120\.55\.190\.139|Xz18367547182|sk-proj-|change-me-mock-interview" README.md'
~~~

Expected: all commands exit 0.

- [ ] **Step 3: Run functional verification**

~~~bash
cd apps/Qiming-IntelliLearn-Front-Admin && npm run build
cd ../Qiming-IntelliLearn-Front-Student && npm run build
cd ../Qiming-IntelliLearn-Py-Agent && env UV_CACHE_DIR=../../.uv-cache uv run --extra dev pytest
cd ../Qiming-IntelliLearn-Admin && env MAVEN_OPTS='-Djdk.attach.allowAttachSelf=true -XX:+EnableDynamicAgentLoading' mvn -Dmaven.repo.local=../../.m2/repository test
cd ../../ && bash scripts/check-env.sh
~~~

Expected: both frontend builds succeed, Python tests pass, Java tests pass, and environment validation reports zero failures.

- [ ] **Step 4: Review and commit**

~~~bash
git diff --check
git status --short
git diff -- README.md
git add README.md docs/superpowers/plans/2026-07-20-github-readme-rewrite.md
git commit -m "docs: rewrite project README"
~~~

Expected: only README.md and the implementation plan are committed.
