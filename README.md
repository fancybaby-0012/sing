# Sing Sing Sing

一个 AI 音乐学习与唱歌练习演示项目，包含 Next.js 前端和 FastAPI 后端。

## 给体验者的最快方式

如果你只是想运行项目看效果，请先看：

- [DEMO_GUIDE.md](./DEMO_GUIDE.md)

它里面写了从安装依赖到打开页面的完整步骤。

## 项目结构

```text
frontend/  Next.js 前端
backend/   FastAPI 后端，默认使用 SQLite 数据库
```

## 本地启动摘要

启动后端：

```bash
cd backend
python -m venv .venv
pip install -r requirements.txt
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

启动前端：

```bash
cd frontend
npm install
npm run dev
```

浏览器打开：

```text
http://localhost:3000
```

## 说明

- 后端默认连接 `backend/app.db` 这个 SQLite 数据库。
- AI 聊天功能需要配置 `DEEPSEEK_API_KEY`；未配置时不影响基础演示流程。
- `node_modules`、构建缓存、日志、本地环境变量文件不会上传到 GitHub。
