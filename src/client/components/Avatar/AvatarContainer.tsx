/**
 * Avatar Container Component
 * Displays the 3D digital avatar with connect/disconnect controls
 */

import React, { useEffect, useRef, useState } from 'react';
import { AvatarController, AvatarState } from './AvatarController';

interface AvatarContainerProps {
  appId: string;
  appSecret: string;
  autoConnect?: boolean;
  onControllerReady?: (controller: AvatarController) => void;
  onConnected?: () => void;
  onDisconnected?: () => void;
  onSpeakingStart?: () => void;
  onSpeakingEnd?: () => void;
}

export const AvatarContainer: React.FC<AvatarContainerProps> = ({
  appId,
  appSecret,
  autoConnect = false,
  onControllerReady,
  onConnected,
  onDisconnected,
  onSpeakingStart,
  onSpeakingEnd
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const controllerRef = useRef<AvatarController | null>(null);
  const configRef = useRef({ onControllerReady, onConnected, onDisconnected, onSpeakingStart, onSpeakingEnd });
  const [state, setState] = useState<AvatarState>('offline');
  const [isConnected, setIsConnected] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);

  // 更新配置引用
  configRef.current = { onControllerReady, onConnected, onDisconnected, onSpeakingStart, onSpeakingEnd };

  // Initialize controller
  useEffect(() => {
    if (!containerRef.current) return;

    const controller = new AvatarController({
      containerId: 'avatar-container',
      appId,
      appSecret,
      onStateChange: (newState) => {
        setState(newState);
      },
      onVoiceStart: () => {
        configRef.current.onSpeakingStart?.();
      },
      onVoiceEnd: () => {
        configRef.current.onSpeakingEnd?.();
      },
      onError: (error) => {
        console.error('Avatar Error:', error);
      },
      onConnected: () => {
        setIsConnected(true);
        setIsConnecting(false);
        configRef.current.onConnected?.();
      },
      onDisconnected: () => {
        setIsConnected(false);
        setState('offline');
        configRef.current.onDisconnected?.();
      }
    });

    controller.initialize().then(() => {
      controllerRef.current = controller;
      setIsInitialized(true);
      configRef.current.onControllerReady?.(controller);

      // Auto connect if enabled
      if (autoConnect) {
        controller.connect();
      }
    }).catch((error) => {
      console.error('Failed to initialize avatar:', error);
    });

    return () => {
      controller.destroy();
    };
  }, [appId, appSecret, autoConnect]); // 移除回调函数依赖，避免重新渲染时重新初始化

  // Expose connect/disconnect methods
  useEffect(() => {
    if (controllerRef.current && onControllerReady) {
      onControllerReady(controllerRef.current);
    }
  }, [isInitialized]);

  // Handle connect/disconnect buttons
  const handleConnect = async () => {
    if (controllerRef.current) {
      setIsConnecting(true);
      try {
        await controllerRef.current.connect();
        // 连接完成后停止loading（防止SDK回调未触发）
        setTimeout(() => {
          if (controllerRef.current?.getConnected()) {
            setIsConnecting(false);
          }
        }, 1000);
      } catch (error) {
        console.error('Connect error:', error);
        setIsConnecting(false);
      }
    }
  };

  const handleDisconnect = () => {
    if (controllerRef.current) {
      controllerRef.current.disconnect();
    }
  };

  return (
    <div className="relative flex flex-col h-full">
      {/* Avatar container */}
      <div
        id="avatar-container"
        ref={containerRef}
        className="flex-1 w-full bg-gradient-to-b from-indigo-900/50 to-purple-900/50 relative overflow-hidden"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}
      >
        {!isInitialized && (
          <div className="absolute inset-0 flex items-center justify-center text-white/60">
            <div className="text-center">
              <div className="text-4xl mb-2">🤖</div>
              <div>初始化中...</div>
            </div>
          </div>
        )}

        {isConnecting && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-sm z-10">
            <div className="text-center">
              <div className="relative w-16 h-16 mx-auto mb-4">
                <div className="absolute inset-0 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin"></div>
                <div className="absolute inset-2 flex items-center justify-center">
                  <span className="text-2xl">🤖</span>
                </div>
              </div>
              <div className="text-white text-sm font-medium">连接中...</div>
              <div className="text-white/50 text-xs mt-1">正在加载数字人资源</div>
            </div>
          </div>
        )}
      </div>

      {/* Status and control bar */}
      <div className="bg-black/30 backdrop-blur-sm px-6 py-4 border-t border-white/10 flex justify-between items-center">
        <div className="flex items-center space-x-3">
          <StateIndicator state={state} />
          <span className="text-sm text-white/80">
            {getStateLabel(state)}
          </span>
          <span className={`text-xs px-3 py-1 rounded-full ${
            isConnected ? 'bg-green-500/20 text-green-400' : 'bg-white/10 text-white/50'
          }`}>
            {isConnected ? '● 已连接' : '○ 未连接'}
          </span>
        </div>

        {/* Connect/Disconnect buttons */}
        <div className="flex space-x-2">
          {!isConnected ? (
            <button
              onClick={handleConnect}
              disabled={!isInitialized || isConnecting}
              className={`px-6 py-2 text-sm rounded-lg transition font-medium ${
                isInitialized && !isConnecting
                  ? 'bg-blue-500 text-white hover:bg-blue-600'
                  : 'bg-white/10 text-white/50 cursor-not-allowed'
              }`}
            >
              {isConnecting ? '⏳ 连接中' : '🔗 连接数字人'}
            </button>
          ) : (
            <button
              onClick={handleDisconnect}
              className="px-6 py-2 text-sm bg-red-500/80 text-white rounded-lg hover:bg-red-500 transition font-medium"
            >
              ❌ 断开连接
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

/**
 * State indicator component
 */
const StateIndicator: React.FC<{ state: AvatarState }> = ({ state }) => {
  const getColor = () => {
    switch (state) {
      case 'speak': return 'bg-green-500 animate-pulse';
      case 'listen': return 'bg-blue-500 animate-pulse';
      case 'think': return 'bg-yellow-500 animate-pulse';
      case 'offline': return 'bg-gray-400';
      default: return 'bg-green-400';
    }
  };

  return <div className={`w-3 h-3 rounded-full ${getColor()}`} />;
};

/**
 * Get state label
 */
const getStateLabel = (state: AvatarState): string => {
  const labels: Record<AvatarState, string> = {
    offline: '离线',
    online: '在线',
    idle: '待机',
    interactive_idle: '待机互动',
    listen: '倾听中',
    think: '思考中',
    speak: '说话中'
  };
  return labels[state] || state;
};

export default AvatarContainer;
