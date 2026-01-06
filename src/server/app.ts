import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

// Routes
import chatRoutes from './routes/chat.routes';
import knowledgeRoutes from './routes/knowledge.routes';

// Services
import { getVectorStore } from './services/vectorStoreService';
import { getKnowledgeLoader } from './services/initialKnowledgeLoader';

// Middleware
import { errorHandler } from './middleware/error.middleware';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Routes
app.use('/api/chat', chatRoutes);
app.use('/api/knowledge', knowledgeRoutes);

/**
 * GET /api/knowledge/init-status
 * 获取知识库初始化状态（仅查询，知识库会在首次对话时自动加载）
 */
app.get('/api/knowledge/init-status', (req, res) => {
  try {
    const vectorStore = getVectorStore();
    const docs = vectorStore.getAllDocuments();

    res.json({
      success: true,
      data: {
        initialized: docs.length > 0,
        totalDocuments: docs.length
      }
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Error handling
app.use(errorHandler);

// Start server
app.listen(PORT, async () => {
  console.log(`Server running on port ${PORT}`);

  // 尝试在启动时自动加载知识库
  const loader = getKnowledgeLoader();
  if (loader.needsLoading()) {
    const testApiKey = process.env.MODELSCOPE_API_KEY || '';
    if (testApiKey) {
      console.log(`正在自动加载知识库...`);
      try {
        await loader.loadAllKnowledge(testApiKey);
        const vectorStore = getVectorStore();
        const docs = vectorStore.getAllDocuments();
        console.log(`知识库自动加载完成，共 ${docs.length} 条数据`);
      } catch (error) {
        console.error('知识库自动加载失败，将在首次对话时重试:', error);
      }
    } else {
      console.log(`未设置 MODELSCOPE_API_KEY 环境变量，知识库将在首次对话时自动加载`);
    }
  } else {
    const vectorStore = getVectorStore();
    const docs = vectorStore.getAllDocuments();
    console.log(`知识库已有 ${docs.length} 条数据`);
  }
});

export default app;
