/**
 * 知识库初始化脚本
 * 运行: npm run init-knowledge
 */

import dotenv from 'dotenv';
import { getKnowledgeLoader } from '../src/server/services/initialKnowledgeLoader.js';
import { getVectorStore } from '../src/server/services/vectorStoreService.js';

dotenv.config();

const API_KEY = process.env.MODELSCOPE_API_KEY;

async function initKnowledge() {
  if (!API_KEY) {
    console.error('❌ 错误: .env 文件中未设置 MODELSCOPE_API_KEY');
    console.log('请在 .env 文件中设置:');
    console.log('MODELSCOPE_API_KEY=your_api_key_here');
    process.exit(1);
  }

  console.log('📚 开始初始化知识库...\n');

  try {
    const loader = getKnowledgeLoader();

    if (!loader.needsLoading()) {
      const vectorStore = getVectorStore();
      const docs = vectorStore.getAllDocuments();
      console.log(`✅ 知识库已有 ${docs.length} 条数据，无需重复加载\n`);
      return;
    }

    await loader.loadAllKnowledge(API_KEY);

    const vectorStore = getVectorStore();
    const docs = vectorStore.getAllDocuments();

    console.log(`\n✅ 知识库初始化完成！`);
    console.log(`📊 总计: ${docs.length} 条数据\n`);
    console.log('💡 现在可以启动服务器: npm run dev\n');
  } catch (error) {
    console.error('\n❌ 知识库初始化失败:', error.message);
    console.error('\n可能的原因:');
    console.error('1. API Key 无效或已过期');
    console.error('2. 网络连接问题');
    console.error('3. 知识库文件不存在或格式错误\n');
    process.exit(1);
  }
}

initKnowledge();
