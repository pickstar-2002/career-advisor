/**
 * Vector Store Service
 * 内存向量存储服务，支持 JSON 持久化
 */

import * as fs from 'fs';
import * as path from 'path';

export interface VectorDocument {
  id: string;
  content: string;
  embedding: number[];
  metadata: {
    filename?: string;
    category?: string;
    chunkIndex?: number;
    fileType?: string;
    [key: string]: any;
  };
}

export interface SearchResult {
  document: VectorDocument;
  score: number;
}

/**
 * 向量存储服务类 (内存存储 + JSON持久化)
 */
export class VectorStoreService {
  private documents: Map<string, VectorDocument> = new Map();
  private storagePath: string;

  constructor(storagePath?: string) {
    this.storagePath = storagePath || path.join(process.cwd(), 'data', 'vectors.json');
    this.loadFromFile();
  }

  /**
   * 添加文档（需要外部生成 embedding）
   */
  async addDocument(document: Omit<VectorDocument, 'embedding'>, apiKey: string): Promise<void> {
    // 注意：这个方法已废弃，请使用 addDocumentWithEmbedding
    // 保留以兼容旧代码
    const { ModelScopeService } = await import('./modelscopeService');
    const aiService = new ModelScopeService(apiKey);
    const embedding = await aiService.generateEmbedding(document.content);

    const fullDoc: VectorDocument = {
      ...document,
      embedding
    };

    this.documents.set(fullDoc.id, fullDoc);
    this.saveToFile();
  }

  /**
   * 添加文档（使用已生成的 embedding）
   */
  addDocumentWithEmbedding(document: VectorDocument): void {
    this.documents.set(document.id, document);
    this.saveToFile();
  }

  /**
   * 批量添加文档
   */
  async addDocuments(documents: Omit<VectorDocument, 'embedding'>[], apiKey: string): Promise<void> {
    for (const doc of documents) {
      await this.addDocument(doc, apiKey);
    }
  }

  /**
   * 计算余弦相似度
   */
  private cosineSimilarity(vec1: number[], vec2: number[]): number {
    let dotProduct = 0;
    let norm1 = 0;
    let norm2 = 0;

    for (let i = 0; i < vec1.length; i++) {
      dotProduct += vec1[i] * vec2[i];
      norm1 += vec1[i] * vec1[i];
      norm2 += vec2[i] * vec2[i];
    }

    return dotProduct / (Math.sqrt(norm1) * Math.sqrt(norm2));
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

    // 按相似度排序
    results.sort((a, b) => b.score - a.score);

    // 返回前 topK 个结果
    return results.slice(0, topK);
  }

  /**
   * 搜索相似文档（需要生成 embedding）
   */
  async search(query: string, apiKey: string, topK: number = 5): Promise<SearchResult[]> {
    const { ModelScopeService } = await import('./modelscopeService');
    const aiService = new ModelScopeService(apiKey);
    const queryEmbedding = await aiService.generateEmbedding(query);
    return this.searchWithEmbedding(queryEmbedding, topK);
  }

  /**
   * 删除文档
   */
  deleteDocument(id: string): void {
    this.documents.delete(id);
    this.saveToFile();
  }

  /**
   * 清空所有文档
   */
  clear(): void {
    this.documents.clear();
    this.saveToFile();
  }

  /**
   * 获取所有文档
   */
  getAllDocuments(): VectorDocument[] {
    return Array.from(this.documents.values());
  }

  /**
   * 保存到文件
   */
  private saveToFile(): void {
    try {
      const dir = path.dirname(this.storagePath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }

      const data = Array.from(this.documents.entries());
      fs.writeFileSync(this.storagePath, JSON.stringify(data, null, 2));
    } catch (error) {
      console.error('Failed to save vectors:', error);
    }
  }

  /**
   * 从文件加载
   */
  private loadFromFile(): void {
    try {
      if (fs.existsSync(this.storagePath)) {
        const data = fs.readFileSync(this.storagePath, 'utf-8');
        const entries = JSON.parse(data);
        this.documents = new Map(entries);
        console.log(`Loaded ${this.documents.size} documents from vector store`);
      }
    } catch (error) {
      console.error('Failed to load vectors:', error);
    }
  }

  /**
   * 重建向量索引 (用于更新 embedding 模型后)
   */
  async rebuildIndex(apiKey: string): Promise<void> {
    const docs = this.getAllDocuments();
    this.documents.clear();

    const { ModelScopeService } = await import('./modelscopeService');
    const aiService = new ModelScopeService(apiKey);

    for (const doc of docs) {
      const embedding = await aiService.generateEmbedding(doc.content);
      this.documents.set(doc.id, { ...doc, embedding });
    }

    this.saveToFile();
    console.log('Vector index rebuilt successfully');
  }
}

// 单例模式
let vectorStoreInstance: VectorStoreService | null = null;

export const getVectorStore = (storagePath?: string): VectorStoreService => {
  if (!vectorStoreInstance) {
    vectorStoreInstance = new VectorStoreService(storagePath);
  }
  return vectorStoreInstance;
};

export default VectorStoreService;
