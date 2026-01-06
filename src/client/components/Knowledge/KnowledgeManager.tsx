/**
 * Knowledge Manager Component
 * 知识库统计和管理组件
 */

import React, { useState, useEffect } from 'react';

interface KnowledgeStats {
  totalDocuments: number;
  categories: Record<string, number>;
  fileTypes: Record<string, number>;
}

interface KnowledgeManagerProps {
  onRefresh?: () => void;
  compact?: boolean; // 是否使用紧凑模式（在浮动面板中使用）
}

export const KnowledgeManager: React.FC<KnowledgeManagerProps> = ({ onRefresh, compact = false }) => {
  const [stats, setStats] = useState<KnowledgeStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await fetch('/api/knowledge/stats');
      const data = await response.json();
      if (data.success) {
        setStats(data.data);
      }
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleClearAll = async () => {
    if (!confirm('确定要清空所有知识库吗？此操作不可恢复。')) {
      return;
    }

    try {
      const response = await fetch('/api/knowledge/clear', {
        method: 'DELETE'
      });
      const data = await response.json();
      if (data.success) {
        alert('知识库已清空');
        fetchStats();
        onRefresh?.();
      }
    } catch (error) {
      console.error('Failed to clear:', error);
    }
  };

  if (loading) {
    return (
      <div className={`${compact ? 'text-white/60' : 'text-center text-gray-500'}`}>
        加载中...
      </div>
    );
  }

  // 内置知识库大类（只展示4个主分类）
  const builtinCategories = [
    { key: 'career', label: '职业信息', icon: '💼', color: 'blue', description: '10个职业方向' },
    { key: 'industry', label: '行业资讯', icon: '📊', color: 'green', description: '8个行业分析' },
    { key: 'interview', label: '面试题库', icon: '🎯', color: 'orange', description: '15个面试问题' },
    { key: 'skills', label: '技能要求', icon: '📚', color: 'purple', description: '10项核心技能' }
  ];

  // 紧凑模式：用于浮动气泡面板
  if (compact) {
    return (
      <div className="space-y-4">
        {/* 统计概览 */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-gradient-to-br from-blue-500/20 to-purple-500/20 backdrop-blur-sm rounded-xl p-4 text-center border border-white/10">
            <div className="text-2xl font-bold text-white">
              {stats?.totalDocuments || 0}
            </div>
            <div className="text-xs text-white/70 mt-1">知识文档</div>
          </div>
          <div className="bg-gradient-to-br from-green-500/20 to-teal-500/20 backdrop-blur-sm rounded-xl p-4 text-center border border-white/10">
            <div className="text-2xl font-bold text-white">
              {Object.keys(stats?.categories || {}).length}
            </div>
            <div className="text-xs text-white/70 mt-1">分类数量</div>
          </div>
        </div>

        {/* 内置知识库分类展示 - 始终显示4个大类 */}
        <div>
          <div className="text-xs text-white/60 mb-2 uppercase tracking-wide flex items-center justify-between">
            <span>📚 内置知识库</span>
            <span className="text-cyan-300">43 条数据</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {builtinCategories.map(cat => {
              const colorClasses = {
                blue: 'bg-blue-500/20 border-blue-500/30 text-blue-200',
                green: 'bg-green-500/20 border-green-500/30 text-green-200',
                orange: 'bg-orange-500/20 border-orange-500/30 text-orange-200',
                purple: 'bg-purple-500/20 border-purple-500/30 text-purple-200'
              };
              return (
                <div
                  key={cat.key}
                  className={`flex flex-col px-3 py-2 rounded-lg border backdrop-blur-sm ${colorClasses[cat.color as keyof typeof colorClasses]}`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium">{cat.icon} {cat.label}</span>
                  </div>
                  <span className="text-[10px] opacity-70 mt-0.5">{cat.description}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* 用户上传分类 */}
        {stats && Object.keys(stats.categories).length > 0 && (
          <div>
            <div className="text-xs text-white/60 mb-2 uppercase tracking-wide">
              📁 用户上传
            </div>
            <div className="space-y-2">
              {Object.entries(stats.categories)
                .filter(([key]) => !builtinCategories.find(c => c.key === key))
                .map(([category, count]) => (
                  <div key={category} className="flex items-center justify-between bg-white/5 backdrop-blur-sm rounded-lg px-3 py-2 border border-white/10">
                    <span className="text-sm text-white/80">{getCategoryLabel(category)}</span>
                    <span className="text-xs font-medium text-amber-300 bg-amber-500/20 px-2 py-1 rounded-full">
                      {count}
                    </span>
                  </div>
                ))}
              {Object.entries(stats.categories).filter(([key]) => !builtinCategories.find(c => c.key === key)).length === 0 && (
                <div className="text-xs text-white/40 text-center py-2">
                  暂无用户上传文档
                </div>
              )}
            </div>
          </div>
        )}

        {/* 文件类型 */}
        {stats && Object.keys(stats.fileTypes).length > 0 && (
          <div>
            <div className="text-xs text-white/60 mb-2 uppercase tracking-wide">文件类型</div>
            <div className="flex flex-wrap gap-2">
              {Object.entries(stats.fileTypes).map(([type, count]) => (
                <span key={type} className="px-2 py-1 bg-white/10 text-white/70 rounded-full text-xs border border-white/20">
                  {type.toUpperCase()}: {count}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* 清空按钮 */}
        <button
          onClick={handleClearAll}
          className="w-full px-4 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-300 rounded-lg transition text-sm border border-red-500/30"
        >
          🗑️ 清空知识库
        </button>
      </div>
    );
  }

  // 标准模式
  return (
    <div className="bg-white rounded-2xl shadow-lg p-6">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-lg font-semibold text-gray-800">知识库管理</h3>
        <button
          onClick={handleClearAll}
          className="px-4 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition"
        >
          清空知识库
        </button>
      </div>

      <div className="space-y-4">
        {/* 内置知识库 - 始终显示 */}
        <div>
          <h4 className="text-sm font-medium text-gray-700 mb-3 flex items-center">
            📚 内置知识库
            <span className="ml-2 text-xs font-normal text-gray-500">(43 条数据)</span>
          </h4>
          <div className="grid grid-cols-2 gap-3">
            {builtinCategories.map(cat => {
              const colorClasses = {
                blue: 'bg-blue-50 border-blue-200 text-blue-700',
                green: 'bg-green-50 border-green-200 text-green-700',
                orange: 'bg-orange-50 border-orange-200 text-orange-700',
                purple: 'bg-purple-50 border-purple-200 text-purple-700'
              };
              return (
                <div
                  key={cat.key}
                  className={`p-3 rounded-lg border ${colorClasses[cat.color as keyof typeof colorClasses]}`}
                >
                  <div className="font-medium text-sm mb-1">{cat.icon} {cat.label}</div>
                  <div className="text-xs opacity-75">{cat.description}</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 用户上传统计 */}
        {stats && stats.totalDocuments > 0 && (
          <>
            <div className="border-t pt-4">
              <h4 className="text-sm font-medium text-gray-700 mb-3">📁 用户上传统计</h4>
              <div className="grid grid-cols-2 gap-3 mb-4">
                <div className="p-3 bg-blue-50 rounded-lg">
                  <div className="text-xl font-bold text-blue-600">{stats.totalDocuments}</div>
                  <div className="text-xs text-blue-700">文档总数</div>
                </div>
                <div className="p-3 bg-green-50 rounded-lg">
                  <div className="text-xl font-bold text-green-600">
                    {Object.keys(stats.categories).length}
                  </div>
                  <div className="text-xs text-green-700">分类数量</div>
                </div>
              </div>

              {/* 文件类型 */}
              {Object.keys(stats.fileTypes).length > 0 && (
                <div className="mb-4">
                  <div className="text-xs text-gray-600 mb-2">文件类型</div>
                  <div className="flex flex-wrap gap-2">
                    {Object.entries(stats.fileTypes).map(([type, count]) => (
                      <span key={type} className="px-2 py-1 bg-gray-100 text-gray-700 rounded-full text-xs">
                        {type.toUpperCase()}: {count}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </>
        )}

        {!stats || stats.totalDocuments === 0 ? (
          <div className="text-center text-gray-500 py-8 bg-gray-50 rounded-lg">
            <div className="text-4xl mb-2">📭</div>
            <p>暂无用户上传文档</p>
            <p className="text-xs mt-1">可以使用内置知识库或上传自定义文件</p>
          </div>
        ) : null}
      </div>
    </div>
  );
};

/**
 * 获取分类的中文名称
 */
function getCategoryLabel(category: string): string {
  const labels: Record<string, string> = {
    career: '职业信息',
    industry: '行业资讯',
    interview: '面试题库',
    skills: '技能要求',
    company: '公司信息',
    general: '通用知识',
    other: '其他'
  };
  return labels[category] || category;
}

export default KnowledgeManager;
