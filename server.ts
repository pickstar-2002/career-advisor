/**
 * 统一服务器 - 同时运行前端和后端
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function startServer() {
  const { default: express } = await import('express');
  const cors = await import('cors');

  const PORT = process.env.PORT || 5173;

  const app = express();

  // 中间件
  app.use((await import('cors')).default());
  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ extended: true, limit: '50mb' }));

  // 在开发模式下使用Vite中间件
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');

    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'custom',
      cacheDir: 'node_modules/.vite',
      clearScreen: false
    });

    // API路由必须在Vite中间件之前注册
    // 注册API路由
    app.use('/api/chat', (await import('./src/server/routes/chat.routes.ts')).default);
    app.use('/api/knowledge', (await import('./src/server/routes/knowledge.routes.ts')).default);
    app.use('/api/validate', (await import('./src/server/routes/validate.routes.ts')).default);

    /**
     * POST /api/knowledge/init
     * 初始化内置知识库
     */
    app.post('/api/knowledge/init', async (req, res) => {
      try {
        const { apiKey } = req.body;

        if (!apiKey) {
          return res.status(400).json({
            success: false,
            error: '请提供API密钥'
          });
        }

        const { getKnowledgeLoader } = await import('./src/server/services/initialKnowledgeLoader.ts');
        const { getVectorStore } = await import('./src/server/services/vectorStoreService.ts');

        const loader = getKnowledgeLoader();
        const vectorStore = getVectorStore();

        // 检查是否需要加载
        if (!loader.needsLoading()) {
          return res.json({
            success: true,
            message: '知识库已存在，无需重复加载'
          });
        }

        // 加载知识库
        await loader.loadAllKnowledge(apiKey);

        const stats = vectorStore.getAllDocuments();

        res.json({
          success: true,
          message: '知识库初始化成功',
          data: {
            totalDocuments: stats.length
          }
        });
      } catch (error: any) {
        console.error('Knowledge Init Error:', error);
        res.status(500).json({
          success: false,
          error: error.message || '知识库初始化失败'
        });
      }
    });

    /**
     * GET /api/knowledge/init-status
     * 获取知识库初始化状态
     */
    app.get('/api/knowledge/init-status', async (req, res) => {
      try {
        const { getVectorStore } = await import('./src/server/services/vectorStoreService.ts');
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

    // 健康检查
    app.get('/health', (req, res) => {
      res.json({ status: 'ok', timestamp: new Date().toISOString() });
    });

    // Vite中间件
    app.use(vite.middlewares);

    // SPA路由fallback - 必须在最后
    app.use('*', async (req, res, next) => {
      // API请求已经处理过了，跳过
      if (req.path.startsWith('/api') || req.path === '/health') {
        return next();
      }

      try {
        // 读取index.html
        const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf-8');
        // 使用Vite转换HTML（注入HMR等）
        const transformed = await vite.transformIndexHtml(req.path, html);
        res.setHeader('Content-Type', 'text/html');
        res.end(transformed);
      } catch (e) {
        next(e);
      }
    });
  } else {
    // 生产模式
    app.use('/api/chat', (await import('./src/server/routes/chat.routes.ts')).default);
    app.use('/api/knowledge', (await import('./src/server/routes/knowledge.routes.ts')).default);
    app.get('/health', (req, res) => {
      res.json({ status: 'ok', timestamp: new Date().toISOString() });
    });
    app.use(express.static(path.join(__dirname, 'dist')));
    app.use('*', (req, res) => {
      res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    });
  }

  // 启动服务器
  const server = app.listen(PORT, () => {
    console.log(`
╔══════════════════════════════════════════════════════════╗
║                                                            ║
║        🚀 择业顾问 - AI Career Advisor                      ║
║                                                            ║
║        📱 服务地址: http://localhost:${PORT}              ║
║                                                            ║
║        前后端已合并为单一服务                                ║
║                                                            ║
╚══════════════════════════════════════════════════════════╝
    `);
  });

  // 优雅关闭
  process.on('SIGTERM', () => {
    console.log('SIGTERM signal received: closing HTTP server');
    server.close(() => {
      console.log('HTTP server closed');
      process.exit(0);
    });
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
