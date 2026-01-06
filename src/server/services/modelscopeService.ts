/**
 * ModelScope AI Service
 * 使用 OpenAI 兼容 API 连接魔搭社区
 * 支持两个模型:
 * - Qwen3-Embedding-8B (向量化模型)
 * - Qwen3-VL-235B-A22B-Instruct (对话模型)
 */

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

/**
 * 魔搭AI服务类
 * 使用 OpenAI SDK 连接魔搭社区 API
 */
export class ModelScopeService {
  private client: OpenAI;
  // 向量化模型 - Qwen3-Embedding-8B
  private embeddingModel: string = 'Qwen/Qwen3-Embedding-8B';
  // 对话模型 - Qwen3-VL-235B-A22B-Instruct
  private chatModel: string = 'Qwen/Qwen3-VL-235B-A22B-Instruct';

  constructor(apiKey: string) {
    // 使用 OpenAI 兼容 API 连接魔搭社区
    this.client = new OpenAI({
      apiKey: apiKey,
      baseURL: 'https://api-inference.modelscope.cn/v1'
    });
  }

  /**
   * 普通对话（非流式）
   */
  async chat(options: ChatStreamOptions): Promise<string> {
    try {
      const response = await this.client.chat.completions.create({
        model: this.chatModel,
        messages: options.messages as any,
        temperature: options.temperature || 0.7,
        max_tokens: options.maxTokens || 2000
      });

      return response.choices[0]?.message?.content || '';
    } catch (error) {
      console.error('ModelScope API Error:', error);
      throw new Error('AI服务调用失败');
    }
  }

  /**
   * 流式对话
   */
  async *chatStream(options: ChatStreamOptions): AsyncGenerator<string> {
    try {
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
    } catch (error) {
      console.error('ModelScope Stream Error:', error);
      throw new Error('AI流式服务调用失败');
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
    try {
      console.log('[Embedding] Request:', {
        model: this.embeddingModel,
        textLength: text.length,
        textPreview: text.substring(0, 50)
      });

      const response = await this.client.embeddings.create({
        model: this.embeddingModel,
        input: text,
        encoding_format: 'float'
      });

      // 魔搭API返回的是字符串格式，需要解析
      let parsedResponse: any;

      // 如果response是字符串，解析为JSON对象
      if (typeof response === 'string') {
        parsedResponse = JSON.parse(response);
        console.log('[Embedding] Parsed JSON string response');
      } else {
        parsedResponse = response;
      }

      // 检查data数组
      if (!parsedResponse?.data || !Array.isArray(parsedResponse.data)) {
        console.error('[Embedding] No data array in response:', parsedResponse);
        throw new Error('API响应格式错误: 缺少data数组');
      }

      const embedding = parsedResponse.data[0]?.embedding;
      if (!embedding || !Array.isArray(embedding)) {
        console.error('[Embedding] No embedding in data[0]:', parsedResponse.data[0]);
        throw new Error('API响应格式错误: 缺少embedding字段');
      }

      console.log('[Embedding] Success:', {
        embeddingLength: embedding.length,
        sampleValues: embedding.slice(0, 5)
      });

      return Array.from(embedding);
    } catch (error: any) {
      console.error('[Embedding] API Error:', {
        message: error.message,
        status: error.status,
        statusText: error.statusText,
        data: error.response?.data || 'No response data'
      });
      throw new Error(`向量化服务调用失败: ${error.message}`);
    }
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

export default ModelScopeService;
