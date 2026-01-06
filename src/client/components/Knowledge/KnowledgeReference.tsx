/**
 * Knowledge Reference Component
 * 可伸缩的知识库引用展示组件
 */

import React, { useState } from 'react';

export interface SourceItem {
  filename?: string;
  category?: string;
  score?: number;
  snippet?: string;
  chunkIndex?: number;
}

interface KnowledgeReferenceProps {
  sources?: SourceItem[];
}

/**
 * 可伸缩的知识库引用组件
 */
export const KnowledgeReference: React.FC<KnowledgeReferenceProps> = ({ sources }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  // 没有引用数据时不显示
  if (!sources || sources.length === 0) {
    return null;
  }

  return (
    <div className="mt-4 border-t border-white/10 pt-3">
      {/* 可点击的标题栏 */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-between py-2 px-3 text-left hover:bg-white/5 rounded-lg transition group"
      >
        <div className="flex items-center space-x-2">
          <span className="text-base">📚</span>
          <span className="text-sm text-white/90 font-medium">
            参考了 {sources.length} 条知识库内容
          </span>
          <span className="text-xs text-white/50">点击展开详情</span>
        </div>
        <span
          className={`text-white/60 transition-transform duration-200 ${
            isExpanded ? 'rotate-180' : ''
          }`}
        >
          ▼
        </span>
      </button>

      {/* 可伸缩的引用详情 */}
      <div
        className={`overflow-hidden transition-all duration-300 ease-in-out ${
          isExpanded ? 'max-h-80 opacity-100' : 'max-h-0 opacity-0'
        }`}
      >
        <div className="space-y-2 pt-2 overflow-y-auto pr-1 custom-scrollbar" style={{ maxHeight: '280px' }}>
          {sources.map((source, idx) => (
            <div
              key={idx}
              className="bg-white/5 backdrop-blur-sm rounded-lg p-3 hover:bg-white/10 transition"
            >
              {/* 标题行：来源名称和分类标签 */}
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-2">
                  <span className="text-sm font-medium text-white">
                    {getSourceName(source)}
                  </span>
                  {source.chunkIndex !== undefined && (
                    <span className="text-xs px-1.5 py-0.5 bg-white/10 text-white/50 rounded">
                      第{source.chunkIndex + 1}条
                    </span>
                  )}
                </div>
                {source.category && (
                  <span className="text-xs px-2.5 py-1 bg-cyan-500/20 text-cyan-300 rounded-full border border-cyan-500/30">
                    {getCategoryLabel(source.category)}
                  </span>
                )}
              </div>

              {/* 相似度进度条 */}
              {source.score !== undefined && (
                <div className="flex items-center space-x-2 mb-2">
                  <span className="text-xs text-white/50 w-12">相关度</span>
                  <div className="flex-1 h-2 bg-white/10 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        source.score > 0.8
                          ? 'bg-gradient-to-r from-green-400 to-emerald-400'
                          : source.score > 0.6
                          ? 'bg-gradient-to-r from-cyan-400 to-blue-400'
                          : 'bg-gradient-to-r from-yellow-400 to-orange-400'
                      }`}
                      style={{ width: `${Math.max(source.score * 100, 5)}%` }}
                    />
                  </div>
                  <span className={`text-xs font-medium w-10 text-right ${
                    source.score > 0.8 ? 'text-green-400' :
                    source.score > 0.6 ? 'text-cyan-400' :
                    'text-yellow-400'
                  }`}>
                    {(source.score * 100).toFixed(0)}%
                  </span>
                </div>
              )}

              {/* 内容摘要 */}
              {source.snippet && (
                <div className="text-xs text-white/70 bg-white/5 rounded px-3 py-2 border-l-2 border-cyan-400/50">
                  <span className="text-white/40 mr-1">摘要：</span>
                  {source.snippet.length > 120
                    ? source.snippet.substring(0, 120) + '...'
                    : source.snippet}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

/**
 * 获取来源的中文名称
 */
function getSourceName(source: SourceItem): string {
  const filename = source.filename;

  if (!filename) {
    return '知识库';
  }

  // 根据文件名映射到中文
  const nameMap: Record<string, string> = {
    'careers.json': '职业信息库',
    'industries.json': '行业资讯库',
    'interview.json': '面试题库',
    'skills.json': '技能要求库'
  };

  // 移除.json后缀并查找映射
  const key = filename.toLowerCase();
  if (nameMap[key]) {
    return nameMap[key];
  }

  // 如果没有映射，返回通用的中文名称
  const category = source.category;
  if (category) {
    return getCategoryLabel(category);
  }

  return '知识库';
}

/**
 * 获取分类的中文名称
 */
function getCategoryLabel(category: string): string {
  const labels: Record<string, string> = {
    tech: '技术类',
    career: '职业发展',
    industry: '行业分析',
    interview: '面试相关',
    skills: '技能要求',
    company: '公司信息',
    general: '通用知识',
    other: '其他',
    // 兼容旧的分类
    career_info: '职业信息',
    industry_info: '行业资讯',
    interview_questions: '面试题库',
    skill_requirements: '技能要求'
  };
  return labels[category] || category;
}

export default KnowledgeReference;
