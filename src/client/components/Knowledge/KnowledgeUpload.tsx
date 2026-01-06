/**
 * Knowledge Upload Component
 * Allows users to upload files to the knowledge base
 */

import React, { useState, useRef } from 'react';
import { useKeyStore } from '../../store/keyStore';

interface UploadResult {
  filename: string;
  chunksCount: number;
  category: string;
}

interface KnowledgeUploadProps {
  onUploadSuccess?: (result: UploadResult) => void;
}

export const KnowledgeUpload: React.FC<KnowledgeUploadProps> = ({ onUploadSuccess }) => {
  const { getCurrentKeys } = useKeyStore();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [category, setCategory] = useState('career');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState('');

  const supportedFormats = ['.txt', '.md', '.pdf', '.docx'];

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const ext = '.' + file.name.split('.').pop()?.toLowerCase();
      if (!supportedFormats.includes(ext)) {
        setError(`不支持的文件格式。支持的格式：${supportedFormats.join(', ')}`);
        return;
      }
      setSelectedFile(file);
      setError('');
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      setError('请选择文件');
      return;
    }

    const keys = getCurrentKeys();
    if (!keys.modelscopeApiKey) {
      setError('请先配置API密钥');
      return;
    }

    setIsUploading(true);
    setError('');
    setUploadProgress(0);

    try {
      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('category', category);
      formData.append('apiKey', keys.modelscopeApiKey);

      const xhr = new XMLHttpRequest();

      xhr.upload.addEventListener('progress', (e) => {
        if (e.lengthComputable) {
          const progress = Math.round((e.loaded / e.total) * 100);
          setUploadProgress(progress);
        }
      });

      xhr.addEventListener('load', () => {
        if (xhr.status === 200) {
          const response = JSON.parse(xhr.responseText);
          if (response.success) {
            onUploadSuccess?.(response.data);
            setSelectedFile(null);
            setCategory('career');
            setUploadProgress(0);
          } else {
            setError(response.error || '上传失败');
          }
        } else {
          setError('上传失败');
        }
        setIsUploading(false);
      });

      xhr.addEventListener('error', () => {
        setError('网络错误，上传失败');
        setIsUploading(false);
      });

      xhr.open('POST', '/api/knowledge/upload');
      xhr.send(formData);
    } catch (err: any) {
      setError(err.message || '上传失败');
      setIsUploading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">
        上传知识库文件
      </h3>

      {/* File selection */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          选择文件
        </label>
        <div className="flex items-center space-x-3">
          <input
            ref={fileInputRef}
            type="file"
            accept={supportedFormats.join(',')}
            onChange={handleFileSelect}
            className="hidden"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
          >
            选择文件
          </button>
          {selectedFile && (
            <span className="text-sm text-gray-600 truncate max-w-xs">
              {selectedFile.name}
            </span>
          )}
        </div>
      </div>

      {/* Category selection */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          知识分类
        </label>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
        >
          <option value="career">职业信息</option>
          <option value="industry">行业资讯</option>
          <option value="interview">面试题库</option>
          <option value="skills">技能要求</option>
          <option value="company">公司信息</option>
          <option value="other">其他</option>
        </select>
      </div>

      {/* Progress bar */}
      {isUploading && (
        <div className="mb-4">
          <div className="flex justify-between text-sm text-gray-600 mb-1">
            <span>处理中...</span>
            <span>{uploadProgress}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-blue-500 h-2 rounded-full transition-all"
              style={{ width: `${uploadProgress}%` }}
            />
          </div>
        </div>
      )}

      {/* Error message */}
      {error && (
        <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-lg text-sm">
          {error}
        </div>
      )}

      {/* Info message */}
      <div className="mb-4 p-3 bg-blue-50 text-blue-700 rounded-lg text-sm">
        <strong>支持的文件格式：</strong>
        <ul className="mt-1 list-disc list-inside">
          <li>TXT - 纯文本文件</li>
          <li>MD - Markdown文档</li>
          <li>PDF - PDF文档</li>
          <li>DOCX - Word文档</li>
        </ul>
      </div>

      {/* Upload button */}
      <button
        onClick={handleUpload}
        disabled={!selectedFile || isUploading}
        className={`w-full py-3 rounded-lg font-medium transition ${
          !selectedFile || isUploading
            ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
            : 'bg-blue-500 text-white hover:bg-blue-600'
        }`}
      >
        {isUploading ? '处理中...' : '上传并处理'}
      </button>
    </div>
  );
};

export default KnowledgeUpload;
