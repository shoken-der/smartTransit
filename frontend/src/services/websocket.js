import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';

class WebSocketService {
  constructor() {
    this.client = null;
    this.connected = false;
    this.subscriptions = new Map();
  }

  connect(onConnectCallback) {
    if (this.client && this.connected) {
      if (onConnectCallback) onConnectCallback();
      return;
    }

    this.client = new Client({
      webSocketFactory: () => new SockJS('/ws'),
      reconnectDelay: 5000,
      heartbeatIncoming: 4000,
      heartbeatOutgoing: 4000,
      debug: (str) => {
        // console.log('[STOMP Debug]', str);
      },
      onConnect: () => {
        this.connected = true;
        console.log('[WebSocket] Connected to SmartTransit STOMP broker');
        if (onConnectCallback) onConnectCallback();
      },
      onDisconnect: () => {
        this.connected = false;
        console.log('[WebSocket] Disconnected from broker');
      },
      onStompError: (frame) => {
        console.error('[WebSocket] STOMP Broker error:', frame.headers['message'], frame.body);
      }
    });

    this.client.activate();
  }

  subscribe(topic, callback) {
    if (!this.client || !this.connected) {
      this.connect(() => {
        this.doSubscribe(topic, callback);
      });
      return;
    }
    this.doSubscribe(topic, callback);
  }

  doSubscribe(topic, callback) {
    if (this.subscriptions.has(topic)) {
      this.subscriptions.get(topic).unsubscribe();
    }

    const sub = this.client.subscribe(topic, (message) => {
      try {
        const payload = JSON.parse(message.body);
        callback(payload);
      } catch (err) {
        console.error('Error parsing WebSocket message body', err);
      }
    });

    this.subscriptions.set(topic, sub);
  }

  unsubscribe(topic) {
    if (this.subscriptions.has(topic)) {
      this.subscriptions.get(topic).unsubscribe();
      this.subscriptions.delete(topic);
    }
  }

  sendLocation(payload) {
    if (this.client && this.connected) {
      this.client.publish({
        destination: '/app/location.update',
        body: JSON.stringify(payload)
      });
    }
  }

  disconnect() {
    if (this.client) {
      this.subscriptions.clear();
      this.client.deactivate();
      this.connected = false;
    }
  }
}

const wsService = new WebSocketService();
export default wsService;
