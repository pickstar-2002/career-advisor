# 择业顾问 - AI Career Advisor

基于魔珐星云具身驱动SDK构建的AI择业顾问，通过3D数字人为用户提供职业规划咨询和模拟面试辅导服务。

## 项目信息

| 项目 | 内容 |
|------|------|
| 项目名称 | 择业顾问 |
| 赛道 | AI 实时交互教育赛道 |
| 方向 | 择业顾问：分析职业路径，提供模拟面试辅导 |

## 技术栈

### 前端
- React 18.x + TypeScript
- Vite 5.x
- Zustand (状态管理)
- TailwindCSS
- 魔珐星云具身驱动SDK v0.1.0-alpha.72

### 后端
- Node.js + Express
- TypeScript
- 魔搭社区 AI (ModelScope)
  - Chat: Qwen/Qwen3-VL-235B-A22B-Instruct
  - Embedding: Qwen/Qwen3-Embedding-8B

## 功能特性

- 🤖 **3D数字人交互** - 魔珐星云具身驱动SDK
- 💬 **智能对话** - 基于魔搭AI大模型的流式对话
- 📚 **知识库管理** - 支持上传txt/md/pdf/docx文件
- 🔍 **RAG增强** - 向量检索增强生成
- 🔐 **密钥管理** - localStorage存储 + 内置测试密钥
- 🔌 **手动控制** - 手动连接/断开数字人

## 安装与运行

### 1. 安装依赖

```bash
npm install
```

### 2. 配置环境变量

复制 `.env.example` 为 `.env` 并配置密钥：

```bash
# 后端 API Keys（用于自动加载知识库）
MODELSCOPE_API_KEY=your_modelscope_key
AVATAR_APP_ID=your_avatar_app_id
AVATAR_APP_SECRET=your_avatar_app_secret

# 前端测试密钥（可选，用户可自己配置）
VITE_TEST_MODELSCOPE_API_KEY=your_modelscope_key
VITE_TEST_AVATAR_APP_ID=your_avatar_app_id
VITE_TEST_AVATAR_APP_SECRET=your_avatar_app_secret
```

**获取密钥：**
- 魔搭社区 API Key: https://modelscope.cn/my/myaccesstoken
- 数字人 App ID/Secret: 在魔珐星云控制台创建应用获取

### 3. 启动开发服务器

```bash
npm run dev
```

这将同时启动：
- 前端开发服务器 (http://localhost:5173)
- 后端API服务器 (http://localhost:3001)

## 使用说明

### 首次使用

1. **启动服务器** - 后端会自动加载内置知识库数据
2. **配置密钥** - 选择"使用内置测试密钥"或输入自己的密钥：
   - **魔搭社区 API Key** - 用于AI对话和向量化
   - **数字人 App ID / App Secret** - 用于3D数字人驱动

### 知识库引用

AI 回复会显示知识库引用来源：
- 点击 "📚 参考了 N 个知识库来源" 展开详情
- 显示文件名、分类、相似度、内容摘要
- 如果知识库为空或没有相关内容，则不显示引用

### 数字人控制

1. 点击"连接数字人"按钮连接3D数字人
2. 连接成功后，数字人会响应对话
3. 点击"断开连接"可以断开数字人

### 知识库上传

1. 切换到"知识库"标签
2. 点击"上传文件"
3. 选择文件并设置分类
4. 支持格式：.txt, .md, .pdf, .docx

## 项目结构

```
career-advisor/
├── src/
│   ├── client/          # 前端代码
│   │   ├── components/  # React组件
│   │   ├── store/       # Zustand状态管理
│   │   ├── services/    # 前端服务
│   │   ├── App.tsx      # 主应用
│   │   └── main.tsx     # 入口
│   └── server/          # 后端代码
│       ├── routes/      # API路由
│       ├── services/    # 后端服务
│       ├── middleware/  # 中间件
│       └── app.ts       # Express入口
├── data/
│   └── knowledge/       # 知识库数据
├── package.json
└── vite.config.ts
```

## API接口

### 对话接口

- `POST /api/chat/send` - 发送对话消息
- `POST /api/chat/stream` - 流式对话

### 知识库接口

- `POST /api/knowledge/upload` - 上传知识库文件
- `GET /api/knowledge/stats` - 获取知识库统计
- `DELETE /api/knowledge/:id` - 删除文档
- `DELETE /api/knowledge/clear` - 清空知识库

## 开发文档

详细的开发文档请参考 [claude.md](./claude.md)

## 注意事项

1. 密钥仅存储在浏览器localStorage中，不会上传到服务器
2. 首次运行需要安装依赖 `npm install`
3. 如需使用PDF/DOCX文件上传功能，需确保安装了相关依赖

## License

MIT
