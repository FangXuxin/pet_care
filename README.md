# 🐾 萌爪宠物洗护馆 — 完整前后端体系

> FastAPI + SQLite + Docker Compose 一键部署的宠物洗护预约系统

---

## 📁 项目结构

```
pet_care/
├── index.html              # 前端主页
├── css/style.css           # 样式
├── js/
│   ├── api.js              # API 客户端 (fetch + JWT)
│   └── main.js             # 主交互逻辑
├── backend/
│   ├── app/
│   │   ├── main.py         # FastAPI 入口
│   │   ├── config.py       # 配置
│   │   ├── database.py     # SQLAlchemy + SQLite
│   │   ├── models.py       # 数据模型
│   │   ├── schemas.py      # Pydantic 校验
│   │   ├── dependencies.py # JWT 认证依赖
│   │   ├── seed.py         # 初始化种子数据
│   │   └── routers/
│   │       ├── auth.py     # 注册/登录
│   │       ├── pets.py     # 宠物 CRUD
│   │       ├── services.py # 服务管理
│   │       └── bookings.py # 预约管理
│   ├── requirements.txt
│   └── Dockerfile
├── docker-compose.yml      # Nginx + FastAPI 编排
├── nginx.conf              # Nginx 配置
├── test_backend.py         # 集成测试
└── README.md
```

---

## 🚀 快速开始

### 方式一：Docker 部署（推荐）

```bash
# 1. 启动服务
docker compose up -d --build

# 2. 访问
#    前端:   http://localhost
#    API文档: http://localhost/docs
```

### 方式二：本地开发

```bash
# 1. 创建虚拟环境
python -m venv venv
venv\Scripts\activate   # Windows
# source venv/bin/activate  # macOS/Linux

# 2. 安装依赖
pip install -r backend/requirements.txt

# 3. 初始化数据（可选，FastAPI 启动时会自动建表 + 种子数据）
python -c "from backend.app.main import app; print('OK')"

# 4. 启动开发服务器
uvicorn backend.app.main:app --reload --port 8000

# 5. 打开浏览器
#    前端:   http://localhost:8000
#    API文档: http://localhost:8000/docs
```

---

## 🔐 默认管理员账号

| 手机号 | 密码 | 角色 |
|--------|------|------|
| `13800000000` | `admin123` | 管理员 |

> ⚠️ **生产环境请务必修改**：环境变量 `DEFAULT_ADMIN_PHONE` / `DEFAULT_ADMIN_PASSWORD` 或修改 `backend/app/config.py`

---

## 📡 API 接口一览

启动后访问 `http://localhost:8000/docs` 查看交互式 Swagger 文档。

| 模块 | 方法 | 路径 | 权限 | 说明 |
|------|------|------|------|------|
| Auth | POST | `/api/auth/register` | 公开 | 注册 |
| Auth | POST | `/api/auth/login` | 公开 | 登录 |
| Auth | GET | `/api/auth/me` | 登录 | 当前用户 |
| Pets | GET/POST | `/api/pets` | 登录 | 列表/新增 |
| Pets | GET/PUT/DELETE | `/api/pets/{id}` | 登录 | 详情/修改/删除 |
| Services | GET | `/api/services` | 公开 | 服务列表 |
| Services | POST/PUT/DELETE | `/api/services/{id}` | 管理员 | 服务管理 |
| Bookings | GET/POST | `/api/bookings` | 登录 | 我的预约/新建 |
| Bookings | DELETE | `/api/bookings/{id}` | 登录 | 取消预约 |
| Bookings | PATCH | `/api/bookings/{id}/status` | 管理员 | 修改状态 |
| Bookings | GET | `/api/admin/bookings` | 管理员 | 全部预约 |

---

## 🧪 运行测试

```bash
# 安装测试依赖（已包含在 requirements.txt）
pip install pytest httpx

# 运行测试
pytest test_backend.py -v
```

测试覆盖：注册/登录、宠物 CRUD、预约生命周期、管理员权限校验、401/403 错误响应。

---

## ⚙️ 配置微调

编辑 `backend/app/config.py` 或设置环境变量：

| 变量 | 默认值 | 说明 |
|------|--------|------|
| `SECRET_KEY` | `change-this...` | JWT 签名密钥，**生产必须修改** |
| `JWT_EXPIRE_DAYS` | `7` | Token 过期天数 |
| `CORS_ORIGINS` | `*` | 跨域白名单，生产改为具体域名 |
| `DEFAULT_ADMIN_PHONE` | `13800000000` | 初始管理员手机号 |
| `DEFAULT_ADMIN_PASSWORD` | `admin123` | 初始管理员密码 |

### 修改默认管理员

```bash
# 方法1: 环境变量
export DEFAULT_ADMIN_PHONE=13712345678
export DEFAULT_ADMIN_PASSWORD=mypassword

# 方法2: 直接修改 config.py 中的 Settings 类
```

### 添加/修改服务项目

- **通过 API**：使用 Swagger 文档 `/docs` 或 curl 调用 `POST /api/services`
- **通过种子数据**：修改 `backend/app/seed.py` 中的 `default_services` 列表

### 扩展数据库字段

1. 在 `backend/app/models.py` 中给对应模型添加列
2. 在 `backend/app/schemas.py` 中添加对应的 Pydantic 字段
3. 删除 `data/pet_care.db` 让应用重新建表（注意数据会丢失）

---

## 🐳 Docker 架构

```
Browser → Nginx (:80)
            ├── /          → 静态文件 (index.html / css / js)
            └── /api/*     → 反向代理 → FastAPI (:8000)
                                          └── SQLite (data/pet_care.db)
```

- 数据持久化：`./data/` 挂载到容器，SQLite 文件不会因容器重启丢失
- 首次启动自动建表 + 种子数据（管理员 + 6 项默认服务）

---

## 📝 常见问题

**Q: 前端页面能打开但 API 返回 404？**
A: 检查是否通过 Nginx 代理访问（`localhost:80`），直接访问 `localhost:8000` 时前端和 API 都在同一端口。

**Q: 如何重置数据库？**
A: 删除 `data/pet_care.db` 文件后重启服务即可自动重建。

**Q: 如何备份数据？**
A: 直接复制 `data/pet_care.db` 文件即可，SQLite 是单文件数据库。

**Q: 生产环境建议？**
A: 将 `SECRET_KEY` 改为随机字符串、`CORS_ORIGINS` 改为具体域名、考虑换用 PostgreSQL。
