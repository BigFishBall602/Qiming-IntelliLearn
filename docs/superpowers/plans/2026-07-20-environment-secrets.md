# Four-Module Environment Secrets Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (- [ ]) syntax for tracking.

**Goal:** Move sensitive and deployment-specific configuration for all four applications into ignored module-level .env files while committing safe examples for the Python and Vite modules.

**Architecture:** Each application owns its environment file. Vite and Pydantic Settings keep their native loaders; Spring Boot imports an optional module-root .env as a properties file and resolves sensitive YAML entries through environment placeholders. Git ignores real environment files while explicitly allowing example files.

**Tech Stack:** Spring Boot 3.2 Config Data, YAML, Vite, Pydantic Settings, Git, Maven, npm, uv/pytest.

## Global Constraints

- Do not convert ports, logging levels, timeouts, pool sizes, feature flags, model names, or ordinary API paths into environment variables.
- Never add a secret to a tracked file, verification output, plan, or commit.
- Keep local .env contents on disk while removing the files from Git tracking.
- Create no .env.example for Qiming-IntelliLearn-Admin.
- Do not rewrite Git history or edit existing Flyway migrations.

---

### Task 1: Environment-file Git policy and safe examples

**Files:**
- Modify: apps/Qiming-IntelliLearn-Admin/.gitignore
- Modify: apps/Qiming-IntelliLearn-Py-Agent/.gitignore
- Modify: apps/Qiming-IntelliLearn-Py-Agent/.env.example
- Modify: apps/Qiming-IntelliLearn-Front-Admin/.gitignore
- Modify: apps/Qiming-IntelliLearn-Front-Admin/.env.example
- Modify: apps/Qiming-IntelliLearn-Front-Student/.gitignore
- Create: apps/Qiming-IntelliLearn-Front-Student/.env.example
- Modify: scripts/check-env.sh
- Modify: apps/Qiming-IntelliLearn-Admin/README.md
- Modify: apps/Qiming-IntelliLearn-Front-Admin/README.md
- Create: apps/Qiming-IntelliLearn-Front-Admin/.env.production.example
- Modify: apps/Qiming-IntelliLearn-Py-Agent/README.md
- Modify: docs/startup-config.md

**Interfaces:**
- Consumes: Existing module-local .env and .env.production files.
- Produces: Ignore rules with .env.example exceptions and safe onboarding examples.

- [ ] **Step 1: Run pre-change policy assertions**

~~~bash
test ! -f apps/Qiming-IntelliLearn-Front-Student/.env.example
git check-ignore -q apps/Qiming-IntelliLearn-Py-Agent/.env
~~~

Expected: the first command succeeds; the second exits 1 because the Python .env is not ignored.

- [ ] **Step 2: Add the ignore rules**

Append this exact block to every module .gitignore:

~~~gitignore
# Local environment files may contain credentials.
.env
.env.*
!.env.example
!.env.production.example
~~~

- [ ] **Step 3: Make non-Java examples complete and safe**

Use this admin frontend example:

~~~dotenv
VITE_API_BASE_URL=http://127.0.0.1:8080/qiming-intellilearn-admin
VITE_API_SIGN_PATH_PREFIX=/qiming-intellilearn-admin
VITE_FEISHU_APP_ID=your_feishu_app_id
VITE_FEISHU_REDIRECT_URI=http://127.0.0.1:5173/feishu/callback
~~~

Create this student frontend example:

~~~dotenv
VITE_API_BASE_URL=http://127.0.0.1:8080/qiming-intellilearn-admin
VITE_API_SIGN_PATH_PREFIX=/qiming-intellilearn-admin
~~~

Keep the Python example's current setting names, replace every credential with an explicit replace-with-your-* marker, and add:

~~~dotenv
QWEN_RERANK_ENABLED=true
QWEN_RERANK_API_KEY=
QWEN_RERANK_URL=https://dashscope.aliyuncs.com/api/v1/services/rerank/text-rerank/text-rerank
QWEN_RERANK_MODEL=qwen3-rerank
QWEN_RERANK_RECALL_TOP_K=12
QWEN_RERANK_TOP_N=3
~~~

- [ ] **Step 4: Verify the policy turns green**

