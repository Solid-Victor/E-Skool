import { useState, useCallback, useEffect } from 'react';
import { usePlatformAuth } from '@/hooks/authentication/usePlatformAuth';

interface WebSocketMessage {
  type: 'payment_update' | 'tenant_update' | 'subscription_update' | 'activity_update';
  data: any;
  timestamp: string;
}

interface UsePlatformWebSocketReturn {
  connect: () => void;
  disconnect: () => void;
  sendMessage: (message: WebSocketMessage) => void;
  isConnected: boolean;
  lastMessage: WebSocketMessage | null;
}

export const usePlatformWebSocket = (): UsePlatformWebSocketReturn => {
  const { getAuthHeaders } = usePlatformAuth();
  const [ws, setWs] = useState<WebSocket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [lastMessage, setLastMessage] = useState<WebSocketMessage | null>(null);

  const connect = useCallback(() => {
    const headers = getAuthHeaders();
    const token = headers.Authorization?.replace('Bearer ', '');
    
    if (!token) {
      console.error('No authentication token available');
      return;
    }

    const wsUrl = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:8000/ws/platform/';
    const socket = new WebSocket(`${wsUrl}?token=${token}`);

    socket.onopen = () => {
      console.log('WebSocket connected');
      setIsConnected(true);
    };

    socket.onmessage = (event) => {
      try {
        const message: WebSocketMessage = JSON.parse(event.data);
        setLastMessage(message);
        
        // Handle different message types
        switch (message.type) {
          case 'payment_update':
            // Trigger payment data refresh
            break;
          case 'tenant_update':
            // Trigger tenant data refresh
            break;
          case 'subscription_update':
            // Trigger subscription data refresh
            break;
          case 'activity_update':
            // Trigger activity feed refresh
            break;
        }
      } catch (error) {
        console.error('Error parsing WebSocket message:', error);
      }
    };

    socket.onclose = () => {
      console.log('WebSocket disconnected');
      setIsConnected(false);
    };

    socket.onerror = (error) => {
      console.error('WebSocket error:', error);
      setIsConnected(false);
    };

    setWs(socket);
  }, [getAuthHeaders]);

  const disconnect = useCallback(() => {
    if (ws) {
      ws.close();
      setWs(null);
      setIsConnected(false);
    }
  }, [ws]);

  const sendMessage = useCallback((message: WebSocketMessage) => {
    if (ws && isConnected) {
      ws.send(JSON.stringify(message));
    }
  }, [ws, isConnected]);

  useEffect(() => {
    return () => {
      disconnect();
    };
  }, [disconnect]);

  return {
    connect,
    disconnect,
    sendMessage,
    isConnected,
    lastMessage,
  };
}; 