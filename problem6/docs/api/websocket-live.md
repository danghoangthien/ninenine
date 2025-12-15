# WebSocket Live Updates API

## Endpoint

`ws://api.example.com/scores/live`

## Description

WebSocket connection for real-time leaderboard updates. Clients receive updates when top 10 users update scores.

## Authentication

**Required** - JWT token in query string

## Connection

### WebSocket URL

```
ws://api.example.com/scores/live?token={JWT_TOKEN}
```

or for secure connections:

```
wss://api.example.com/scores/live?token={JWT_TOKEN}
```


## Messages

### Received Messages

#### Score Update Message

Sent when a user in the top 10 updates their score:

```json
{
  "type": "score_update",
  "data": {
    "userId": "user123",
    "oldScore": 100,
    "newScore": 150,
    "rank": 5,
    "wasInTop10": true,
    "addedToLeaderboard": true,
    "leaderboardUpdated": true,
    "timestamp": 1234567890
  }
}
```


### Message Types

| Type | Description | When Sent |
|------|-------------|-----------|
| `connection_established` | Connection successful | After authentication |
| `score_update` | Score update event | When top 10 user updates score |
| `error` | Error occurred | On authentication failure or other errors |

## Sequence Diagram

```mermaid
sequenceDiagram
    participant Client
    participant WebSocketServer
    participant AuthMiddleware
    participant Redis
    participant PubSub
    participant ScoreboardService

    Client->>WebSocketServer: WebSocket Connection<br/>ws://api/scores/live?token={JWT}
    WebSocketServer->>AuthMiddleware: Authenticate connection
    AuthMiddleware->>AuthMiddleware: Verify JWT token
    AuthMiddleware-->>WebSocketServer: Authentication success
    WebSocketServer->>Redis: SUBSCRIBE scoreboard:updates
    Redis-->>WebSocketServer: Subscribed
    WebSocketServer->>Client: {type: "connection_established"}
    
    Note over Client,WebSocketServer: Connection established
    
    Note over ScoreboardService,PubSub: Score update occurs
    ScoreboardService->>PubSub: PUBLISH scoreboard:updates<br/>{userId, newScore, rank}
    PubSub->>Redis: Publish message
    Redis->>WebSocketServer: Receive update event
    WebSocketServer->>WebSocketServer: Format message
    WebSocketServer->>Client: Send update<br/>{type: "score_update", data: {...}}
    Client->>Client: Update UI in real-time
```

## Implementation Details

### Redis Pub/Sub
- Channel: `scoreboard:updates`
- Publisher: Scoreboard service
- Subscribers: All WebSocket server instances

### Message Broadcasting
All connected clients receive all score updates.

### Connection Management
- Optional heartbeat (ping/pong)
- Client should implement automatic reconnection
- Token validated on connection

## Example Usage

### JavaScript (Browser)

```javascript
class ScoreboardWebSocket {
  constructor(token) {
    this.token = token;
    this.ws = null;
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 5;
  }

  connect() {
    const wsUrl = `wss://api.example.com/scores/live?token=${this.token}`;
    this.ws = new WebSocket(wsUrl);

    this.ws.onopen = () => {
      console.log('WebSocket connected');
      this.reconnectAttempts = 0;
    };

    this.ws.onmessage = (event) => {
      const message = JSON.parse(event.data);
      this.handleMessage(message);
    };

    this.ws.onerror = (error) => {
      console.error('WebSocket error:', error);
    };

    this.ws.onclose = () => {
      console.log('WebSocket disconnected');
      this.reconnect();
    };
  }

  handleMessage(message) {
    switch (message.type) {
      case 'connection_established':
        console.log('Connection established:', message.message);
        break;
      case 'score_update':
        this.onScoreUpdate(message.data);
        break;
      case 'error':
        console.error('Error:', message.error, message.message);
        break;
    }
  }

  onScoreUpdate(data) {
    console.log('Score update:', data);
    // Update UI with new score data
    this.updateLeaderboardUI(data);
  }

  updateLeaderboardUI(data) {
    // Update leaderboard display
    const leaderboardElement = document.getElementById('leaderboard');
    // ... update UI logic
  }

  reconnect() {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      const delay = Math.min(1000 * Math.pow(2, this.reconnectAttempts), 30000);
      console.log(`Reconnecting in ${delay}ms...`);
      setTimeout(() => this.connect(), delay);
    }
  }

  disconnect() {
    if (this.ws) {
      this.ws.close();
    }
  }
}

// Usage
const ws = new ScoreboardWebSocket(jwtToken);
ws.connect();
```

### TypeScript

```typescript
interface ScoreUpdateData {
  userId: string;
  oldScore: number;
  newScore: number;
  rank: number;
  wasInTop10: boolean;
  addedToLeaderboard: boolean;
  leaderboardUpdated: boolean;
  timestamp: number;
}

interface WebSocketMessage {
  type: 'connection_established' | 'score_update' | 'error';
  data?: ScoreUpdateData;
  message?: string;
  error?: string;
}

class ScoreboardWebSocket {
  private ws: WebSocket | null = null;
  private reconnectAttempts = 0;
  private readonly maxReconnectAttempts = 5;

  constructor(private token: string) {}

  connect(): void {
    const wsUrl = `wss://api.example.com/scores/live?token=${this.token}`;
    this.ws = new WebSocket(wsUrl);

    this.ws.onopen = () => {
      console.log('WebSocket connected');
      this.reconnectAttempts = 0;
    };

    this.ws.onmessage = (event: MessageEvent) => {
      const message: WebSocketMessage = JSON.parse(event.data);
      this.handleMessage(message);
    };

    this.ws.onerror = (error: Event) => {
      console.error('WebSocket error:', error);
    };

    this.ws.onclose = () => {
      console.log('WebSocket disconnected');
      this.reconnect();
    };
  }

  private handleMessage(message: WebSocketMessage): void {
    switch (message.type) {
      case 'connection_established':
        console.log('Connection established:', message.message);
        break;
      case 'score_update':
        if (message.data) {
          this.onScoreUpdate(message.data);
        }
        break;
      case 'error':
        console.error('Error:', message.error, message.message);
        break;
    }
  }

  private onScoreUpdate(data: ScoreUpdateData): void {
    // Emit custom event or update state
    window.dispatchEvent(new CustomEvent('scoreUpdate', { detail: data }));
  }

  private reconnect(): void {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      const delay = Math.min(1000 * Math.pow(2, this.reconnectAttempts), 30000);
      console.log(`Reconnecting in ${delay}ms...`);
      setTimeout(() => this.connect(), delay);
    }
  }

  disconnect(): void {
    if (this.ws) {
      this.ws.close();
    }
  }
}
```

### React Hook Example

```typescript
import { useEffect, useState } from 'react';

function useLiveScoreboard(token: string) {
  const [updates, setUpdates] = useState<ScoreUpdateData[]>([]);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    const ws = new ScoreboardWebSocket(token);
    
    const handleScoreUpdate = (event: CustomEvent<ScoreUpdateData>) => {
      setUpdates(prev => [event.detail, ...prev].slice(0, 10)); // Keep last 10 updates
    };

    window.addEventListener('scoreUpdate', handleScoreUpdate as EventListener);
    
    ws.connect();
    setConnected(true);

    return () => {
      ws.disconnect();
      window.removeEventListener('scoreUpdate', handleScoreUpdate as EventListener);
      setConnected(false);
    };
  }, [token]);

  return { updates, connected };
}
```


