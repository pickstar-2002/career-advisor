# 择业顾问 - 开发文档

## 文档信息

| 项目 | 内容 |
|------|------|
| 项目名称 | 择业顾问 |
| 赛道 | AI 实时交互教育赛道 |
| 方向 | 择业顾问：分析职业路径，提供模拟面试辅导 |
| 文档版本 | v1.0 |
| 创建日期 | 2025-12-31 |
| 开发周期 | 14天 |

---

## 目录

1. [项目进度](#项目进度)
2. [项目简介](#项目简介)
3. [技术栈](#技术栈)
4. [技术架构](#技术架构)
5. [目录结构](#目录结构)
6. [环境配置](#环境配置)
7. [密钥管理方案](#密钥管理方案)
8. [后端开发](#后端开发)
9. [前端开发](#前端开发)
10. [知识库构建](#知识库构建)
11. [部署说明](#部署说明)
12. [API接口文档](#api接口文档)

---

## 项目进度

### 待完成 📋

| 任务 | 优先级 | 说明 |
|------|--------|------|
| 项目结构搭建 | P0 | 创建client/server/shared目录结构 |
| 配置文件 | P0 | package.json, tsconfig.json, vite.config.ts |
| 前端代码 | P0 | React + TypeScript 组件和服务 |
| 后端代码 | P0 | Express + TypeScript 路由和服务 |
| SDK控制器 | P0 | AvatarController.ts (支持手动连接/断开) |
| 数字人容器 | P0 | AvatarContainer.tsx |
| 状态管理 | P1 | chatStore.ts (Zustand) |
| 对话服务 | P1 | chatService.ts (前后端) |
| 魔搭AI服务 | P1 | modelscopeService.ts |
| RAG服务 | P2 | ragService.ts (内存存储版) |
| 知识库数据 | P2 | careers.json, industries.json, interview.json |
| 密钥管理 | P0 | localStorage存储 + 内置测试密钥 |

---

## 项目简介

### 项目描述

基于魔珐星云具身驱动SDK构建的AI择业顾问，通过3D数字人为用户提供职业规划咨询和模拟面试辅导服务。

### 核心功能

| 模块 | 功能描述 |
|------|----------|
| 职业路径分析 | 根据用户背景分析适合的职业方向和发展路径 |
| 行业趋势解读 | 提供各行业的发展趋势和就业前景分析 |
| 模拟面试 | 提供常见面试问题并进行模拟面试练习 |
| 简历优化建议 | 分析简历并提供优化建议 |
| 职业技能评估 | 评估用户现有技能，提供学习建议 |

### 技术亮点

- 魔珐星云3D数字人驱动
- 魔搭社区AI大模型接入
- RAG知识库增强
- 流式对话响应
- 语音/文字双模态交互
- **手动控制数字人连接/断开**
- **localStorage密钥存储 + 内置测试密钥**

---

## 技术栈

### 前端技术栈

```yaml
框架: React 18.x + TypeScript
构建工具: Vite 5.x
状态管理: Zustand
样式方案: TailwindCSS
HTTP客户端: Axios
语音识别: Web Speech API
其他:
  - react-use: React Hooks 工具库
  - dayjs: 日期处理
```

### 后端技术栈

```yaml
运行环境: Node.js 18.x
框架: Express + TypeScript
AI服务: 魔搭社区 (ModelScope)
  - 对话模型: Qwen/Qwen3-VL-235B-A22B-Instruct
  - 嵌入模型: Qwen/Qwen3-Embedding-8B
向量存储: 内存向量存储 (支持持久化到JSON)
知识库处理:
  - 文件解析: txt, md, pdf, docx
  - 文本分块: 智能分段
  - 向量化: 魔搭Qwen3-Embedding-8B
其他:
  - cors: 跨域处理
  - dotenv: 环境变量
  - multer: 文件上传
  - pdf-parse: PDF解析
  - mammoth: DOCX解析
```

### 具身驱动SDK

```yaml
SDK名称: 魔珐星云具身驱动SDK
版本: 0.1.0-alpha.72 (最新版)
接入方式: JavaScript CDN
```

---

## 技术架构

### 系统架构图

```
┌────────────────────────────────────────────────────────────────────┐
│                          客户端层 (Browser)                         │
├────────────────────────────────────────────────────────────────────┤
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐             │
│  │  React UI    │  │  星云SDK层   │  │  状态管理    │             │
│  │              │  │              │  │  (Zustand)   │             │
│  │ - 对话界面   │◄─┤ - 3D数字人   │◄─┤              │             │
│  │ - 语音输入   │  │ - 手动控制   │  │ - 对话历史   │             │
│  │ - 密钥管理   │  │ - 动作控制   │  │ - 密钥存储   │             │
│  └──────────────┘  └──────────────┘  └──────────────┘             │
└────────────────────────────────────────────────────────────────────┘
                                  │
                                  │ HTTP/WebSocket
                                  ▼
┌────────────────────────────────────────────────────────────────────┐
│                          服务端层 (Node.js)                         │
├────────────────────────────────────────────────────────────────────┤
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐             │
│  │  API服务     │  │  AI服务      │  │  RAG服务     │             │
│  │  (Express)   │  │  (魔搭)      │  │  (内存存储)  │             │
│  │              │  │              │  │              │             │
│  │ - /chat      │─►│ - 对话生成   │◄─│ - 知识检索   │             │
│  │ - /interview │  │ - 流式响应   │  │ - 向量匹配   │             │
│  │ - /career    │  │              │  │              │             │
│  └──────────────┘  └──────────────┘  └──────────────┘             │
└────────────────────────────────────────────────────────────────────┘
                                  │
                                  ▼
┌────────────────────────────────────────────────────────────────────┐
│                          数据存储层                                 │
├────────────────────────────────────────────────────────────────────┤
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐             │
│  │  内存存储     │  │  文件系统     │  │  localStorage │             │
│  │  (知识库)    │  │  (知识库)    │  │  (用户密钥)   │             │
│  └──────────────┘  └──────────────┘  └──────────────┘             │
└────────────────────────────────────────────────────────────────────┘
```

### 数据流图

```
用户输入密钥
    │
    ▼
┌─────────┐     ┌─────────────┐
│ 密钥设置 │────►│ localStorage│
└─────────┘     └─────────────┘
                      │
                      ▼
            ┌─────────────────┐
            │ 手动连接数字人   │
            └────────┬────────┘
                     │
                     ▼
┌─────────┐     ┌─────────────┐
│ 用户输入 │────►│ 前端UI      │
└─────────┘     └──────┬──────┘
                       │ 1. 发送消息到后端
                       ▼
              ┌─────────────┐
              │  后端API    │
              └──────┬──────┘
                       │ 2. 检索相关知识
                       ▼
              ┌─────────────┐     ┌──────────────┐
              │  RAG服务    │────►│ 知识库       │
              └──────┬──────┘     └──────────────┘
                       │ 3. 构建提示词
                       ▼
              ┌─────────────┐     ┌──────────────┐
              │  魔搭AI     │────►│ 大模型       │
              └──────┬──────┘     └──────────────┘
                       │ 4. 流式返回响应
                       ▼
              ┌─────────────┐
              │  前端UI     │───► 星云SDK驱动数字人说话
              └─────────────┘
                       │
                       ▼
              ┌─────────────┐
              │ 手动断开连接 │
              └─────────────┘
```

---

## 数字人实时说话 + AI回复富文本流式输出

### 整体架构流程

```
用户输入 → 后端AI流式生成 → 前端SSE接收 → [UI渲染 + 数字人说话并行]
```

### 核心实现文件

| 文件 | 功能 |
|------|------|
| `src/client/components/Avatar/AvatarController.ts` | 数字人流式说话控制器 |
| `src/client/services/chatService.ts` | 前端SSE流式请求 |
| `src/client/store/chatStore.ts` | 聊天状态管理 |
| `src/client/App.tsx` | 核心整合逻辑：UI + 数字人并行 |

### 1. 数字人流式说话控制器

**文件**: `src/client/components/Avatar/AvatarController.ts`

```typescript
export class AvatarController {
  /**
   * 流式说话 - 实时逐段说话
   * @param text 文本片段
   * @param isStart 是否开始标记
   * @param isEnd 是否结束标记
   */
  speakStream(text: string, isStart: boolean = false, isEnd: boolean = false): void {
    if (!this.isConnected) return;
    // 调用SDK的speak方法
    this.sdk?.speak(text, isStart, isEnd);
  }

  /**
   * 结束流式说话
   */
  endStream(): void {
    if (!this.isConnected) return;
    // 发送空内容标记结束
    this.speak({ text: '', isStart: false, isEnd: true });
  }
}
```

### 2. 前端SSE流式请求

**文件**: `src/client/services/chatService.ts`

```typescript
/**
 * 流式发送对话消息 (SSE)
 */
export async function sendMessageStream(
  request: ChatRequest,
  onChunk: (chunk: string) => void,      // 每收到一个文本块触发
  onComplete: (sources?: any[]) => void,  // 完成时触发
  onError: (error: string) => void        // 错误时触发
): Promise<void> {
  const response = await fetch(`${API_BASE}/chat/stream`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request)
  });

  const reader = response.body?.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() || '';

    for (const line of lines) {
      if (line.startsWith('data: ')) {
        const parsed = JSON.parse(line.slice(6));

        if (parsed.type === 'content') {
          // 触发文本块回调
          onChunk(parsed.data);
        } else if (parsed.type === 'end') {
          onComplete(parsed.data?.sources);
        }
      }
    }
  }
}
```

### 3. 聊天状态管理

**文件**: `src/client/store/chatStore.ts`

```typescript
interface ChatState {
  messages: Message[];        // 历史消息
  currentResponse: string;    // 当前流式响应（累积）
  currentSources: SourceItem[]; // 当前知识库引用
  isProcessing: boolean;

  appendCurrentResponse: (text: string) => void;  // 追加文本块
  setCurrentResponse: (response: string) => void; // 设置响应
  setCurrentSources: (sources: SourceItem[]) => void; // 设置引用
}

export const useChatStore = create<ChatState>()((set, get) => ({
  currentResponse: '',

  appendCurrentResponse: (text) =>
    set((state) => ({
      currentResponse: state.currentResponse + text  // 累积追加
    })),
  // ...
}));
```

### 4. 富文本消息格式化

**文件**: `src/client/App.tsx`

```typescript
/**
 * 富文本格式化 - 支持**粗体**等标记
 */
const formatContent = (content: string) => {
  return content
    .split('\n')
    .map((line, i) => {
      // 将 **文本** 转换为 <strong>标签
      line = line.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
      // 将 *文本* 转换为 <em>标签
      line = line.replace(/\*([^*]+)\*/g, '<em>$1</em>');
      // 将 `代码` 转换为 <code>标签
      line = line.replace(/`([^`]+)`/g, '<code class="bg-white/20 px-1 rounded">$1</code>');
      return (
        <p key={i} dangerouslySetInnerHTML={{ __html: line || '&nbsp;' }} />
      );
    });
};
```

### 5. 核心整合逻辑：UI + 数字人并行

**文件**: `src/client/App.tsx` (关键部分)

```typescript
const handleSendMessage = async (text: string) => {
  addMessage({ role: 'user', content: text });
  setProcessing(true);
  setCurrentResponse('');

  // 流式说话状态追踪
  let isFirstChunk = true;       // 标记是否第一段
  let speakingBuffer = '';        // 数字人说话缓冲区

  await chatService.sendMessageStream(
    { message: text, conversationHistory: history, apiKey: apiKey },

    // ==================== onChunk: 每收到文本块 ====================
    (chunk: string) => {
      // 1. 更新UI显示
      appendCurrentResponse(chunk);

      // 2. 数字人说话 - 智能分段策略
      if (controllerRef.current) {
        speakingBuffer += chunk;

        // 分段条件：
        // - 累积长度 >= 15 字符
        // - 或遇到标点符号
        if (speakingBuffer.length >= 15 || /[。！？，、；：.!?,:;]/.test(chunk)) {
          controllerRef.current.speakStream(
            speakingBuffer,      // 文本片段
            isFirstChunk,        // 首段标记
            false                // 非结束
          );
          speakingBuffer = '';
          isFirstChunk = false;
        }
      }
    },

    // ==================== onComplete: 流式完成 ====================
    (sources?: any[]) => {
      // 发送剩余内容给数字人
      if (controllerRef.current && speakingBuffer) {
        controllerRef.current.speakStream(speakingBuffer, isFirstChunk, true);
      } else {
        controllerRef.current?.endStream();
      }

      // 保存到历史消息
      addMessage({
        role: 'assistant',
        content: useChatStore.getState().currentResponse,
        sources: sources
      });

      setCurrentResponse('');
      setProcessing(false);
    },

    // ==================== onError: 错误处理 ====================
    (error: string) => {
      addMessage({ role: 'assistant', content: `错误：${error}` });
      setProcessing(false);
    }
  );
};
```

### 关键技术点总结

| 技术 | 实现方式 |
|------|----------|
| SSE流式接收 | fetch + ReadableStream + TextDecoder |
| 富文本渲染 | dangerouslySetInnerHTML + 正则替换 **bold** |
| 打字机效果 | 实时累积 + 光标 animate-pulse |
| 数字人流式说话 | 缓冲区积累到标点/长度触发 |
| 并行处理 | UI更新和数字人说话在同一回调中触发 |
| 知识库引用 | sources 数据随消息关联展示 |

### 数据流向图

```
┌─────────────────────────────────────────────────────────────┐
│                    handleSendMessage                        │
└─────────────────────┬───────────────────────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────────────────┐
│              chatService.sendMessageStream                  │
│         (SSE流式接收后端AI响应)                              │
└─────────────────────┬───────────────────────────────────────┘
                      │
                      ▼
           ┌────────────┴────────────┐
           │   onChunk 回调          │
           └────────────┬────────────┘
                        │
           ┌────────────┴────────────┐
           │                         │
           ▼                         ▼
┌──────────────────┐    ┌──────────────────┐
│ UI更新           │    │ 数字人说话       │
│ appendCurrent   │    │ speakStream()    │
│ Response(chunk) │    │ 智能分段发送     │
└──────────────────┘    └──────────────────┘
           │                         │
           └────────────┬────────────┘
                        │
                        ▼
           ┌────────────────────────┐
           │   onComplete           │
           │   - 保存消息到历史      │
           │   - 数字人结束流       │
           │   - 清理状态           │
           └────────────────────────┘
```

---

## 目录结构

```
career-advisor/
├── src/                         # 源代码目录
│   ├── client/                  # 前端代码 (React + TypeScript)
│   │   ├── components/
│   │   │   ├── Avatar/
│   │   │   │   ├── AvatarController.ts      # SDK控制器(支持手动连接/断开)
│   │   │   │   └── AvatarContainer.tsx      # 数字人容器
│   │   │   ├── Chat/
│   │   │   │   ├── ChatInput.tsx            # 输入框组件
│   │   │   │   └── ChatMessage.tsx          # 消息组件
│   │   │   ├── KeyConfig/
│   │   │   │   └── KeyConfigModal.tsx       # 密钥配置弹窗
│   │   │   ├── Knowledge/
│   │   │   │   ├── KnowledgeUpload.tsx      # 知识库上传组件
│   │   │   │   └── KnowledgeManager.tsx     # 知识库管理组件
│   │   │   └── Career/
│   │   │       ├── CareerPath.tsx           # 职业路径分析
│   │   │       └── InterviewSimulation.tsx  # 模拟面试
│   │   ├── store/
│   │   │   ├── chatStore.ts                  # 对话状态管理
│   │   │   └── keyStore.ts                   # 密钥状态管理
│   │   ├── services/
│   │   │   ├── chatService.ts                # 前端API服务
│   │   │   └── keyStorageService.ts          # 密钥存储服务
│   │   ├── utils/
│   │   │   ├── testKeys.ts                   # 内置测试密钥
│   │   │   └── constants.ts                  # 常量定义
│   │   ├── App.tsx                           # 主应用组件
│   │   └── main.tsx                          # 入口文件
│   │
│   ├── server/                 # 后端代码 (Node.js + TypeScript)
│   │   ├── routes/
│   │   │   ├── chat.routes.ts                # 对话路由
│   │   │   ├── knowledge.routes.ts           # 知识库管理路由
│   │   │   ├── interview.routes.ts           # 面试路由
│   │   │   └── career.routes.ts              # 职业分析路由
│   │   ├── services/
│   │   │   ├── chatService.ts                # 对话处理服务
│   │   │   ├── modelscopeService.ts          # 魔搭AI服务 (Embedding + Chat)
│   │   │   ├── vectorStoreService.ts         # 向量存储服务
│   │   │   ├── knowledgeUploadService.ts     # 知识库上传处理服务
│   │   │   └── ragService.ts                 # RAG检索服务
│   │   ├── middleware/
│   │   │   └── error.middleware.ts           # 错误处理
│   │   └── app.ts                            # Express应用入口
│   │
│   └── shared/                 # 共享代码
│       ├── types/           # 共享类型定义
│       └── utils/           # 共享工具函数
│
├── data/                        # 数据目录
│   ├── knowledge/             # 初始知识库数据
│   │   ├── careers.json                   # 职业信息
│   │   ├── industries.json                # 行业信息
│   │   ├── interview.json                 # 面试问题库
│   │   └── skills.json                    # 技能要求
│   ├── uploads/               # 用户上传的文件
│   └── vectors.json            # 向量存储持久化文件
│
├── public/                     # 静态资源
├── package.json                # 项目配置
├── vite.config.ts             # Vite配置
├── tsconfig.json              # TypeScript配置 (前端)
├── tsconfig.server.json       # TypeScript配置 (后端)
└── README.md                   # 项目说明
```

---

## 环境配置

### 前端环境配置

```bash
# 创建前端项目
npm create vite@latest . -- --template react-ts
npm install

# 安装依赖
npm install zustand axios
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
```

**vite.config.ts**
```typescript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true
      }
    }
  }
})
```

### 后端环境配置

```bash
# 安装依赖
npm install express cors dotenv
npm install @modelscope/sdk
npm install -D typescript @types/node @types/express tsx nodemon
```

---

## 密钥管理方案

### 设计说明

1. **localStorage存储**: 用户密钥存储在浏览器localStorage中
2. **内置测试密钥**: 提供默认测试密钥供快速体验
3. **手动切换**: 用户可以随时切换使用自己的密钥或测试密钥
4. **安全提示**: 明确告知用户密钥仅存储在本地

### 密钥存储服务

**src/client/services/keyStorageService.ts**
```typescript
const KEYS_STORAGE_KEY = 'career_advisor_keys';
const USE_TEST_KEY = 'career_advisor_use_test';

export interface ApiKeys {
  modelscopeApiKey: string;
  avatarAppId: string;
  avatarAppSecret: string;
}

// 内置测试密钥 (由开发者提供)
export const TEST_KEYS: ApiKeys = {
  modelscopeApiKey: '', // 从环境变量或配置文件读取
  avatarAppId: '',     // 从环境变量或配置文件读取
  avatarAppSecret: ''  // 从环境变量或配置文件读取
};

/**
 * 密钥存储服务
 */
export class KeyStorageService {
  /**
   * 保存用户密钥到localStorage
   */
  static saveKeys(keys: Partial<ApiKeys>): void {
    const existingKeys = this.getKeys();
    const newKeys = { ...existingKeys, ...keys };
    localStorage.setItem(KEYS_STORAGE_KEY, JSON.stringify(newKeys));
  }

  /**
   * 从localStorage获取密钥
   */
  static getKeys(): Partial<ApiKeys> {
    const stored = localStorage.getItem(KEYS_STORAGE_KEY);
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch {
        return {};
      }
    }
    return {};
  }

  /**
   * 获取当前使用的密钥 (用户密钥或测试密钥)
   */
  static getCurrentKeys(): ApiKeys {
    const useTest = localStorage.getItem(USE_TEST_KEY) === 'true';

    if (useTest) {
      return TEST_KEYS;
    }

    const userKeys = this.getKeys();
    return {
      modelscopeApiKey: userKeys.modelscopeApiKey || TEST_KEYS.modelscopeApiKey,
      avatarAppId: userKeys.avatarAppId || TEST_KEYS.avatarAppId,
      avatarAppSecret: userKeys.avatarAppSecret || TEST_KEYS.avatarAppSecret
    };
  }

  /**
   * 设置是否使用测试密钥
   */
  static setUseTest(useTest: boolean): void {
    localStorage.setItem(USE_TEST_KEY, String(useTest));
  }

  /**
   * 检查是否使用测试密钥
   */
  static isUsingTest(): boolean {
    return localStorage.getItem(USE_TEST_KEY) === 'true';
  }

  /**
   * 清除存储的密钥
   */
  static clearKeys(): void {
    localStorage.removeItem(KEYS_STORAGE_KEY);
  }

  /**
   * 验证密钥是否完整
   */
  static validateKeys(keys: Partial<ApiKeys>): { valid: boolean; missing: string[] } {
    const required: (keyof ApiKeys)[] = ['modelscopeApiKey', 'avatarAppId', 'avatarAppSecret'];
    const missing: string[] = [];

    for (const key of required) {
      if (!keys[key] || keys[key].trim() === '') {
        missing.push(key);
      }
    }

    return {
      valid: missing.length === 0,
      missing
    };
  }
}

export default KeyStorageService;
```

### 密钥状态管理

**src/client/store/keyStore.ts**
```typescript
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { KeyStorageService, ApiKeys } from '../services/keyStorageService';

interface KeyState {
  keys: Partial<ApiKeys>;
  useTestKeys: boolean;
  isConfigured: boolean;

  setKeys: (keys: Partial<ApiKeys>) => void;
  setUseTestKeys: (useTest: boolean) => void;
  getCurrentKeys: () => ApiKeys;
  validateKeys: () => { valid: boolean; missing: string[] };
  clearKeys: () => void;
}

export const useKeyStore = create<KeyState>()(
  persist(
    (set, get) => ({
      keys: {},
      useTestKeys: false,
      isConfigured: false,

      setKeys: (keys) => {
        KeyStorageService.saveKeys(keys);
        set({ keys: { ...get().keys, ...keys } });
        // 检查是否已配置完整
        const currentKeys = KeyStorageService.getCurrentKeys();
        const validation = KeyStorageService.validateKeys(currentKeys);
        set({ isConfigured: validation.valid });
      },

      setUseTestKeys: (useTest) => {
        KeyStorageService.setUseTest(useTest);
        set({ useTestKeys: useTest });
        const currentKeys = KeyStorageService.getCurrentKeys();
        const validation = KeyStorageService.validateKeys(currentKeys);
        set({ isConfigured: validation.valid });
      },

      getCurrentKeys: () => {
        return KeyStorageService.getCurrentKeys();
      },

      validateKeys: () => {
        const currentKeys = KeyStorageService.getCurrentKeys();
        return KeyStorageService.validateKeys(currentKeys);
      },

      clearKeys: () => {
        KeyStorageService.clearKeys();
        set({ keys: {}, isConfigured: false });
      }
    }),
    {
      name: 'key-storage',
      partialize: (state) => ({
        keys: state.keys,
        useTestKeys: state.useTestKeys,
        isConfigured: state.isConfigured
      })
    }
  )
);
```

---

## 后端开发

### Express应用入口

**src/server/app.ts**
```typescript
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

// 路由
import chatRoutes from './routes/chat.routes';
import interviewRoutes from './routes/interview.routes';
import careerRoutes from './routes/career.routes';

// 中间件
import { errorHandler } from './middleware/error.middleware';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// 中间件
app.use(cors());
app.use(express.json());

// 路由
app.use('/api/chat', chatRoutes);
app.use('/api/interview', interviewRoutes);
app.use('/api/career', careerRoutes);

// 健康检查
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// 错误处理
app.use(errorHandler);

// 启动服务
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

export default app;
```

### 魔搭AI模型连接实现

使用 **OpenAI SDK** 连接魔搭社区兼容 API，支持两个模型：

| 模型 | 用途 | 说明 |
|------|------|------|
| Qwen/Qwen3-Embedding-8B | 向量化 | 将文本转换为向量，用于语义检索 |
| Qwen/Qwen3-VL-235B-A22B-Instruct | 对话 | 多模态对话模型，支持图片理解 |

**src/server/services/modelscopeService.ts**
```typescript
import OpenAI from 'openai';

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string | Array<{ type: string; text?: string; image_url?: { url: string } }>;
}

export interface ChatStreamOptions {
  messages: ChatMessage[];
  temperature?: number;
  maxTokens?: number;
}

export class ModelScopeService {
  private client: OpenAI;
  private embeddingModel: string = 'Qwen/Qwen3-Embedding-8B';
  private chatModel: string = 'Qwen/Qwen3-VL-235B-A22B-Instruct';

  constructor(apiKey: string) {
    // 使用 OpenAI 兼容 API 连接魔搭社区
    this.client = new OpenAI({
      apiKey: apiKey,
      baseURL: 'https://api-inference.modelscope.cn/v1'
    });
  }

  /**
   * 流式对话 (使用 Qwen3-VL-235B-A22B-Instruct)
   */
  async *chatStream(options: ChatStreamOptions): AsyncGenerator<string> {
    const stream = await this.client.chat.completions.create({
      model: this.chatModel,
      messages: options.messages as any,
      temperature: options.temperature || 0.7,
      max_tokens: options.maxTokens || 2000,
      stream: true
    });

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content;
      if (content) {
        yield content;
      }
    }
  }

  /**
   * 图片理解对话（多模态）
   */
  async chatWithImage(imageUrl: string, question: string): Promise<string> {
    const messages: ChatMessage[] = [{
      role: 'user',
      content: [
        { type: 'text', text: question },
        { type: 'image_url', image_url: { url: imageUrl } }
      ]
    }];

    return await this.chat({ messages });
  }

  /**
   * 生成文本向量 (使用 Qwen3-Embedding-8B)
   */
  async generateEmbedding(text: string): Promise<number[]> {
    const response = await this.client.embeddings.create({
      model: this.embeddingModel,
      input: text,
      encoding_format: 'float'
    });

    return Array.from(response.data[0].embedding);
  }

  /**
   * 批量生成文本向量
   */
  async generateEmbeddingsBatch(texts: string[]): Promise<number[][]> {
    const embeddings: number[][] = [];
    for (const text of texts) {
      const embedding = await this.generateEmbedding(text);
      embeddings.push(embedding);
    }
    return embeddings;
  }
}
```

### 两个模型的协作流程

```
用户提问
    │
    ▼
┌─────────────────────────────────────────┐
│  Qwen3-Embedding-8B                     │
│  (将问题向量化)                          │
└─────────────────┬───────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────┐
│  向量相似度检索                          │
│  (从知识库召回相关片段)                  │
└─────────────────┬───────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────┐
│  Qwen3-VL-235B-A22B-Instruct           │
│  (基于检索结果生成回答)                  │
└─────────────────────────────────────────┘
```

### 关键配置

| 配置项 | 值 |
|--------|-----|
| Base URL | https://api-inference.modelscope.cn/v1 |
| Embedding模型 | Qwen/Qwen3-Embedding-8B |
| Chat模型 | Qwen/Qwen3-VL-235B-A22B-Instruct |
| SDK | openai (兼容库) |

### 向量存储服务 (内存版，支持持久化)

**src/server/services/vectorStoreService.ts**
```typescript
import * as fs from 'fs';
import * as path from 'path';

export class VectorStoreService {
  private documents: Map<string, VectorDocument> = new Map();
  private storagePath: string;

  constructor(storagePath?: string) {
    this.storagePath = storagePath || path.join(process.cwd(), 'data', 'vectors.json');
    this.loadFromFile();
  }

  /**
   * 使用 embedding 向量搜索相似文档
   */
  searchWithEmbedding(queryEmbedding: number[], topK: number = 5): SearchResult[] {
    const results: SearchResult[] = [];
    for (const [id, doc] of this.documents) {
      const score = this.cosineSimilarity(queryEmbedding, doc.embedding);
      results.push({ document: doc, score });
    }
    results.sort((a, b) => b.score - a.score);
    return results.slice(0, topK);
  }

  // ... 其他方法
}
```

### RAG服务 (使用新模型)

**src/server/services/ragService.ts**
```typescript
import { getVectorStore } from './vectorStoreService';
import { ModelScopeService } from './modelscopeService';

export class RAGService {
  private vectorStore = getVectorStore();

  /**
   * 构建RAG上下文
   */
  async buildRAGContext(query: string, apiKey: string, topK: number = 3): Promise<string> {
    // 创建 AI 服务实例用于向量化
    const aiService = new ModelScopeService(apiKey);

    // 1. 使用 Qwen3-Embedding-8B 将查询向量化
    const queryEmbedding = await aiService.generateEmbedding(query);

    // 2. 向量相似度检索
    const searchResults = await this.vectorStore.searchWithEmbedding(queryEmbedding, topK);

    if (searchResults.length === 0) {
      return '';
    }

    // 3. 构建上下文
    let context = '参考知识库内容：\n\n';
    searchResults.forEach((result, index) => {
      context += `[来源${index + 1}] ${result.document.content}\n`;
    });

    return context;
  }
}
```

### 对话服务 (整合新模型)

**src/server/services/chatService.ts**
```typescript
import { ModelScopeService } from './modelscopeService';
import ragService from './ragService';

export class ChatService {
  private systemPrompt = `你是一个专业的择业顾问...`;

  /**
   * 流式处理对话（带RAG）
   */
  async *processChatStream(request: ChatRequest): AsyncGenerator<string> {
    const { message, conversationHistory = [], apiKey } = request;

    // 创建 AI 服务实例
    const aiService = new ModelScopeService(apiKey);

    // 1. RAG 检索（使用 Qwen3-Embedding-8B）
    const ragContext = await ragService.buildRAGContext(message, apiKey);

    // 2. 构建消息列表
    const messages = [
      { role: 'system', content: this.systemPrompt + (ragContext || '') },
      ...conversationHistory,
      { role: 'user', content: message }
    ];

    // 3. 流式生成回复（使用 Qwen3-VL-235B-A22B-Instruct）
    const stream = aiService.chatStream({ messages });
    for await (const chunk of stream) {
      yield chunk;
    }
  }
}
```

### 知识库上传处理服务

**src/server/services/knowledgeUploadService.ts**
```typescript
import * as fs from 'fs';
import * as path from 'path';
import { v4 as uuidv4 } from 'uuid';

export interface ChunkInfo {
  content: string;
  chunkIndex: number;
  metadata: any;
}

/**
 * 知识库上传处理服务
 */
export class KnowledgeUploadService {
  private uploadDir: string;
  private maxChunkSize: number = 500; // 每块最大字符数
  private chunkOverlap: number = 50;  // 块之间重叠字符数

  constructor(uploadDir?: string) {
    this.uploadDir = uploadDir || path.join(process.cwd(), 'data', 'uploads');
    this.ensureUploadDir();
  }

  /**
   * 确保上传目录存在
   */
  private ensureUploadDir(): void {
    if (!fs.existsSync(this.uploadDir)) {
      fs.mkdirSync(this.uploadDir, { recursive: true });
    }
  }

  /**
   * 处理文本文件上传
   */
  async processTextFile(
    file: Express.Multer.File,
    category: string
  ): Promise<ChunkInfo[]> {
    const content = file.buffer.toString('utf-8');
    return this.chunkText(content, {
      filename: file.originalname,
      category,
      fileType: 'text'
    });
  }

  /**
   * 处理PDF文件
   */
  async processPdfFile(
    file: Express.Multer.File,
    category: string
  ): Promise<ChunkInfo[]> {
    const pdfParse = require('pdf-parse');
    const data = await pdfParse(file.buffer);
    const content = data.text;

    return this.chunkText(content, {
      filename: file.originalname,
      category,
      fileType: 'pdf',
      pageCount: data.numpages
    });
  }

  /**
   * 处理DOCX文件
   */
  async processDocxFile(
    file: Express.Multer.File,
    category: string
  ): Promise<ChunkInfo[]> {
    const mammoth = require('mammoth');
    const result = await mammoth.extractRawText({ buffer: file.buffer });
    const content = result.value;

    return this.chunkText(content, {
      filename: file.originalname,
      category,
      fileType: 'docx'
    });
  }

  /**
   * 智能文本分块
   */
  private chunkText(text: string, metadata: any): ChunkInfo[] {
    const chunks: ChunkInfo[] = [];

    // 清理文本
    const cleanText = text
      .replace(/\r\n/g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();

    // 按段落分割
    const paragraphs = cleanText.split(/\n\n+/);

    let currentChunk = '';
    let chunkIndex = 0;

    for (const paragraph of paragraphs) {
      // 如果单个段落超过最大块大小，需要进一步分割
      if (paragraph.length > this.maxChunkSize) {
        // 先保存当前块
        if (currentChunk) {
          chunks.push({
            content: currentChunk.trim(),
            chunkIndex: chunkIndex++,
            metadata
          });
          currentChunk = '';
        }

        // 分割长段落
        const words = paragraph.split(/\s+/);
        let tempChunk = '';

        for (const word of words) {
          if ((tempChunk + ' ' + word).length > this.maxChunkSize) {
            if (tempChunk) {
              chunks.push({
                content: tempChunk.trim(),
                chunkIndex: chunkIndex++,
                metadata
              });
            }
            tempChunk = word;
          } else {
            tempChunk += (tempChunk ? ' ' : '') + word;
          }
        }

        if (tempChunk) {
          currentChunk = tempChunk;
        }
      } else {
        // 检查加入该段落后是否会超过最大块大小
        if ((currentChunk + '\n\n' + paragraph).length > this.maxChunkSize) {
          if (currentChunk) {
            chunks.push({
              content: currentChunk.trim(),
              chunkIndex: chunkIndex++,
              metadata
            });
          }
          currentChunk = paragraph;
        } else {
          currentChunk += (currentChunk ? '\n\n' : '') + paragraph;
        }
      }
    }

    // 保存最后一块
    if (currentChunk) {
      chunks.push({
        content: currentChunk.trim(),
        chunkIndex: chunkIndex,
        metadata
      });
    }

    return chunks;
  }

  /**
   * 保存文件到磁盘
   */
  async saveFile(file: Express.Multer.File): Promise<string> {
    const filename = `${Date.now()}-${file.originalname}`;
    const filepath = path.join(this.uploadDir, filename);

    fs.writeFileSync(filepath, file.buffer);

    return filepath;
  }

  /**
   * 删除上传的文件
   */
  deleteFile(filepath: string): void {
    if (fs.existsSync(filepath)) {
      fs.unlinkSync(filepath);
    }
  }

  /**
   * 获取支持的文件类型
   */
  getSupportedFileTypes(): string[] {
    return ['.txt', '.md', '.pdf', '.docx'];
  }
}

export default KnowledgeUploadService;
```

### RAG服务 (更新为使用向量存储)

**src/server/services/ragService.ts**
```typescript
import { getVectorStore, SearchResult } from './vectorStoreService';

/**
 * RAG检索服务
 */
export class RAGService {
  private vectorStore = getVectorStore();

  /**
   * 构建RAG上下文
   */
  async buildRAGContext(query: string, apiKey: string, topK: number = 3): Promise<string> {
    const searchResults = await this.vectorStore.search(query, apiKey, topK);

    if (searchResults.length === 0) {
      return '';
    }

    let context = '参考知识库内容：\n\n';

    searchResults.forEach((result, index) => {
      const { document, score } = result;

      context += `[来源${index + 1}] ${document.content}\n`;

      if (document.metadata.filename) {
        context += `(文件: ${document.metadata.filename}`;
      }
      if (document.metadata.category) {
        context += ` | 分类: ${document.metadata.category}`;
      }
      context += ` | 相似度: ${(score * 100).toFixed(1)}%)\n\n`;
    });

    return context;
  }

  /**
   * 获取相关文档详情
   */
  async getRelevantDocuments(query: string, apiKey: string, topK: number = 5): Promise<SearchResult[]> {
    return await this.vectorStore.search(query, apiKey, topK);
  }

  /**
   * 获取所有知识库统计
   */
  getKnowledgeStats(): {
    totalDocuments: number;
    categories: Record<string, number>;
    fileTypes: Record<string, number>;
  } {
    const docs = this.vectorStore.getAllDocuments();

    const categories: Record<string, number> = {};
    const fileTypes: Record<string, number> = {};

    for (const doc of docs) {
      const category = doc.metadata.category || 'uncategorized';
      const fileType = doc.metadata.fileType || 'unknown';

      categories[category] = (categories[category] || 0) + 1;
      fileTypes[fileType] = (fileTypes[fileType] || 0) + 1;
    }

    return {
      totalDocuments: docs.length,
      categories,
      fileTypes
    };
  }
}

export default new RAGService();
```

### 知识库管理路由

**src/server/routes/knowledge.routes.ts**
```typescript
import { Router } from 'express';
import multer from 'multer';
import { v4 as uuidv4 } from 'uuid';
import { getVectorStore } from '../services/vectorStoreService';
import KnowledgeUploadService from '../services/knowledgeUploadService';

const router = Router();
const upload = multer({ storage: multer.memoryStorage() });
const knowledgeUpload = new KnowledgeUploadService();
const vectorStore = getVectorStore();

/**
 * POST /api/knowledge/upload
 * 上传知识库文件
 */
router.post('/upload', upload.single('file'), async (req, res) => {
  try {
    const { file } = req;
    const { category, apiKey } = req.body;

    if (!file) {
      return res.status(400).json({
        success: false,
        error: '请上传文件'
      });
    }

    if (!apiKey) {
      return res.status(400).json({
        success: false,
        error: '请提供API密钥'
      });
    }

    // 文件类型处理
    const ext = path.extname(file.originalname).toLowerCase();
    let chunks: any[] = [];

    switch (ext) {
      case '.txt':
      case '.md':
        chunks = await knowledgeUpload.processTextFile(file, category || 'general');
        break;
      case '.pdf':
        chunks = await knowledgeUpload.processPdfFile(file, category || 'general');
        break;
      case '.docx':
        chunks = await knowledgeUpload.processDocxFile(file, category || 'general');
        break;
      default:
        return res.status(400).json({
          success: false,
          error: '不支持的文件类型'
        });
    }

    // 添加到向量存储
    const documents = chunks.map(chunk => ({
      id: uuidv4(),
      content: chunk.content,
      metadata: chunk.metadata
    }));

    await vectorStore.addDocuments(documents, apiKey);

    res.json({
      success: true,
      data: {
        filename: file.originalname,
        chunksCount: chunks.length,
        category: category || 'general'
      }
    });
  } catch (error: any) {
    console.error('Upload Error:', error);
    res.status(500).json({
      success: false,
      error: error.message || '文件上传失败'
    });
  }
});

/**
 * GET /api/knowledge/stats
 * 获取知识库统计信息
 */
router.get('/stats', (req, res) => {
  try {
    const ragService = require('../services/ragService').default;
    const stats = ragService.getKnowledgeStats();

    res.json({
      success: true,
      data: stats
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * DELETE /api/knowledge/:id
 * 删除知识库文档
 */
router.delete('/:id', (req, res) => {
  try {
    const { id } = req.params;
    vectorStore.deleteDocument(id);

    res.json({
      success: true,
      message: '文档删除成功'
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * DELETE /api/knowledge/clear
 * 清空知识库
 */
router.delete('/clear', (req, res) => {
  try {
    vectorStore.clear();

    res.json({
      success: true,
      message: '知识库已清空'
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

export default router;
```

### 对话服务 (支持动态密钥)

**src/server/services/chatService.ts**
```typescript
import modelscopeService from './modelscopeService';
import ragService from './ragService';

export interface ChatRequest {
  message: string;
  conversationHistory?: Array<{ role: string; content: string }>;
  apiKey: string; // 从前端传入的密钥
  userProfile?: any;
}

export class ChatService {
  private systemPrompt = `你是一个专业的择业顾问，名为"职业规划助手"。

你的职责：
1. 分析用户的职业背景和兴趣，推荐合适的职业方向
2. 提供行业发展趋势和就业前景分析
3. 进行模拟面试，提供面试技巧和反馈
4. 分析简历并提供优化建议
5. 评估用户现有技能，提供学习建议

重要原则：
- 提供客观、专业的建议
- 鼓励用户，增强信心
- 基于当前就业市场趋势给出建议
- 尊重用户的选择和价值观
- 不确定的情况下明确说明

请用友好、专业的语言交流。`;

  /**
   * 处理对话请求
   */
  async processChat(request: ChatRequest): Promise<string> {
    const { message, conversationHistory = [], apiKey } = request;

    // 1. 检索相关知识
    const ragContext = await ragService.buildRAGContext(message);

    // 2. 构建消息列表
    const messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }> = [
      { role: 'system', content: this.systemPrompt }
    ];

    if (ragContext) {
      messages[0].content += `\n\n${ragContext}`;
    }

    messages.push(...conversationHistory as any);
    messages.push({ role: 'user', content: message });

    // 3. 调用AI生成回复
    const response = await modelscopeService.chat({
      messages,
      temperature: 0.7,
      maxTokens: 1000,
      apiKey
    });

    return response;
  }

  /**
   * 流式处理对话请求
   */
  async *processChatStream(request: ChatRequest): AsyncGenerator<string> {
    const { message, conversationHistory = [], apiKey } = request;

    const ragContext = await ragService.buildRAGContext(message);

    const messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }> = [
      { role: 'system', content: this.systemPrompt }
    ];

    if (ragContext) {
      messages[0].content += `\n\n${ragContext}`;
    }

    messages.push(...conversationHistory as any);
    messages.push({ role: 'user', content: message });

    const stream = modelscopeService.chatStream({
      messages,
      temperature: 0.7,
      maxTokens: 1000,
      apiKey
    });

    for await (const chunk of stream) {
      yield chunk;
    }
  }
}

export default new ChatService();
```

---

## 前端开发

### SDK控制器 (支持手动连接/断开)

**src/client/components/Avatar/AvatarController.ts**
```typescript
/**
 * 魔珐星云具身驱动SDK控制器
 * 支持手动连接和断开
 */

export type AvatarState =
  | 'offline'
  | 'online'
  | 'idle'
  | 'interactive_idle'
  | 'listen'
  | 'think'
  | 'speak';

export interface SpeakOptions {
  text: string;
  isStart?: boolean;
  isEnd?: boolean;
}

export interface AvatarConfig {
  containerId: string;
  appId: string;
  appSecret: string;
  onStateChange?: (state: AvatarState) => void;
  onVoiceStart?: () => void;
  onVoiceEnd?: () => void;
  onError?: (error: any) => void;
  onConnected?: () => void;
  onDisconnected?: () => void;
}

export class AvatarController {
  private sdk: any = null;
  private containerId: string;
  private config: AvatarConfig;
  private isConnected: boolean = false;
  private isInitialized: boolean = false;

  constructor(config: AvatarConfig) {
    this.config = config;
    this.containerId = config.containerId;
  }

  /**
   * 动态加载SDK
   */
  private async loadSDK(): Promise<void> {
    if ((window as any).XmovAvatar) {
      return;
    }

    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      // 使用最新版本的SDK
      script.src = 'https://media.xingyun3d.com/xingyun3d/general/litesdk/xmovAvatar@latest.js';
      script.onload = () => resolve();
      script.onerror = () => reject(new Error('Failed to load SDK'));
      document.head.appendChild(script);
    });
  }

  /**
   * 初始化SDK (不自动连接)
   */
  async initialize(): Promise<void> {
    if (this.isInitialized) {
      return;
    }

    await this.loadSDK();

    const XmovAvatar = (window as any).XmovAvatar;

    this.sdk = new XmovAvatar({
      containerId: this.containerId,
      appId: this.config.appId,
      appSecret: this.config.appSecret,
      gatewayServer: 'https://nebula-agent.xingyun3d.com/user/v1/ttsa/session',

      onWidgetEvent: (data: any) => {
        console.log('Widget Event:', data);
      },

      proxyWidget: {
        'widget_pic': (data: any) => {
          console.log('Image Widget:', data);
        }
      },

      onStateChange: (state: string) => {
        this.config.onStateChange?.(state as AvatarState);
      },

      onVoiceStateChange: (status: string) => {
        if (status === 'start') {
          this.config.onVoiceStart?.();
        } else if (status === 'end') {
          this.config.onVoiceEnd?.();
        }
      },

      onNetworkInfo: (info: any) => {
        console.log('Network Info:', info);
      },

      onMessage: (message: any) => {
        console.log('SDK Message:', message);
        // 检测连接成功
        if (message.code === 0 && !this.isConnected) {
          this.isConnected = true;
          this.config.onConnected?.();
        }
      },

      enableLogger: true
    });

    this.isInitialized = true;
    console.log('Avatar SDK initialized (not connected yet)');
  }

  /**
   * 手动连接数字人
   */
  async connect(): Promise<void> {
    if (!this.isInitialized) {
      await this.initialize();
    }

    if (this.isConnected) {
      console.log('Already connected');
      return;
    }

    try {
      await this.sdk.init({
        onDownloadProgress: (progress: number) => {
          console.log(`Loading progress: ${progress}%`);
        }
      });

      console.log('Avatar connected successfully');
    } catch (error) {
      console.error('Failed to connect avatar:', error);
      this.config.onError?.(error);
      throw error;
    }
  }

  /**
   * 手动断开数字人
   */
  disconnect(): void {
    if (this.sdk && this.isConnected) {
      this.sdk.destroy();
      this.isConnected = false;
      this.isInitialized = false;
      this.sdk = null;
      this.config.onDisconnected?.();
      console.log('Avatar disconnected');
    }
  }

  /**
   * 检查是否已连接
   */
  getConnected(): boolean {
    return this.isConnected;
  }

  /**
   * 说话
   */
  speak(options: SpeakOptions): void {
    if (!this.isConnected) {
      console.warn('Avatar is not connected');
      return;
    }
    const { text, isStart = true, isEnd = true } = options;
    this.sdk?.speak(text, isStart, isEnd);
  }

  /**
   * 流式说话
   */
  async speakStream(textStream: AsyncIterable<string> | Generator<string>): Promise<void> {
    if (!this.isConnected) {
      console.warn('Avatar is not connected');
      return;
    }

    let isFirst = true;
    let buffer = '';

    for await (const chunk of textStream) {
      buffer += chunk;

      if (buffer.length > 15) {
        this.speak({ text: buffer, isStart: isFirst, isEnd: false });
        buffer = '';
        isFirst = false;
      }
    }

    if (buffer) {
      this.speak({ text: buffer, isStart: isFirst, isEnd: true });
    }
  }

  /**
   * 设置状态
   */
  setIdle(): void {
    if (!this.isConnected) return;
    this.sdk?.idle();
  }

  setListen(): void {
    if (!this.isConnected) return;
    this.sdk?.listen();
  }

  setThink(): void {
    if (!this.isConnected) return;
    this.sdk?.think();
  }

  setOfflineMode(): void {
    if (!this.isConnected) return;
    this.sdk?.offlineMode();
  }

  setOnlineMode(): void {
    if (!this.isConnected) return;
    this.sdk?.onlineMode();
  }

  setVolume(volume: number): void {
    if (!this.isConnected) return;
    this.sdk?.setVolume(volume);
  }

  /**
   * 销毁实例
   */
  destroy(): void {
    this.disconnect();
  }
}

export default AvatarController;
```

### 数字人容器组件 (带连接/断开控制)

**src/client/components/Avatar/AvatarContainer.tsx**
```typescript
import React, { useEffect, useRef, useState } from 'react';
import { AvatarController, AvatarState } from './AvatarController';

interface AvatarContainerProps {
  appId: string;
  appSecret: string;
  autoConnect?: boolean;
  onControllerReady?: (controller: AvatarController) => void;
  onSpeakingStart?: () => void;
  onSpeakingEnd?: () => void;
}

export const AvatarContainer: React.FC<AvatarContainerProps> = ({
  appId,
  appSecret,
  autoConnect = false,
  onControllerReady,
  onSpeakingStart,
  onSpeakingEnd
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const controllerRef = useRef<AvatarController | null>(null);
  const [state, setState] = useState<AvatarState>('offline');
  const [isConnected, setIsConnected] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);

  // 初始化控制器
  useEffect(() => {
    if (!containerRef.current) return;

    const controller = new AvatarController({
      containerId: 'avatar-container',
      appId,
      appSecret,
      onStateChange: (newState) => {
        setState(newState);
      },
      onVoiceStart: () => {
        onSpeakingStart?.();
      },
      onVoiceEnd: () => {
        onSpeakingEnd?.();
      },
      onError: (error) => {
        console.error('Avatar Error:', error);
      },
      onConnected: () => {
        setIsConnected(true);
      },
      onDisconnected: () => {
        setIsConnected(false);
        setState('offline');
      }
    });

    controller.initialize().then(() => {
      controllerRef.current = controller;
      setIsInitialized(true);
      onControllerReady?.(controller);

      // 自动连接
      if (autoConnect) {
        controller.connect();
      }
    }).catch((error) => {
      console.error('Failed to initialize avatar:', error);
    });

    return () => {
      controller.destroy();
    };
  }, [appId, appSecret, autoConnect]);

  // 暴露连接方法
  useEffect(() => {
    if (controllerRef.current && onControllerReady) {
      onControllerReady(controllerRef.current);
    }
  }, [isInitialized]);

  return (
    <div className="relative">
      {/* 数字人容器 */}
      <div
        id="avatar-container"
        ref={containerRef}
        className="w-full h-96 bg-gradient-to-b from-indigo-100 to-purple-200 rounded-t-2xl"
      />

      {/* 状态指示 */}
      <div className="bg-white px-6 py-3 rounded-b-2xl border-t flex justify-between items-center">
        <div className="flex items-center space-x-2">
          <StateIndicator state={state} />
          <span className="text-sm text-gray-600">
            {getStateLabel(state)}
          </span>
          <span className={`text-xs px-2 py-1 rounded ${
            isConnected ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
          }`}>
            {isConnected ? '已连接' : '未连接'}
          </span>
        </div>
        <div className="text-xs text-gray-400">
          {!isInitialized ? '初始化中...' : '魔珐星云驱动'}
        </div>
      </div>
    </div>
  );
};

const StateIndicator: React.FC<{ state: AvatarState }> = ({ state }) => {
  const getColor = () => {
    switch (state) {
      case 'speak': return 'bg-green-500 animate-pulse';
      case 'listen': return 'bg-blue-500 animate-pulse';
      case 'think': return 'bg-yellow-500 animate-pulse';
      case 'offline': return 'bg-gray-400';
      default: return 'bg-green-400';
    }
  };

  return <div className={`w-3 h-3 rounded-full ${getColor()}`} />;
};

const getStateLabel = (state: AvatarState): string => {
  const labels: Record<AvatarState, string> = {
    offline: '离线',
    online: '在线',
    idle: '待机',
    interactive_idle: '待机互动',
    listen: '倾听中',
    think: '思考中',
    speak: '说话中'
  };
  return labels[state] || state;
};

export default AvatarContainer;
```

### 知识库上传组件

**src/client/components/Knowledge/KnowledgeUpload.tsx**
```typescript
import React, { useState, useRef } from 'react';
import { useKeyStore } from '../../store/keyStore';

interface UploadResult {
  filename: string;
  chunksCount: number;
  category: string;
}

interface KnowledgeUploadProps {
  onUploadSuccess?: (result: UploadResult) => void;
}

export const KnowledgeUpload: React.FC<KnowledgeUploadProps> = ({ onUploadSuccess }) => {
  const { getCurrentKeys } = useKeyStore();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [category, setCategory] = useState('career');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState('');

  const supportedFormats = ['.txt', '.md', '.pdf', '.docx'];

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const ext = '.' + file.name.split('.').pop()?.toLowerCase();
      if (!supportedFormats.includes(ext)) {
        setError(`不支持的文件格式。支持的格式：${supportedFormats.join(', ')}`);
        return;
      }
      setSelectedFile(file);
      setError('');
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      setError('请选择文件');
      return;
    }

    const keys = getCurrentKeys();
    if (!keys.modelscopeApiKey) {
      setError('请先配置API密钥');
      return;
    }

    setIsUploading(true);
    setError('');
    setUploadProgress(0);

    try {
      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('category', category);
      formData.append('apiKey', keys.modelscopeApiKey);

      const xhr = new XMLHttpRequest();

      xhr.upload.addEventListener('progress', (e) => {
        if (e.lengthComputable) {
          const progress = Math.round((e.loaded / e.total) * 100);
          setUploadProgress(progress);
        }
      });

      xhr.addEventListener('load', () => {
        if (xhr.status === 200) {
          const response = JSON.parse(xhr.responseText);
          if (response.success) {
            onUploadSuccess?.(response.data);
            setSelectedFile(null);
            setCategory('career');
            setUploadProgress(0);
          } else {
            setError(response.error || '上传失败');
          }
        } else {
          setError('上传失败');
        }
        setIsUploading(false);
      });

      xhr.addEventListener('error', () => {
        setError('网络错误，上传失败');
        setIsUploading(false);
      });

      xhr.open('POST', '/api/knowledge/upload');
      xhr.send(formData);
    } catch (err: any) {
      setError(err.message || '上传失败');
      setIsUploading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">
        上传知识库文件
      </h3>

      {/* 文件选择 */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          选择文件
        </label>
        <div className="flex items-center space-x-3">
          <input
            ref={fileInputRef}
            type="file"
            accept={supportedFormats.join(',')}
            onChange={handleFileSelect}
            className="hidden"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
          >
            选择文件
          </button>
          {selectedFile && (
            <span className="text-sm text-gray-600 truncate max-w-xs">
              {selectedFile.name}
            </span>
          )}
        </div>
      </div>

      {/* 分类选择 */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          知识分类
        </label>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
        >
          <option value="career">职业信息</option>
          <option value="industry">行业资讯</option>
          <option value="interview">面试题库</option>
          <option value="skills">技能要求</option>
          <option value="company">公司信息</option>
          <option value="other">其他</option>
        </select>
      </div>

      {/* 进度条 */}
      {isUploading && (
        <div className="mb-4">
          <div className="flex justify-between text-sm text-gray-600 mb-1">
            <span>处理中...</span>
            <span>{uploadProgress}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-blue-500 h-2 rounded-full transition-all"
              style={{ width: `${uploadProgress}%` }}
            />
          </div>
        </div>
      )}

      {/* 错误提示 */}
      {error && (
        <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-lg text-sm">
          {error}
        </div>
      )}

      {/* 提示信息 */}
      <div className="mb-4 p-3 bg-blue-50 text-blue-700 rounded-lg text-sm">
        <strong>支持的文件格式：</strong>
        <ul className="mt-1 list-disc list-inside">
          <li>TXT - 纯文本文件</li>
          <li>MD - Markdown文档</li>
          <li>PDF - PDF文档</li>
          <li>DOCX - Word文档</li>
        </ul>
      </div>

      {/* 上传按钮 */}
      <button
        onClick={handleUpload}
        disabled={!selectedFile || isUploading}
        className={`w-full py-3 rounded-lg font-medium transition ${
          !selectedFile || isUploading
            ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
            : 'bg-blue-500 text-white hover:bg-blue-600'
        }`}
      >
        {isUploading ? '处理中...' : '上传并处理'}
      </button>
    </div>
  );
};

export default KnowledgeUpload;
```

### 知识库管理组件

**src/client/components/Knowledge/KnowledgeManager.tsx**
```typescript
import React, { useState, useEffect } from 'react';

interface KnowledgeStats {
  totalDocuments: number;
  categories: Record<string, number>;
  fileTypes: Record<string, number>;
}

export const KnowledgeManager: React.FC = () => {
  const [stats, setStats] = useState<KnowledgeStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await fetch('/api/knowledge/stats');
      const data = await response.json();
      if (data.success) {
        setStats(data.data);
      }
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleClearAll = async () => {
    if (!confirm('确定要清空所有知识库吗？此操作不可恢复。')) {
      return;
    }

    try {
      const response = await fetch('/api/knowledge/clear', {
        method: 'DELETE'
      });
      const data = await response.json();
      if (data.success) {
        alert('知识库已清空');
        fetchStats();
      }
    } catch (error) {
      console.error('Failed to clear:', error);
    }
  };

  if (loading) {
    return <div className="text-center text-gray-500">加载中...</div>;
  }

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-lg font-semibold text-gray-800">知识库管理</h3>
        <button
          onClick={handleClearAll}
          className="px-4 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition"
        >
          清空知识库
        </button>
      </div>

      {stats && (
        <div className="space-y-4">
          {/* 总览 */}
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-blue-50 rounded-xl">
              <div className="text-2xl font-bold text-blue-600">
                {stats.totalDocuments}
              </div>
              <div className="text-sm text-blue-700">文档总数</div>
            </div>
            <div className="p-4 bg-green-50 rounded-xl">
              <div className="text-2xl font-bold text-green-600">
                {Object.keys(stats.categories).length}
              </div>
              <div className="text-sm text-green-700">分类数量</div>
            </div>
          </div>

          {/* 分类统计 */}
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-2">分类统计</h4>
            <div className="space-y-2">
              {Object.entries(stats.categories).map(([category, count]) => (
                <div key={category} className="flex justify-between items-center p-2 bg-gray-50 rounded-lg">
                  <span className="text-sm text-gray-700 capitalize">{category}</span>
                  <span className="text-sm font-medium text-gray-900">{count}</span>
                </div>
              ))}
            </div>
          </div>

          {/* 文件类型统计 */}
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-2">文件类型</h4>
            <div className="flex flex-wrap gap-2">
              {Object.entries(stats.fileTypes).map(([type, count]) => (
                <span key={type} className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm">
                  {type.toUpperCase()}: {count}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default KnowledgeManager;
```

### 密钥配置弹窗组件

**src/client/components/KeyConfig/KeyConfigModal.tsx**
```typescript
import React, { useState, useEffect } from 'react';
import { useKeyStore } from '../../store/keyStore';
import { KeyStorageService, TEST_KEYS } from '../../services/keyStorageService';

interface KeyConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export const KeyConfigModal: React.FC<KeyConfigModalProps> = ({
  isOpen,
  onClose,
  onConfirm
}) => {
  const { keys, setKeys, useTestKeys, setUseTestKeys, validateKeys } = useKeyStore();

  const [localKeys, setLocalKeys] = useState({
    modelscopeApiKey: keys.modelscopeApiKey || '',
    avatarAppId: keys.avatarAppId || '',
    avatarAppSecret: keys.avatarAppSecret || ''
  });

  const [useTest, setUseTest] = useState(useTestKeys);
  const [showWarning, setShowWarning] = useState(false);

  useEffect(() => {
    setUseTest(useTestKeys);
  }, [useTestKeys]);

  const handleSave = () => {
    if (useTest) {
      setUseTestKeys(true);
      onConfirm();
      onClose();
    } else {
      const validation = validateKeys();
      if (!validation.valid) {
        setShowWarning(true);
        return;
      }
      setKeys(localKeys);
      setUseTestKeys(false);
      onConfirm();
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl p-6 max-w-md w-full mx-4">
        <h2 className="text-xl font-bold text-gray-800 mb-4">配置API密钥</h2>

        {/* 测试密钥选项 */}
        <div className="mb-6 p-4 bg-blue-50 rounded-xl">
          <label className="flex items-center space-x-3 cursor-pointer">
            <input
              type="checkbox"
              checked={useTest}
              onChange={(e) => {
                setUseTest(e.target.checked);
                setShowWarning(false);
              }}
              className="w-5 h-5 text-blue-600 rounded"
            />
            <div>
              <span className="font-medium text-gray-800">使用内置测试密钥</span>
              <p className="text-sm text-gray-600 mt-1">
                快速体验功能，无需配置密钥
              </p>
            </div>
          </label>
        </div>

        {/* 自定义密钥输入 */}
        {!useTest && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                魔搭社区 API Key
              </label>
              <input
                type="password"
                value={localKeys.modelscopeApiKey}
                onChange={(e) => setLocalKeys({ ...localKeys, modelscopeApiKey: e.target.value })}
                placeholder="请输入魔搭社区API密钥"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                数字人 App ID
              </label>
              <input
                type="text"
                value={localKeys.avatarAppId}
                onChange={(e) => setLocalKeys({ ...localKeys, avatarAppId: e.target.value })}
                placeholder="请输入数字人App ID"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                数字人 App Secret
              </label>
              <input
                type="password"
                value={localKeys.avatarAppSecret}
                onChange={(e) => setLocalKeys({ ...localKeys, avatarAppSecret: e.target.value })}
                placeholder="请输入数字人App Secret"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {showWarning && (
              <div className="p-3 bg-red-50 text-red-700 rounded-lg text-sm">
                请填写完整的密钥信息
              </div>
            )}

            <div className="p-3 bg-yellow-50 text-yellow-700 rounded-lg text-sm">
              <strong>安全提示：</strong>密钥仅存储在您的浏览器本地，不会上传到服务器。
            </div>
          </div>
        )}

        {/* 按钮 */}
        <div className="flex space-x-3 mt-6">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
          >
            取消
          </button>
          <button
            onClick={handleSave}
            className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition"
          >
            确认
          </button>
        </div>
      </div>
    </div>
  );
};

export default KeyConfigModal;
```

---

## 知识库构建

### 知识库数据格式

**data/knowledge/careers.json**
```json
[
  {
    "id": "career_001",
    "category": "tech",
    "title": "前端开发工程师",
    "description": "负责网站和应用程序用户界面的开发",
    "skills": ["HTML/CSS", "JavaScript", "React/Vue", "TypeScript"],
    "salary_range": "8K-30K",
    "education": "专科及以上",
    "pros": ["需求量大", "入门相对容易", "远程工作机会多"],
    "cons": ["技术更新快", "需要持续学习"],
    "development_path": ["初级前端", "中级前端", "高级前端", "技术专家/架构师"]
  },
  {
    "id": "career_002",
    "category": "tech",
    "title": "后端开发工程师",
    "description": "负责服务器端逻辑和数据库设计",
    "skills": ["Java/Python/Go", "数据库", "API设计", "微服务"],
    "salary_range": "10K-35K",
    "education": "本科及以上",
    "pros": ["薪资较高", "职业发展稳定", "可转架构师"],
    "cons": ["学习曲线陡峭", "压力较大"],
    "development_path": ["初级后端", "中级后端", "高级后端", "技术专家/架构师"]
  }
]
```

**data/knowledge/interview.json**
```json
[
  {
    "id": "interview_001",
    "category": "common",
    "question": "请做一个自我介绍",
    "tips": "控制在2-3分钟，重点突出与岗位相关的经验和技能",
    "example_answer": "您好，我叫XXX，有X年的XX经验..."
  },
  {
    "id": "interview_002",
    "category": "common",
    "question": "你为什么想加入我们公司？",
    "tips": "展示对公司的研究和了解，结合个人职业规划",
    "example_answer": "我对贵公司的XX产品很感兴趣..."
  },
  {
    "id": "interview_003",
    "category": "behavioral",
    "question": "请描述一个你解决过的复杂问题",
    "tips": "使用STAR法则：情境、任务、行动、结果",
    "example_answer": "在上一家公司，我们遇到了XX问题..."
  }
]
```

---

## API接口文档

### 对话接口

#### POST /api/chat/send

发送对话消息

**请求体**
```json
{
  "message": "我想了解一下前端开发这个职业",
  "conversationHistory": [],
  "apiKey": "user_modelscope_api_key"
}
```

**响应**
```json
{
  "success": true,
  "response": "前端开发是一个很有前景的职业方向..."
}
```

#### POST /api/chat/stream

流式对话

**请求体**
```json
{
  "message": "请帮我模拟面试",
  "apiKey": "user_modelscope_api_key"
}
```

**响应流**
```
data: {"type":"start"}
data: {"type":"content","data":"好的"}
data: {"type":"content","data：","让我们开始模拟面试"}
...
data: {"type":"end"}
```

### 知识库管理接口

#### POST /api/knowledge/upload

上传知识库文件

**请求格式**
- Content-Type: `multipart/form-data`
- Body:
  - file: 文件 (支持 .txt, .md, .pdf, .docx)
  - category: 分类 (career/industry/interview/skills/company/other)
  - apiKey: 魔搭API密钥

**响应**
```json
{
  "success": true,
  "data": {
    "filename": "职业介绍.pdf",
    "chunksCount": 15,
    "category": "career"
  }
}
```

#### GET /api/knowledge/stats

获取知识库统计信息

**响应**
```json
{
  "success": true,
  "data": {
    "totalDocuments": 150,
    "categories": {
      "career": 50,
      "interview": 30,
      "skills": 40,
      "industry": 20,
      "company": 10
    },
    "fileTypes": {
      "text": 60,
      "pdf": 40,
      "docx": 30,
      "md": 20
    }
  }
}
```

#### DELETE /api/knowledge/:id

删除指定文档

**响应**
```json
{
  "success": true,
  "message": "文档删除成功"
}
```

#### DELETE /api/knowledge/clear

清空所有知识库

**响应**
```json
{
  "success": true,
  "message": "知识库已清空"
}
```

---

## 附录

### SDK配置

| 配置项 | 值 |
|--------|-----|
| SDK版本 | 0.1.0-alpha.72 (最新) |
| CDN地址 | https://media.xingyun3d.com/xingyun3d/general/litesdk/xmovAvatar@latest.js |
| Gateway | https://nebula-agent.xingyun3d.com/user/v1/ttsa/session |

### 功能清单

| 功能 | 状态 | 说明 |
|------|------|------|
| 职业路径分析 | 待开发 | 根据用户背景分析适合的职业 |
| 模拟面试 | 待开发 | 提供常见面试问题并模拟面试 |
| 简历优化建议 | 待开发 | 分析简历并提供优化建议 |
| 手动连接/断开数字人 | 待开发 | 用户可自由控制数字人连接状态 |
| localStorage密钥存储 | 待开发 | 密钥安全存储在本地 |
| 内置测试密钥 | 待开发 | 提供快速体验功能 |

---

*文档版本: v1.0 | 创建日期: 2025-12-31*
