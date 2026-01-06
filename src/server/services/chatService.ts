/**
 * Chat Service
 * 处理对话请求，整合 RAG 检索和 AI 生成
 */

import { ModelScopeService } from './modelscopeService';
import ragService, { SourceItem } from './ragService';
import { getKnowledgeLoader } from './initialKnowledgeLoader';

export interface ChatRequest {
  message: string;
  conversationHistory?: Array<{ role: string; content: string }>;
  apiKey: string;
  userProfile?: any;
}

// 全局存储当前会话的 sources（用于流式响应）
let currentSessionSources: SourceItem[] = [];

// 标记知识库是否已自动加载
let knowledgeAutoLoaded = false;

/**
 * 确保知识库已加载（如果为空则自动加载）
 */
async function ensureKnowledgeLoaded(apiKey: string): Promise<void> {
  const loader = getKnowledgeLoader();

  // 检查是否需要加载（已有数据则跳过）
  if (!loader.needsLoading()) {
    knowledgeAutoLoaded = true;
    return;
  }

  // 避免重复加载（但加载失败时会重试）
  if (knowledgeAutoLoaded) {
    return;
  }

  // 自动加载知识库
  console.log('[ChatService] 向量库为空，自动加载知识库数据...');
  try {
    await loader.loadAllKnowledge(apiKey);
    knowledgeAutoLoaded = true;
    console.log('[ChatService] 知识库自动加载完成');
  } catch (error) {
    console.error('[ChatService] 知识库自动加载失败:', error);
    // 加载失败时不设置标志，允许下次重试
  }
}

/**
 * 对话服务类
 */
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

**知识库引用要求**：
- 当你使用提供的知识库内容回答问题时，请在回复中明确说明引用来源
- 使用格式："根据[职业信息/行业资讯/面试题库/技能要求]知识库..."
- 如果引用了具体的知识库条目，可以说"基于知识库中的信息..."
- 这样可以让用户知道你的回答是基于可靠的知识来源

请用友好、专业的语言交流。`;

  /**
   * 处理对话请求
   */
  async processChat(request: ChatRequest): Promise<string> {
    const { message, conversationHistory = [], apiKey } = request;

    // 确保知识库已加载
    await ensureKnowledgeLoaded(apiKey);

    // 创建 AI 服务实例
    const aiService = new ModelScopeService(apiKey);

    // 1. RAG 检索（使用 Qwen3-Embedding-8B）- 失败时不阻止对话
    let ragContext = '';
    try {
      ragContext = await ragService.buildRAGContext(message, apiKey);
    } catch (error) {
      console.warn('[ChatService] RAG检索失败，继续无上下文对话:', error);
    }

    // 2. 构建消息列表
    const messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }> = [
      { role: 'system', content: this.systemPrompt }
    ];

    if (ragContext) {
      messages[0].content += `\n\n${ragContext}`;
    }

    messages.push(...conversationHistory as any);
    messages.push({ role: 'user', content: message });

    // 3. 生成回复（使用 Qwen3-VL-235B-A22B-Instruct）
    const response = await aiService.chat({
      messages,
      temperature: 0.7,
      maxTokens: 4000  // 增大token限制，支持更长的回复
    });

    return response;
  }

  /**
   * 流式处理对话请求
   */
  async *processChatStream(request: ChatRequest): AsyncGenerator<string> {
    const { message, conversationHistory = [], apiKey } = request;

    // 确保知识库已加载
    await ensureKnowledgeLoaded(apiKey);

    // 创建 AI 服务实例
    const aiService = new ModelScopeService(apiKey);

    // 1. RAG 检索（使用 Qwen3-Embedding-8B）- 失败时不阻止对话
    let ragContext = '';
    let ragSources: SourceItem[] = [];
    try {
      const ragResult = await ragService.buildRAGContextWithSources(message, apiKey);
      ragContext = ragResult.context;
      ragSources = ragResult.sources;
      // 保存到全局变量，供后续获取
      currentSessionSources = ragSources;
    } catch (error) {
      console.warn('[ChatService] RAG检索失败，继续无上下文对话:', error);
      currentSessionSources = [];
    }

    // 2. 构建消息列表
    const messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }> = [
      { role: 'system', content: this.systemPrompt }
    ];

    if (ragContext) {
      messages[0].content += `\n\n${ragContext}`;
    }

    messages.push(...conversationHistory as any);
    messages.push({ role: 'user', content: message });

    // 3. 流式生成回复（使用 Qwen3-VL-235B-A22B-Instruct）
    const stream = aiService.chatStream({
      messages,
      temperature: 0.7,
      maxTokens: 4000  // 增大token限制，支持更长的回复
    });

    for await (const chunk of stream) {
      yield chunk;
    }
  }

  /**
   * 获取最近一次对话的知识库引用
   */
  getLastSessionSources(): SourceItem[] {
    return currentSessionSources;
  }

  /**
   * 清除当前会话的 sources
   */
  clearSessionSources(): void {
    currentSessionSources = [];
  }
}

export default new ChatService();
