/**
 * Key Configuration Modal Component
 * Modal for configuring API keys (user keys or test keys)
 */

import React, { useState, useEffect } from 'react';
import { useKeyStore } from '../../store/keyStore';
import { TEST_KEYS } from '../../services/keyStorageService';

interface KeyConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

interface ValidationResult {
  modelscope: { valid: boolean; message: string };
  avatar: { valid: boolean; message: string };
}

export const KeyConfigModal: React.FC<KeyConfigModalProps> = ({
  isOpen,
  onClose,
  onConfirm
}) => {
  const { keys, setKeys, useTestKeys, setUseTestKeys, validateKeys } = useKeyStore();

  const [localKeys, setLocalKeys] = useState({
    modelscopeApiKey: keys.modelscopeApiKey || '',
    avatarAppId: keys.avatarAppId || '',
    avatarAppSecret: keys.avatarAppSecret || ''
  });

  const [showWarning, setShowWarning] = useState(false);
  const [validating, setValidating] = useState(false);
  const [validationResult, setValidationResult] = useState<ValidationResult | null>(null);

  // 填充测试密钥到输入框
  const handleFillTestKeys = () => {
    setLocalKeys({
      modelscopeApiKey: TEST_KEYS.modelscopeApiKey,
      avatarAppId: TEST_KEYS.avatarAppId,
      avatarAppSecret: TEST_KEYS.avatarAppSecret
    });
    setValidationResult(null);
    setShowWarning(false);
  };

  // 检查密钥有效性
  const handleValidateKeys = async () => {
    setValidating(true);
    setValidationResult(null);

    try {
      const response = await fetch('/api/validate/keys', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(localKeys)
      });

      const data = await response.json();

      if (data.success) {
        setValidationResult(data.data);
      } else {
        setValidationResult({
          modelscope: { valid: false, message: '验证失败' },
          avatar: { valid: false, message: '验证失败' }
        });
      }
    } catch (error) {
      setValidationResult({
        modelscope: { valid: false, message: '网络错误' },
        avatar: { valid: false, message: '网络错误' }
      });
    } finally {
      setValidating(false);
    }
  };

  const handleSave = () => {
    const validation = validateKeys();
    if (!validation.valid) {
      setShowWarning(true);
      return;
    }
    setKeys(localKeys);
    setUseTestKeys(false);
    onConfirm();
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl p-6 max-w-md w-full mx-4">
        <h2 className="text-xl font-bold text-gray-800 mb-4">配置API密钥</h2>

        {/* Test keys button */}
        <div className="mb-6">
          <button
            onClick={handleFillTestKeys}
            className="w-full py-3 px-4 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-xl font-medium hover:from-blue-600 hover:to-purple-600 transition shadow-lg"
          >
            🚀 使用内置测试密钥
          </button>
          <p className="text-xs text-gray-500 mt-2 text-center">
            点击按钮自动填充测试密钥，快速体验功能
          </p>
        </div>

        {/* Custom key inputs - always visible */}
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              魔搭社区 API Key
            </label>
            <div className="relative">
              <input
                type="password"
                value={localKeys.modelscopeApiKey}
                onChange={(e) => setLocalKeys({ ...localKeys, modelscopeApiKey: e.target.value })}
                placeholder="请输入魔搭社区API密钥"
                className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent pr-20 ${
                  validationResult?.modelscope.valid ? 'border-green-500 bg-green-50' :
                  validationResult?.modelscope.valid === false ? 'border-red-500 bg-red-50' :
                  'border-gray-300'
                }`}
              />
              {validationResult?.modelscope.valid && (
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-green-500">✓</span>
              )}
              {validationResult?.modelscope.valid === false && (
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-red-500">✗</span>
              )}
            </div>
            {validationResult?.modelscope.message && (
              <p className={`text-xs mt-1 ${validationResult.modelscope.valid ? 'text-green-600' : 'text-red-600'}`}>
                {validationResult.modelscope.message}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              数字人 App ID
            </label>
            <div className="relative">
              <input
                type="text"
                value={localKeys.avatarAppId}
                onChange={(e) => setLocalKeys({ ...localKeys, avatarAppId: e.target.value })}
                placeholder="请输入数字人App ID"
                className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent pr-20 ${
                  validationResult?.avatar.valid ? 'border-green-500 bg-green-50' :
                  validationResult?.avatar.valid === false ? 'border-red-500 bg-red-50' :
                  'border-gray-300'
                }`}
              />
              {validationResult?.avatar.valid && (
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-green-500">✓</span>
              )}
              {validationResult?.avatar.valid === false && (
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-red-500">✗</span>
              )}
            </div>
            {validationResult?.avatar.message && (
              <p className={`text-xs mt-1 ${validationResult.avatar.valid ? 'text-green-600' : 'text-red-600'}`}>
                {validationResult.avatar.message}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              数字人 App Secret
            </label>
            <div className="relative">
              <input
                type="password"
                value={localKeys.avatarAppSecret}
                onChange={(e) => setLocalKeys({ ...localKeys, avatarAppSecret: e.target.value })}
                placeholder="请输入数字人App Secret"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* 验证按钮 */}
          <button
            onClick={handleValidateKeys}
            disabled={validating}
            className={`w-full py-2 px-4 rounded-lg font-medium transition ${
              validating
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                : 'bg-purple-500 text-white hover:bg-purple-600'
            }`}
          >
            {validating ? '验证中...' : '🔍 检查密钥'}
          </button>

          {showWarning && (
            <div className="p-3 bg-red-50 text-red-700 rounded-lg text-sm">
              请填写完整的密钥信息
            </div>
          )}

          <div className="p-3 bg-yellow-50 text-yellow-700 rounded-lg text-sm">
            <strong>安全提示：</strong>密钥仅存储在您的浏览器本地，不会上传到服务器。
          </div>
        </div>

        {/* Buttons */}
        <div className="flex space-x-3 mt-6">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
          >
            取消
          </button>
          <button
            onClick={handleSave}
            className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition"
          >
            确认
          </button>
        </div>
      </div>
    </div>
  );
};

export default KeyConfigModal;
