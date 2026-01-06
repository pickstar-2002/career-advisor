/**
 * Validation Routes
 * Routes for validating API keys
 */

import { Router } from 'express';
import { ModelScopeService } from '../services/modelscopeService';

const router = Router();

/**
 * POST /api/validate/keys
 * Validate API keys
 */
router.post('/keys', async (req, res) => {
  try {
    const { modelscopeApiKey, avatarAppId, avatarAppSecret } = req.body;

    const results: any = {
      modelscope: { valid: false, message: '' },
      avatar: { valid: false, message: '' }
    };

    // 验证魔搭API密钥
    if (modelscopeApiKey) {
      try {
        // 创建服务实例
        const aiService = new ModelScopeService(modelscopeApiKey);

        // 发送一个简单的测试请求
        const testResponse = await aiService.chat({
          messages: [
            { role: 'system', content: 'You are a helpful assistant.' },
            { role: 'user', content: 'Hi' }
          ],
          temperature: 0.7,
          maxTokens: 10
        });

        if (testResponse) {
          results.modelscope.valid = true;
          results.modelscope.message = '密钥有效';
        }
      } catch (error: any) {
        results.modelscope.valid = false;
        results.modelscope.message = error.message || '密钥无效';
      }
    } else {
      results.modelscope.message = '未提供密钥';
    }

    // 验证数字人密钥
    if (avatarAppId && avatarAppSecret) {
      // 基本格式验证
      if (avatarAppId.length > 0 && avatarAppSecret.length > 0) {
        results.avatar.valid = true;
        results.avatar.message = '密钥格式正确（完整验证需要连接数字人）';
      } else {
        results.avatar.message = '密钥不能为空';
      }
    } else {
      results.avatar.message = '未提供密钥';
    }

    res.json({
      success: true,
      data: results
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message || '验证失败'
    });
  }
});

export default router;