~~~bash
git check-ignore -q apps/Qiming-IntelliLearn-Admin/.env
git check-ignore -q apps/Qiming-IntelliLearn-Py-Agent/.env
git check-ignore -q apps/Qiming-IntelliLearn-Front-Admin/.env
git check-ignore -q apps/Qiming-IntelliLearn-Front-Student/.env
test -f apps/Qiming-IntelliLearn-Front-Student/.env.example
git check-ignore -q apps/Qiming-IntelliLearn-Front-Student/.env.example && exit 1 || exit 0
~~~

Expected: all assertions exit 0 and the example file is not ignored.

- [ ] **Step 5: Extend the repository environment checker**

Add the backend .env file check and require the datasource URL, username, password, Redis host/password, Yeepay merchant numbers, and realtime token secret. Run bash -n scripts/check-env.sh; expected exit 0.

### Task 2: Spring Boot .env loading and dev-secret migration

**Files:**
- Create locally, ignored: apps/Qiming-IntelliLearn-Admin/.env
- Modify: apps/Qiming-IntelliLearn-Admin/src/main/resources/application.yaml
- Modify: apps/Qiming-IntelliLearn-Admin/src/main/resources/application-dev.yaml

**Interfaces:**
- Consumes: Sensitive literals currently in application-dev.yaml and existing Java placeholder names.
- Produces: Optional file:.env[.properties] import and placeholder-only sensitive YAML fields.

- [ ] **Step 1: Run pre-change assertions**

~~~bash
test ! -f apps/Qiming-IntelliLearn-Admin/.env
rg --pcre2 -n '^    (url|username|password): (?!\$\{)' apps/Qiming-IntelliLearn-Admin/src/main/resources/application-dev.yaml
rg --pcre2 -n '^      (host|password): (?!\$\{)' apps/Qiming-IntelliLearn-Admin/src/main/resources/application-dev.yaml
~~~

Expected: the missing-file assertion succeeds and rg finds the current datasource/Redis literals.

- [ ] **Step 2: Create the ignored Java .env without echoing secrets**

Create it through apply_patch. Transfer the exact current MySQL and Redis values from application-dev.yaml. Populate this exact key set:

~~~text
SPRING_DATASOURCE_URL
SPRING_DATASOURCE_USERNAME
SPRING_DATASOURCE_PASSWORD
SPRING_DATA_REDIS_HOST
SPRING_DATA_REDIS_PASSWORD
QIMING_INTELLILEARN_FEISHU_APP_ID
QIMING_INTELLILEARN_FEISHU_APP_SECRET
QIMING_INTELLILEARN_YEEPAY_PARENT_MERCHANT_NO
QIMING_INTELLILEARN_YEEPAY_MERCHANT_NO
VOLCENGINE_ACCESS_KEY_ID
VOLCENGINE_ACCESS_KEY_SECRET
TOS_ACCESS_KEY
TOS_SECRET_KEY
QIMING_INTELLILEARN_MOCK_INTERVIEW_REALTIME_TOKEN_SECRET
~~~

Use empty values only for credentials absent from every current source. The tracked plan intentionally does not reproduce local secret values.

- [ ] **Step 3: Import .env and replace sensitive YAML literals**

Add under spring in application.yaml:

~~~yaml
  config:
    import: optional:file:.env[.properties]
~~~

Use these development entries:

~~~yaml
  datasource:
    driver-class-name: com.mysql.cj.jdbc.Driver
    url: ${SPRING_DATASOURCE_URL}
    username: ${SPRING_DATASOURCE_USERNAME}
    password: ${SPRING_DATASOURCE_PASSWORD}
  data:
    redis:
      host: ${SPRING_DATA_REDIS_HOST}
      port: 6379
      password: ${SPRING_DATA_REDIS_PASSWORD:}
      database: 1
      timeout: 5000ms
~~~

Remove the insecure realtime token default:

~~~yaml
    realtime-token-secret: ${QIMING_INTELLILEARN_MOCK_INTERVIEW_REALTIME_TOKEN_SECRET}
~~~

Keep non-sensitive endpoints, regions, bucket name, flow type, timeouts, and logging in YAML.

- [ ] **Step 4: Verify Spring can bind imported values**

~~~bash
cd apps/Qiming-IntelliLearn-Admin
env MAVEN_OPTS='-Djdk.attach.allowAttachSelf=true -XX:+EnableDynamicAgentLoading' mvn -Dmaven.repo.local=../../.m2/repository test
~~~

Expected: Maven tests pass with no unresolved-placeholder error.

