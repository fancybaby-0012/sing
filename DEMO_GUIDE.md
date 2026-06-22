# Sing Sing Sing 演示运行说明

本压缩包是可演示源码包，包含前端、后端、静态资源和一个 SQLite 示例数据库；不包含 `node_modules`、Python 虚拟环境、构建缓存和本机日志。

## 1. 环境要求

- Node.js 20 或更高版本
- Python 3.11 或更高版本
- Windows / macOS / Linux 均可
- 需要联网安装 npm 与 pip 依赖

## 2. 解压目录

将压缩包解压到任意英文或中文路径均可。后续命令都在解压后的项目根目录执行，也就是包含 `frontend` 和 `backend` 的目录。

## 3. 启动后端

进入后端目录：

```bash
cd backend
```

创建并启用 Python 虚拟环境：

```bash
python -m venv .venv
```

Windows PowerShell：

```powershell
.\.venv\Scripts\Activate.ps1
```

Windows 如果提示禁止运行脚本，可改用：

```cmd
.\.venv\Scripts\activate.bat
```

macOS / Linux：

```bash
source .venv/bin/activate
```

安装后端依赖：

```bash
pip install -r requirements.txt
```

启动后端服务：

```bash
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

检查后端是否启动成功：

- 健康检查：http://localhost:8000/health
- API 文档：http://localhost:8000/api/docs

说明：后端默认使用 `backend/app.db` 这个 SQLite 示例数据库。首次启动会自动补齐数据库表。

## 4. 启动前端

另开一个终端，进入前端目录：

```bash
cd frontend
```

安装前端依赖：

```bash
npm install
```

创建本地环境变量文件。

Windows PowerShell：

```powershell
"NEXT_PUBLIC_API_URL=http://localhost:8000" | Out-File -Encoding utf8 .env.local
```

macOS / Linux：

```bash
printf "NEXT_PUBLIC_API_URL=http://localhost:8000\n" > .env.local
```

启动前端：

```bash
npm run dev
```

浏览器打开：

```text
http://localhost:3000
```

如果 3000 端口被占用，Next.js 会提示使用其他端口，例如 `http://localhost:3001`。

## 5. AI 聊天功能

项目里的 AI 聊天接口需要后端配置 `DEEPSEEK_API_KEY`。如果没有配置，普通练习、节奏、音准、歌曲等演示流程仍可运行，但 AI 聊天会提示服务不可用。

配置方式：

Windows PowerShell：

```powershell
$env:DEEPSEEK_API_KEY="你的_key"
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

macOS / Linux：

```bash
export DEEPSEEK_API_KEY="你的_key"
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

## 6. 推荐演示顺序

1. 打开首页，浏览整体界面。
2. 注册或登录一个测试账号。
3. 进入音乐理论 / 练习相关模块，体验题目和进度反馈。
4. 进入唱歌或音准练习模块，允许浏览器使用麦克风。
5. 如果配置了 AI Key，再演示 AI 导师聊天。

## 7. 常见问题

- PowerShell 无法运行 `npm`：使用 `npm.cmd install` 和 `npm.cmd run dev`。
- 浏览器访问前端但接口报错：确认后端正在 `http://localhost:8000` 运行，并且 `frontend/.env.local` 中有 `NEXT_PUBLIC_API_URL=http://localhost:8000`。
- 麦克风不可用：检查浏览器权限；本地 `localhost` 通常允许录音权限。
- pip 安装较慢：可使用公司或学校网络允许的 Python 镜像源。

## 8. 本地验证记录

打包前已在当前机器验证：

- 前端 `npm.cmd run build` 构建成功。
- 后端使用本地虚拟环境执行 `import main` 成功。
