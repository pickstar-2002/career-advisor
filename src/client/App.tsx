/**
 * Main App Component
 * AI Career Advisor - 择业顾问
 */

import React, { useEffect, useRef, useState } from 'react';
import AvatarContainer from './components/Avatar/AvatarContainer';
import { AvatarController } from './components/Avatar/AvatarController';
import KeyConfigModal from './components/KeyConfig/KeyConfigModal';
import { KnowledgeUpload } from './components/Knowledge/KnowledgeUpload';
import { KnowledgeManager } from './components/Knowledge/KnowledgeManager';
import { KnowledgeReference } from './components/Knowledge/KnowledgeReference';
import { useChatStore } from './store/chatStore';
import { useKeyStore } from './store/keyStore';
import { sendMessageStream } from './services/chatService';

function App() {
  const controllerRef = useRef<AvatarController | null>(null);

  const {
    messages,
    addMessage,
    setProcessing,
    currentResponse,
    setCurrentResponse,
    appendCurrentResponse,
    clearMessages,
    getConversationHistory
  } = useChatStore();

  const {
    getCurrentKeys,
    isConfigured,
    isConfigured: isKeyConfigured
  } = useKeyStore();

  const [input, setInput] = useState('');
  const [showKeyConfig, setShowKeyConfig] = useState(false);
  const [activeTab, setActiveTab] = useState<'chat' | 'knowledge'>('chat');
  const [showKnowledgeUpload, setShowKnowledgeUpload] = useState(false);
  const [showQuickActions, setShowQuickActions] = useState(false);
  const [showKnowledgePanel, setShowKnowledgePanel] = useState(false);
  const quickActionsButtonRef = useRef<HTMLButtonElement>(null);

  // 处理快捷咨询按钮点击
  const handleToggleQuickActions = () => {
    if (showKnowledgePanel) {
      setShowKnowledgePanel(false);
    }
    setShowQuickActions(!showQuickActions);
  };

  // 处理知识库按钮点击
  const handleToggleKnowledge = () => {
    if (showQuickActions) {
      setShowQuickActions(false);
    }
    setShowKnowledgePanel(!showKnowledgePanel);
  };

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Check if keys are configured on mount
  useEffect(() => {
    if (!isKeyConfigured) {
      setShowKeyConfig(true);
    }
  }, []);

  // Auto scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, currentResponse]);

  // ==================== 核心整合逻辑：UI + 数字人并行 ====================
  const handleSendMessage = async (messageOverride?: string) => {
    const messageToSend = messageOverride || input;
    if (!messageToSend.trim()) return;

    const keys = getCurrentKeys();
    if (!keys.modelscopeApiKey) {
      alert('请先配置API密钥');
      setShowKeyConfig(true);
      return;
    }

    // 1. 添加用户消息
    addMessage({
      id: Date.now().toString(),
      role: 'user',
      content: messageToSend,
      timestamp: Date.now()
    });

    const messageText = messageToSend;
    if (!messageOverride) {
      setInput('');
    }
    setProcessing(true);
    setCurrentResponse('');

    // 数字人进入倾听状态
    controllerRef.current?.setListen();

    // 获取对话历史
    const history = getConversationHistory();

    // ==================== 流式说话状态追踪 ====================
    let isFirstChunk = true;       // 标记是否第一段
    let speakingBuffer = '';        // 数字人说话缓冲区

    // ==================== 开始SSE流式请求 ====================
    await sendMessageStream(
      {
        message: messageText,
        conversationHistory: history,
        apiKey: keys.modelscopeApiKey
      },

      // ==================== onChunk: 每收到文本块 ====================
      (chunk: string) => {
        console.log('[App] 收到流式内容:', chunk);

        // 1. 更新UI显示（富文本累积）
        appendCurrentResponse(chunk);

        // 2. 数字人说话 - 智能分段策略
        if (controllerRef.current) {
          speakingBuffer += chunk;

          // 分段条件：
          // - 累积长度 >= 15 字符
          // - 或遇到标点符号
          if (speakingBuffer.length >= 15 || /[。！？，、；：.!?,:;]/.test(chunk)) {
            controllerRef.current.speakStream(
              speakingBuffer,      // 文本片段
              isFirstChunk,        // 首段标记
              false                // 非结束
            );
            speakingBuffer = '';
            isFirstChunk = false;
          }
        }
      },

      // ==================== onComplete: 流式完成 ====================
      (sources?: any[]) => {
        console.log('[App] 流式完成, sources:', sources);

        // 发送剩余内容给数字人
        if (controllerRef.current && speakingBuffer) {
          controllerRef.current.speakStream(speakingBuffer, isFirstChunk, true);
        } else {
          controllerRef.current?.endStream();
        }

        // 获取当前完整响应
        const fullResponse = useChatStore.getState().currentResponse;

        // 保存到历史消息
        addMessage({
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: fullResponse,
          timestamp: Date.now(),
          sources: sources
        });

        // 清理状态
        setCurrentResponse('');
        setProcessing(false);
      },

      // ==================== onError: 错误处理 ====================
      (error: string) => {
        console.error('[App] 对话错误:', error);
        addMessage({
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: `抱歉，我遇到了一些问题。请稍后再试。\n\n错误信息：${error}`,
          timestamp: Date.now()
        });
        setCurrentResponse('');
        setProcessing(false);
        controllerRef.current?.setIdle();
      }
    );

    // 数字人进入思考状态
    controllerRef.current?.setThink();
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSendMessage();
    }
  };

  // ==================== 富文本格式化 ====================
  /**
   * 富文本格式化 - 完整支持 Markdown 格式
   * 将 Markdown 语法转换为 HTML 富文本
   */
  const formatContent = (content: string) => {
    // 先处理代码块（避免被其他规则干扰）
    const codeBlockRegex = /```(\w*)\n([\s\S]*?)```/g;
    const inlineCodeRegex = /`([^`]+)`/g;

    // 分割内容：代码块 + 其他内容
    const parts: Array<{ type: 'code' | 'text', content: string, language?: string }> = [];
    let lastIndex = 0;
    let match;

    // 提取代码块
    while ((match = codeBlockRegex.exec(content)) !== null) {
      // 添加代码块前的普通文本
      if (match.index > lastIndex) {
        parts.push({
          type: 'text',
          content: content.substring(lastIndex, match.index)
        });
      }
      // 添加代码块
      parts.push({
        type: 'code',
        content: match[2].trim(),
        language: match[1]
      });
      lastIndex = codeBlockRegex.lastIndex;
    }
    // 添加剩余的普通文本
    if (lastIndex < content.length) {
      parts.push({
        type: 'text',
        content: content.substring(lastIndex)
      });
    }

    // 如果没有代码块，整个内容作为普通文本处理
    if (parts.length === 0) {
      parts.push({ type: 'text', content });
    }

    // 渲染每个部分
    return parts.map((part, idx) => {
      if (part.type === 'code') {
        return (
          <pre key={idx} className="bg-black/30 rounded-lg p-4 my-3 overflow-x-auto">
            <code className="text-sm text-green-400 whitespace-pre-wrap">{part.content}</code>
          </pre>
        );
      }

      // 处理普通文本的 Markdown 格式
      return part.content.split('\n').map((line, lineIdx) => {
        if (!line.trim()) {
          return <br key={`${idx}-${lineIdx}`} />;
        }

        // 1. 处理标题 (# ## ### #### ##### ######)
        const headingMatch = line.match(/^(#{1,6})\s+(.+)$/);
        if (headingMatch) {
          const level = headingMatch[1].length;
          const text = headingMatch[2];
          const fontSize = {
            1: 'text-2xl font-bold',
            2: 'text-xl font-bold',
            3: 'text-lg font-bold',
            4: 'text-base font-bold',
            5: 'text-sm font-bold',
            6: 'text-xs font-bold'
          }[level as keyof typeof fontSize] || 'text-base font-bold';
          return (
            <h1 key={`${idx}-${lineIdx}`} className={`${fontSize} mt-4 mb-2 text-white`} dangerouslySetInnerHTML={{ __html: formatInlineMarkdown(text) }} />
          );
        }

        // 2. 处理无序列表 (- * +)
        const unorderedListMatch = line.match(/^[\-\*+]\s+(.+)$/);
        if (unorderedListMatch) {
          return (
            <div key={`${idx}-${lineIdx}`} className="flex items-start ml-4 my-1">
              <span className="text-white mr-2">•</span>
              <span className="flex-1" dangerouslySetInnerHTML={{ __html: formatInlineMarkdown(unorderedListMatch[1]) }} />
            </div>
          );
        }

        // 3. 处理有序列表 (1. 2. 3.)
        const orderedListMatch = line.match(/^\d+\.\s+(.+)$/);
        if (orderedListMatch) {
          return (
            <div key={`${idx}-${lineIdx}`} className="flex items-start ml-4 my-1">
              <span className="text-white mr-2 min-w-[20px]">{line.match(/^\d+/)?.[0]}.</span>
              <span className="flex-1" dangerouslySetInnerHTML={{ __html: formatInlineMarkdown(orderedListMatch[1]) }} />
            </div>
          );
        }

        // 4. 处理引用 (>)
        const quoteMatch = line.match(/^>\s+(.+)$/);
        if (quoteMatch) {
          return (
            <blockquote key={`${idx}-${lineIdx}`} className="border-l-4 border-white/30 pl-4 my-2 italic text-white/80" dangerouslySetInnerHTML={{ __html: formatInlineMarkdown(quoteMatch[1]) }} />
          );
        }

        // 5. 处理分隔线 (--- or ***)
        if (/^[\-\*]{3,}$/.test(line)) {
          return <hr key={`${idx}-${lineIdx}`} className="my-4 border-white/20" />;
        }

        // 6. 普通段落
        return (
          <p key={`${idx}-${lineIdx}`} className="my-2 leading-relaxed" dangerouslySetInnerHTML={{ __html: formatInlineMarkdown(line) }} />
        );
      });
    });
  };

  /**
   * 格式化行内 Markdown 语法 - 返回 HTML 字符串
   */
  const formatInlineMarkdown = (text: string): string => {
    // 先处理行内代码（避免被其他规则影响）
    text = text.replace(/`([^`]+)`/g, '<code class="bg-white/20 px-1.5 py-0.5 rounded text-sm font-mono text-cyan-300">$1</code>');

    // 将 **文本** 转换为 <strong>标签（粗体）
    text = text.replace(/\*\*([^*]+)\*\*/g, '<strong class="font-bold">$1</strong>');

    // 将 __文本__ 转换为 <strong>标签（粗体）
    text = text.replace(/__([^_]+)__/g, '<strong class="font-bold">$1</strong>');

    // 将 *文本* 转换为 <em>标签（斜体）
    text = text.replace(/(?<!\*)\*([^*]+)\*(?!\*)/g, '<em class="italic">$1</em>');

    // 将 _文本_ 转换为 <em>标签（斜体）
    text = text.replace(/(?<!_)_([^_]+)_(?!_)/g, '<em class="italic">$1</em>');

    // 将 ~~文本~~ 转换为 <del>标签（删除线）
    text = text.replace(/~~([^~]+)~~/g, '<del class="line-through opacity-70">$1</del>');

    // 处理链接 [文本](url)
    text = text.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" class="text-blue-400 underline hover:text-blue-300" target="_blank" rel="noopener noreferrer">$1</a>');

    return text;
  };

  /**
   * 渲染知识库来源
   */
  const renderSources = (sources?: any[]) => {
    return <KnowledgeReference sources={sources} />;
  };

  const handleClearHistory = () => {
    clearMessages();
  };

  const handleKnowledgeUploadSuccess = () => {
    // Refresh knowledge manager
    window.dispatchEvent(new CustomEvent('knowledge-refresh'));
  };

  return (
    <div className="h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 overflow-hidden">
      {/* Top Bar */}
      <div className="h-14 bg-black/20 backdrop-blur-sm border-b border-white/10 flex items-center justify-between px-6 relative z-50">
        <div className="flex items-center space-x-3">
          <span className="text-2xl">💼</span>
          <h1 className="text-xl font-bold text-white">AI 择业顾问</h1>
        </div>
        <div className="flex items-center space-x-4">
          <div className="relative">
            <button
              ref={quickActionsButtonRef}
              onClick={handleToggleQuickActions}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                showQuickActions
                  ? 'bg-green-500 text-white'
                  : 'bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              ⚡ 快捷咨询
            </button>

            {/* Quick Actions Dropdown */}
            {showQuickActions && (
              <div className="absolute top-full left-0 mt-2 w-96 bg-black/40 backdrop-blur-md rounded-2xl border border-white/10 shadow-2xl overflow-hidden z-[100]">
                <div className="p-3">
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      onClick={() => {
                        setShowQuickActions(false);
                        handleSendMessage('我想了解前端开发这个职业');
                      }}
                      className="p-3 bg-blue-500/20 hover:bg-blue-500/30 text-blue-300 rounded-lg text-xs transition"
                    >
                      💻 前端开发
                    </button>
                    <button
                      onClick={() => {
                        setShowQuickActions(false);
                        handleSendMessage('请帮我分析一下当前的就业形势');
                      }}
                      className="p-3 bg-green-500/20 hover:bg-green-500/30 text-green-300 rounded-lg text-xs transition"
                    >
                      📈 就业形势
                    </button>
                    <button
                      onClick={() => {
                        setShowQuickActions(false);
                        handleSendMessage('我想进行模拟面试练习');
                      }}
                      className="p-3 bg-orange-500/20 hover:bg-orange-500/30 text-orange-300 rounded-lg text-xs transition"
                    >
                      🎯 模拟面试
                    </button>
                    <button
                      onClick={() => {
                        setShowQuickActions(false);
                        handleSendMessage('如何提升我的职业竞争力？');
                      }}
                      className="p-3 bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 rounded-lg text-xs transition"
                    >
                      🚀 职业竞争力
                    </button>
                    <button
                      onClick={() => {
                        setShowQuickActions(false);
                        handleSendMessage('请推荐一些适合新手的职业方向');
                      }}
                      className="p-3 bg-pink-500/20 hover:bg-pink-500/30 text-pink-300 rounded-lg text-xs transition"
                    >
                      💡 新手方向
                    </button>
                    <button
                      onClick={() => {
                        setShowQuickActions(false);
                        handleSendMessage('如何准备技术面试？');
                      }}
                      className="p-3 bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 rounded-lg text-xs transition"
                    >
                      📝 面试准备
                    </button>
                    <button
                      onClick={() => {
                        setShowQuickActions(false);
                        handleSendMessage('如何写一份出色的简历？');
                      }}
                      className="p-3 bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-300 rounded-lg text-xs transition"
                    >
                      📄 简历优化
                    </button>
                    <button
                      onClick={() => {
                        setShowQuickActions(false);
                        handleSendMessage('AI行业的薪资待遇如何？');
                      }}
                      className="p-3 bg-yellow-500/20 hover:bg-yellow-500/30 text-yellow-300 rounded-lg text-xs transition"
                    >
                      💰 薪资待遇
                    </button>
                    <button
                      onClick={() => {
                        setShowQuickActions(false);
                        handleSendMessage('转行做程序员需要做哪些准备？');
                      }}
                      className="p-3 bg-red-500/20 hover:bg-red-500/30 text-red-300 rounded-lg text-xs transition"
                    >
                      🔄 转行准备
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
          <button
            onClick={handleToggleKnowledge}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
              showKnowledgePanel
                ? 'bg-blue-500 text-white'
                : 'bg-white/10 text-white hover:bg-white/20'
            }`}
          >
            📚 知识库
          </button>
          <button
            onClick={() => setShowKeyConfig(true)}
            className="px-4 py-2 rounded-lg text-sm font-medium bg-white/10 text-white hover:bg-white/20 transition"
          >
            🔑 密钥配置
          </button>
          <button
            onClick={handleClearHistory}
            className="px-4 py-2 rounded-lg text-sm font-medium bg-white/10 text-white hover:bg-white/20 transition"
          >
            ✨ 新建对话
          </button>
        </div>
      </div>

      {/* Main Content - Full Screen 5:5 Split */}
      <div className="h-[calc(100vh-3.5rem)] flex relative z-0">
        {/* Left: Avatar (50%) */}
        <div className="w-1/2 flex flex-col">
          <AvatarContainer
            appId={getCurrentKeys().avatarAppId}
            appSecret={getCurrentKeys().avatarAppSecret}
            onControllerReady={(controller) => {
              controllerRef.current = controller;
            }}
          />
        </div>

        {/* Right: Chat Panel (50%) */}
        <div className="w-1/2 flex flex-col bg-black/20 backdrop-blur-sm border-l border-white/10">
          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-white/60">
                <div className="text-6xl mb-4">💬</div>
                <p className="text-lg">开始与 AI 择业顾问对话</p>
                <p className="text-sm mt-2">输入您的问题开始对话</p>
              </div>
            ) : (
              <>
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-2xl px-6 py-4 rounded-2xl ${
                        message.role === 'user'
                          ? 'bg-blue-500 text-white'
                          : 'bg-white/10 text-white backdrop-blur-sm'
                      }`}
                    >
                      {/* 富文本渲染 */}
                      <div className="text-lg leading-relaxed whitespace-pre-wrap">
                        {message.role === 'assistant' ? formatContent(message.content) : message.content}
                      </div>

                      {/* 知识库来源 */}
                      {message.role === 'assistant' && renderSources(message.sources)}

                      <span className={`text-xs mt-2 block ${message.role === 'user' ? 'opacity-70' : 'opacity-50'}`}>
                        {new Date(message.timestamp).toLocaleTimeString()}
                      </span>
                    </div>
                  </div>
                ))}

                {/* ==================== 当前流式响应 + 打字机光标动画 ==================== */}
                {currentResponse && (
                  <div className="flex justify-start">
                    <div className="max-w-2xl px-6 py-4 rounded-2xl bg-white/10 text-white backdrop-blur-sm">
                      <div className="text-lg leading-relaxed whitespace-pre-wrap">
                        {formatContent(currentResponse)}
                        {/* 闪烁光标 */}
                        <span className="inline-block w-1 h-5 bg-cyan-400 animate-pulse ml-1 align-middle" />
                      </div>
                    </div>
                  </div>
                )}

                {/* ==================== 加载动画 ==================== */}
                {messages.length === 0 && !currentResponse && useChatStore.getState().isProcessing && (
                  <div className="flex justify-center">
                    <div className="flex space-x-2">
                      <div className="w-3 h-3 bg-cyan-400 rounded-full animate-bounce" />
                      <div className="w-3 h-3 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                      <div className="w-3 h-3 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </>
            )}
          </div>

          {/* Input Area */}
          <div className="p-4 border-t border-white/10">
            <div className="flex items-center space-x-3">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="输入您的问题..."
                className="flex-1 px-5 py-4 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-base"
              />
              <button
                onClick={handleSendMessage}
                disabled={!input.trim()}
                className={`px-8 py-4 rounded-xl font-medium transition ${
                  !input.trim()
                    ? 'bg-white/10 text-white/50 cursor-not-allowed'
                    : 'bg-blue-500 text-white hover:bg-blue-600'
                }`}
              >
                发送
              </button>
            </div>
          </div>
        </div>

        {/* Floating Knowledge Panel */}
        {showKnowledgePanel && (
          <div className="absolute top-4 right-4 w-96 bg-black/40 backdrop-blur-md rounded-2xl border border-white/10 shadow-2xl overflow-hidden">
            <div className="p-4 border-b border-white/10 flex justify-between items-center">
              <h3 className="text-white font-semibold">📚 知识库管理</h3>
              <button
                onClick={() => setShowKnowledgePanel(false)}
                className="text-white/60 hover:text-white transition"
              >
                ✕
              </button>
            </div>
            <div className="p-4 max-h-[calc(100vh-180px)] overflow-y-auto">
              <button
                onClick={() => setShowKnowledgeUpload(!showKnowledgeUpload)}
                className={`w-full mb-4 px-4 py-2 rounded-lg transition font-medium ${
                  showKnowledgeUpload
                    ? 'bg-blue-500 text-white'
                    : 'bg-white/10 text-white hover:bg-white/20'
                }`}
              >
                {showKnowledgeUpload ? '▼ 收起上传' : '📁 上传文件'}
              </button>

              {showKnowledgeUpload && (
                <div className="mb-4">
                  <KnowledgeUpload onUploadSuccess={handleKnowledgeUploadSuccess} />
                </div>
              )}

              <KnowledgeManager onRefresh={handleKnowledgeUploadSuccess} compact={true} />
            </div>
          </div>
        )}
      </div>

      {/* Key Config Modal */}
      <KeyConfigModal
        isOpen={showKeyConfig}
        onClose={() => setShowKeyConfig(false)}
        onConfirm={() => setShowKeyConfig(false)}
      />
    </div>
  );
}

export default App;