### Task 3: Stop tracking secrets and run full verification

**Files:**
- Remove from Git index only: apps/Qiming-IntelliLearn-Py-Agent/.env
- Remove from Git index only: apps/Qiming-IntelliLearn-Front-Admin/.env
- Remove from Git index only: apps/Qiming-IntelliLearn-Front-Admin/.env.production
- Remove from Git index only: apps/Qiming-IntelliLearn-Front-Student/.env
- Remove from Git index only: apps/Qiming-IntelliLearn-Front-Student/.env.production

**Interfaces:**
- Consumes: Ignore rules, examples, and Java placeholders from Tasks 1-2.
- Produces: A Git index with no real environment files and verified builds/tests.

- [ ] **Step 0: Remove the Java code-level weak token fallback**

Add MockInterviewPropertiesTest to require a null default plus a realtimeTokenSecret validation violation; verify it fails against the old change-me default. Add @Validated and @NotBlank to MockInterviewProperties, remove the default, and rerun the focused test until it passes.

- [ ] **Step 1: Remove tracked files while keeping local copies**

~~~bash
git rm --cached apps/Qiming-IntelliLearn-Py-Agent/.env
git rm --cached apps/Qiming-IntelliLearn-Front-Admin/.env apps/Qiming-IntelliLearn-Front-Admin/.env.production
git rm --cached apps/Qiming-IntelliLearn-Front-Student/.env apps/Qiming-IntelliLearn-Front-Student/.env.production
~~~

Expected: Git stages deletions and test -f confirms every local file remains.

- [ ] **Step 2: Verify tracking and scan tracked configuration**

~~~bash
git ls-files 'apps/**/.env' 'apps/**/.env.production'
git ls-files 'apps/**/.env.example' 'apps/**/.env.production.example'
git grep -n -E '(password: [^$])' -- 'apps/*/src/main/resources/application*.yaml' 'apps/*/.env.example' 'apps/*/.env.production.example'
~~~

Expected: the first command prints nothing; the second lists the three non-Java .env.example files plus the admin frontend production example; the secret scan prints nothing.

- [ ] **Step 3: Run module verification**

~~~bash
cd apps/Qiming-IntelliLearn-Front-Admin && npm run build
cd ../Qiming-IntelliLearn-Front-Student && npm run build
cd ../Qiming-IntelliLearn-Py-Agent && env UV_CACHE_DIR=../../.uv-cache uv run --extra dev pytest
cd ../Qiming-IntelliLearn-Admin && env MAVEN_OPTS='-Djdk.attach.allowAttachSelf=true -XX:+EnableDynamicAgentLoading' mvn -Dmaven.repo.local=../../.m2/repository test
~~~

Expected: both Vite builds, pytest, and Maven tests pass.

- [ ] **Step 4: Review and commit**

~~~bash
git diff --check
git status --short
git diff --cached --stat
git add apps/Qiming-IntelliLearn-Admin/.gitignore apps/Qiming-IntelliLearn-Admin/src/main/resources/application.yaml apps/Qiming-IntelliLearn-Admin/src/main/resources/application-dev.yaml
git add apps/Qiming-IntelliLearn-Admin/README.md apps/Qiming-IntelliLearn-Admin/src/main/java/cn/qiming/intellilearn/config/MockInterviewProperties.java apps/Qiming-IntelliLearn-Admin/src/test/java/cn/qiming/intellilearn/config/MockInterviewPropertiesTest.java
git add apps/Qiming-IntelliLearn-Py-Agent/.gitignore apps/Qiming-IntelliLearn-Py-Agent/.env.example
git add apps/Qiming-IntelliLearn-Py-Agent/README.md
git add apps/Qiming-IntelliLearn-Front-Admin/.gitignore apps/Qiming-IntelliLearn-Front-Admin/.env.example apps/Qiming-IntelliLearn-Front-Admin/.env.production.example apps/Qiming-IntelliLearn-Front-Admin/README.md
git add apps/Qiming-IntelliLearn-Front-Student/.gitignore apps/Qiming-IntelliLearn-Front-Student/.env.example
git add README.md docs/startup-config.md scripts/check-env.sh
git add docs/superpowers/plans/2026-07-20-environment-secrets.md
git commit -m "chore: move sensitive configuration to env files"
~~~

Expected: only planned files and tracked environment-file deletions are committed.
