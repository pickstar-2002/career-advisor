/**
 * Chat Service
 * 前端API服务 - 支持SSE流式接收后端AI响应
 */

import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api';

export interface ChatRequest {
  message: string;
  conversationHistory?: Array<{ role: string; content: string }>;
  apiKey: string;
  userProfile?: any;
}

export interface ChatResponse {
  success: boolean;
  response?: string;
  error?: string;
}

/**
 * 发送对话消息（非流式）
 */
export async function sendMessage(request: ChatRequest): Promise<ChatResponse> {
  try {
    const response = await axios.post(`${API_BASE}/chat/send`, request);
    return response.data;
  } catch (error: any) {
    return {
      success: false,
      error: error.response?.data?.error || '网络请求失败'
    };
  }
}

/**
 * 流式发送对话消息（SSE）
 *
 * @param request 对话请求参数
 * @param onChunk 每收到一个文本块触发
 * @param onComplete 完成时触发 (可选sources参数)
 * @param onError 错误时触发
 */
export async function sendMessageStream(
  request: ChatRequest,
  onChunk: (chunk: string) => void,
  onComplete: (sources?: any[]) => void,
  onError: (error: string) => void
): Promise<void> {
  try {
    console.log('[ChatService] Starting stream request:', request.message);
    const response = await fetch(`${API_BASE}/chat/stream`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(request)
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const reader = response.body?.getReader();
    if (!reader) throw new Error('无法读取响应流');

    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) {
        console.log('[ChatService] Stream complete');
        onComplete();
        break;
      }

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const data = line.slice(6).trim();
          if (!data || data === '[DONE]') {
            onComplete();
            return;
          }

          try {
            const parsed = JSON.parse(data);

            if (parsed.type === 'start') {
              console.log('[ChatService] Stream started');
            } else if (parsed.type === 'content') {
              console.log('[ChatService] Received chunk:', parsed.data);
              onChunk(parsed.data);
            } else if (parsed.type === 'end') {
              console.log('[ChatService] Stream ended with sources:', parsed.data);
              onComplete(parsed.data?.sources);
              return;
            } else if (parsed.type === 'error') {
              console.error('[ChatService] Stream error:', parsed.data);
              onError(parsed.data);
              return;
            }
          } catch (e) {
            console.warn('[ChatService] Failed to parse SSE data:', data, e);
          }
        }
      }
    }
  } catch (error: any) {
    console.error('[ChatService] Stream request failed:', error);
    onError(error.message || '流式请求失败');
  }
}

export default {
  sendMessage,
  sendMessageStream
};
