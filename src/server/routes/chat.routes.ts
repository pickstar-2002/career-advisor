/**
 * Chat Routes
 */

import { Router } from 'express';
import chatService from '../services/chatService';

const router = Router();

/**
 * POST /api/chat/send
 * Send chat message (non-streaming)
 */
router.post('/send', async (req, res) => {
  try {
    const { message, conversationHistory, apiKey } = req.body;

    if (!message) {
      return res.status(400).json({
        success: false,
        error: '请输入消息内容'
      });
    }

    if (!apiKey) {
      return res.status(400).json({
        success: false,
        error: '请提供API密钥'
      });
    }

    const response = await chatService.processChat({
      message,
      conversationHistory,
      apiKey
    });

    res.json({
      success: true,
      response
    });
  } catch (error: any) {
    console.error('Chat Error:', error);
    res.status(500).json({
      success: false,
      error: error.message || '处理对话时发生错误'
    });
  }
});

/**
 * POST /api/chat/stream
 * Stream chat (SSE)
 */
router.post('/stream', async (req, res) => {
  try {
    const { message, conversationHistory, apiKey } = req.body;

    if (!message) {
      return res.status(400).json({
        success: false,
        error: '请输入消息内容'
      });
    }

    if (!apiKey) {
      return res.status(400).json({
        success: false,
        error: '请提供API密钥'
      });
    }

    // Set SSE headers
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    // Send start event
    res.write(`data: ${JSON.stringify({ type: 'start' })}\n\n`);

    // Stream processing
    const stream = chatService.processChatStream({
      message,
      conversationHistory,
      apiKey
    });

    for await (const chunk of stream) {
      res.write(`data: ${JSON.stringify({ type: 'content', data: chunk })}\n\n`);
    }

    // 获取知识库引用信息（从已保存的会话中获取，避免重复检索）
    const sources = chatService.getLastSessionSources();

    // Send end event with sources
    res.write(`data: ${JSON.stringify({ type: 'end', data: { sources } })}\n\n`);
    res.end();
  } catch (error: any) {
    console.error('Stream Error:', error);
    res.write(`data: ${JSON.stringify({ type: 'error', data: error.message })}\n\n`);
    res.end();
  }
});

export default router;
