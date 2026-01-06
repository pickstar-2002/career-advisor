/**
 * RAG (Retrieval Augmented Generation) Service
 * 检索增强生成服务，整合向量检索和 AI 生成
 */

import { getVectorStore, SearchResult } from './vectorStoreService';
import { ModelScopeService } from './modelscopeService';

export interface VectorSearchResult {
  document: {
    id: string;
    content: string;
    metadata: any;
  };
  score: number;
}

/**
 * RAG 上下文结果，包含上下文字符串和引用的文档
 */
export interface RAGContextResult {
  context: string;      // 上下文字符串
  sources: SourceItem[]; // 引用的文档列表
}

/**
 * 知识库引用项
 */
export interface SourceItem {
  filename?: string;
  category?: string;
  score: number;
  snippet?: string;
  chunkIndex?: number;
}

/**
 * RAG 检索服务类
 */
export class RAGService {
  private vectorStore = getVectorStore();

  /**
   * 构建RAG上下文 - 返回上下文和引用信息
   */
  async buildRAGContextWithSources(query: string, apiKey: string, topK: number = 3): Promise<RAGContextResult> {
    // 创建 AI 服务实例用于向量化
    const aiService = new ModelScopeService(apiKey);

    // 1. 使用 Qwen3-Embedding-8B 将查询向量化
    const queryEmbedding = await aiService.generateEmbedding(query);

    // 2. 向量相似度检索
    const searchResults = await this.vectorStore.searchWithEmbedding(queryEmbedding, topK);

    if (searchResults.length === 0) {
      return { context: '', sources: [] };
    }

    // 3. 构建上下文
    let context = '参考知识库内容：\n\n';
    const sources: SourceItem[] = [];

    searchResults.forEach((result, index) => {
      const { document, score } = result;

      // 添加到上下文
      context += `[来源${index + 1}] ${document.content}\n`;

      if (document.metadata.filename) {
        context += `(文件: ${document.metadata.filename}`;
      }
      if (document.metadata.category) {
        context += ` | 分类: ${document.metadata.category}`;
      }
      context += ` | 相似度: ${(score * 100).toFixed(1)}%)\n\n`;

      // 添加到引用列表
      sources.push({
        filename: document.metadata.filename,
        category: document.metadata.category,
        score: score,
        snippet: document.content.substring(0, 200), // 取前200字符作为摘要
        chunkIndex: document.metadata.chunkIndex
      });
    });

    return { context, sources };
  }

  /**
   * 构建RAG上下文 - 仅返回上下文字符串（向后兼容）
   */
  async buildRAGContext(query: string, apiKey: string, topK: number = 3): Promise<string> {
    const result = await this.buildRAGContextWithSources(query, apiKey, topK);
    return result.context;
  }

  /**
   * 获取相关文档
   */
  async getRelevantDocuments(query: string, apiKey: string, topK: number = 5): Promise<VectorSearchResult[]> {
    const aiService = new ModelScopeService(apiKey);
    const queryEmbedding = await aiService.generateEmbedding(query);
    return await this.vectorStore.searchWithEmbedding(queryEmbedding, topK);
  }

  /**
   * 添加文档到知识库
   */
  async addDocumentsToKnowledge(items: Array<{ content: string; metadata: any }>, apiKey: string): Promise<void> {
    const aiService = new ModelScopeService(apiKey);

    // 1. 使用 Qwen3-Embedding-8B 批量生成向量
    const texts = items.map(item => item.content);
    const embeddings = await aiService.generateEmbeddingsBatch(texts);

    // 2. 存储到向量库
    const documents = items.map((item, index) => ({
      id: `doc_${Date.now()}_${index}`,
      content: item.content,
      embedding: embeddings[index],
      metadata: item.metadata
    }));

    for (const doc of documents) {
      await this.vectorStore.addDocument(doc, apiKey);
    }
  }

  /**
   * 获取知识库统计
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
