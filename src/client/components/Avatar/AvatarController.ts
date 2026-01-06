/**
 * Avatar Controller
 * 魔珐星云具身驱动SDK控制器
 * Supports manual connect/disconnect
 */

export type AvatarState =
  | 'offline'
  | 'online'
  | 'idle'
  | 'interactive_idle'
  | 'listen'
  | 'think'
  | 'speak';

export interface SpeakOptions {
  text: string;
  isStart?: boolean;
  isEnd?: boolean;
}

export interface AvatarConfig {
  containerId: string;
  appId: string;
  appSecret: string;
  onStateChange?: (state: AvatarState) => void;
  onVoiceStart?: () => void;
  onVoiceEnd?: () => void;
  onError?: (error: any) => void;
  onConnected?: () => void;
  onDisconnected?: () => void;
}

export class AvatarController {
  private sdk: any = null;
  private containerId: string;
  private config: AvatarConfig;
  private isConnected: boolean = false;
  private isInitialized: boolean = false;

  constructor(config: AvatarConfig) {
    this.config = config;
    this.containerId = config.containerId;
  }

  /**
   * Dynamically load SDK
   */
  private async loadSDK(): Promise<void> {
    if ((window as any).XmovAvatar) {
      return;
    }

    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      // Use latest SDK version
      script.src = 'https://media.xingyun3d.com/xingyun3d/general/litesdk/xmovAvatar@latest.js';
      script.onload = () => resolve();
      script.onerror = () => reject(new Error('Failed to load SDK'));
      document.head.appendChild(script);
    });
  }

  /**
   * Initialize SDK (does not auto-connect)
   */
  async initialize(): Promise<void> {
    if (this.isInitialized) {
      return;
    }

    await this.loadSDK();

    const XmovAvatar = (window as any).XmovAvatar;

    // Ensure containerId has # prefix
    const containerId = this.containerId.startsWith('#') ? this.containerId : `#${this.containerId}`;

    this.sdk = new XmovAvatar({
      containerId: containerId,
      appId: this.config.appId,
      appSecret: this.config.appSecret,
      gatewayServer: 'https://nebula-agent.xingyun3d.com/user/v1/ttsa/session',

      onWidgetEvent: (data: any) => {
        console.log('Widget Event:', data);
      },

      proxyWidget: {
        'widget_pic': (data: any) => {
          console.log('Image Widget:', data);
        }
      },

      onStateChange: (state: string) => {
        this.config.onStateChange?.(state as AvatarState);
      },

      onVoiceStateChange: (status: string) => {
        if (status === 'start') {
          this.config.onVoiceStart?.();
        } else if (status === 'end') {
          this.config.onVoiceEnd?.();
        }
      },

      onNetworkInfo: (info: any) => {
        console.log('Network Info:', info);
      },

      onMessage: (message: any) => {
        console.log('SDK Message:', message);
        // Detect successful connection
        if (message.code === 0 && !this.isConnected) {
          this.isConnected = true;
          this.config.onConnected?.();
        }
      },

      enableLogger: true
    });

    this.isInitialized = true;
    console.log('Avatar SDK initialized (not connected yet)');
  }

  /**
   * Manually connect avatar
   */
  async connect(): Promise<void> {
    if (!this.isInitialized) {
      await this.initialize();
    }

    if (this.isConnected) {
      console.log('Already connected');
      return;
    }

    try {
      await this.sdk.init({
        onDownloadProgress: (progress: number) => {
          console.log(`Loading progress: ${progress}%`);
        }
      });

      // 连接成功后设置状态并触发回调
      this.isConnected = true;
      this.config.onConnected?.();
      console.log('Avatar connected successfully');
    } catch (error) {
      console.error('Failed to connect avatar:', error);
      this.config.onError?.(error);
      throw error;
    }
  }

  /**
   * Manually disconnect avatar
   */
  disconnect(): void {
    if (this.sdk && this.isConnected) {
      this.sdk.destroy();
      this.isConnected = false;
      this.isInitialized = false;
      this.sdk = null;
      this.config.onDisconnected?.();
      console.log('Avatar disconnected');
    }
  }

  /**
   * Check if connected
   */
  getConnected(): boolean {
    return this.isConnected;
  }

  /**
   * Speak
   */
  speak(options: SpeakOptions): void {
    if (!this.isConnected) {
      console.warn('Avatar is not connected');
      return;
    }
    const { text, isStart = true, isEnd = true } = options;
    this.sdk?.speak(text, isStart, isEnd);
  }

  /**
   * 流式说话 - 实时逐段说话
   * @param text 文本片段
   * @param isStart 是否开始标记
   * @param isEnd 是否结束标记
   */
  speakStream(text: string, isStart: boolean = false, isEnd: boolean = false): void {
    if (!this.isConnected) {
      console.warn('[Avatar] Not connected, skipping speak');
      return;
    }
    // 调用SDK的speak方法
    this.sdk?.speak(text, isStart, isEnd);
    console.log('[Avatar] Stream speak:', { text, isStart, isEnd });
  }

  /**
   * 结束流式说话
   */
  endStream(): void {
    if (!this.isConnected) return;
    // 发送空内容标记结束
    this.speak({ text: '', isStart: false, isEnd: true });
    console.log('[Avatar] Stream ended');
  }

  /**
   * 检查是否在线
   */
  private checkOnline(): boolean {
    const online = this.isConnected && this.sdk;
    if (!online) {
      console.warn('[Avatar] Controller not ready');
    }
    return online;
  }

  /**
   * Legacy method for backward compatibility
   * @deprecated Use speakStream(text, isStart, isEnd) instead
   */
  async speakStreamLegacy(textStream: AsyncIterable<string> | Generator<string>): Promise<void> {
    if (!this.isConnected) {
      console.warn('Avatar is not connected');
      return;
    }

    let isFirst = true;
    let buffer = '';

    for await (const chunk of textStream) {
      buffer += chunk;

      if (buffer.length > 15) {
        this.speak({ text: buffer, isStart: isFirst, isEnd: false });
        buffer = '';
        isFirst = false;
      }
    }

    if (buffer) {
      this.speak({ text: buffer, isStart: isFirst, isEnd: true });
    }
  }

  /**
   * Set states
   */
  setIdle(): void {
    if (!this.isConnected) return;
    this.sdk?.idle();
  }

  setListen(): void {
    if (!this.isConnected) return;
    this.sdk?.listen();
  }

  setThink(): void {
    if (!this.isConnected) return;
    this.sdk?.think();
  }

  setOfflineMode(): void {
    if (!this.isConnected) return;
    this.sdk?.offlineMode();
  }

  setOnlineMode(): void {
    if (!this.isConnected) return;
    this.sdk?.onlineMode();
  }

  setVolume(volume: number): void {
    if (!this.isConnected) return;
    this.sdk?.setVolume(volume);
  }

  /**
   * Destroy instance
   */
  destroy(): void {
    this.disconnect();
  }
}

export default AvatarController;
