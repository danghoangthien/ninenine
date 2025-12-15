# Scoreboard API

Real-time scoreboard system displaying top 10 users' scores with live updates.

## Requirements

- Display top 10 users' scores
- Real-time updates via WebSocket
- Secure score updates via API
- High concurrency support

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                         Client (Browser)                        │
│  - Displays top 10 leaderboard                                  │
│  - WebSocket connection for live updates                        │
└────────────────────┬────────────────────────────────────────────┘
                     │
                     │ HTTP/WebSocket
                     ▼
┌─────────────────────────────────────────────────────────────────┐
│                    API Gateway / Load Balancer                 │
└────────────────────┬────────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────────┐
│                  Application Server (Node.js)                   │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  Authentication Middleware                                │   │
│  │  - Verify JWT token                                       │   │
│  │  - Check user permissions                                  │   │
│  └────────────────────┬─────────────────────────────────────┘   │
│                       │                                          │
│  ┌────────────────────▼─────────────────────────────────────┐   │
│  │  Score Update Controller                                  │   │
│  │  - POST /api/scores/update                                │   │
│  │  - Validates request                                      │   │
│  └────────────────────┬─────────────────────────────────────┘   │
│                       │                                          │
│  ┌────────────────────▼─────────────────────────────────────┐   │
│  │  Scoreboard Service                                       │   │
│  │  - Per-user lock (prevents duplicate updates)            │   │
│  │  - Lua script (atomic score update)                       │   │
│  │  - Cache lock (consistent cache updates)                  │   │
│  └────────────────────┬─────────────────────────────────────┘   │
│                       │                                          │
│  ┌────────────────────▼─────────────────────────────────────┐   │
│  │  WebSocket Server                                        │   │
│  │  - Publishes score updates                               │   │
│  │  - Broadcasts to connected clients                        │   │
│  └──────────────────────────────────────────────────────────┘   │
└────────────────────┬────────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────────┐
│                         Redis Cluster                            │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  Sorted Set: leaderboard:game_id                         │   │
│  │  - Stores top 10 users only                              │   │
│  │  - Automatically sorted by score                         │   │
│  └──────────────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  Cache: leaderboard:cache                                │   │
│  │  - Cached top 10 for fast reads                          │   │
│  └──────────────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  Pub/Sub: scoreboard:updates                            │   │
│  │  - Real-time update notifications                        │   │
│  └──────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
```

## Sequence Diagrams

### 1. Score Update Flow

```mermaid
sequenceDiagram
    participant Client
    participant AuthMiddleware
    participant RateLimiter
    participant Controller
    participant ScoreboardService
    participant Redis
    participant WebSocketServer
    participant PubSub

    Client->>AuthMiddleware: POST /api/scores/update<br/>{points: 10}<br/>Authorization: Bearer {JWT}
    AuthMiddleware->>AuthMiddleware: Verify JWT token
    AuthMiddleware->>AuthMiddleware: Extract userId
    AuthMiddleware->>RateLimiter: Check rate limit
    RateLimiter->>Redis: Check user rate limit
    Redis-->>RateLimiter: Rate limit status
    RateLimiter->>Controller: Request validated
    Controller->>Controller: Validate request body
    Controller->>ScoreboardService: updateScore(userId, points)
    
    ScoreboardService->>Redis: Acquire per-user lock
    Redis-->>ScoreboardService: Lock acquired
    
    ScoreboardService->>Redis: Execute Lua script<br/>(atomic update)
    Redis->>Redis: Check if user in top 10
    Redis->>Redis: Update score
    Redis->>Redis: Maintain top 10 only
    Redis-->>ScoreboardService: {oldScore, newScore, rank, ...}
    
    alt User in top 10
        ScoreboardService->>Redis: Acquire cache lock
        Redis-->>ScoreboardService: Cache lock acquired
        ScoreboardService->>Redis: Rebuild cache
        Redis-->>ScoreboardService: Cache updated
        ScoreboardService->>Redis: Release cache lock
        ScoreboardService->>PubSub: Publish update event
        PubSub->>WebSocketServer: Broadcast update
        WebSocketServer->>Client: WebSocket message<br/>{type: "score_update", data: {...}}
    end
    
    ScoreboardService->>Redis: Release per-user lock
    ScoreboardService-->>Controller: Update result
    Controller-->>Client: 200 OK<br/>{success: true, newScore: 150, rank: 5}
```

### 2. Get Leaderboard Flow

```mermaid
sequenceDiagram
    participant Client
    participant Controller
    participant Redis

    Client->>Controller: GET /api/scores/leaderboard
    Controller->>Redis: GET leaderboard:cache
    
    alt Cache Hit
        Redis-->>Controller: Cached leaderboard data
        Controller-->>Client: 200 OK<br/>{leaderboard: [...]}
    else Cache Miss
        Redis-->>Controller: null
        
        loop Retry up to 3 times
            Controller->>Controller: Wait 50ms
            Controller->>Redis: GET leaderboard:cache
            alt Cache Available
                Redis-->>Controller: Cached leaderboard data
                Controller-->>Client: 200 OK<br/>{leaderboard: [...]}
            end
        end
        
        alt Cache Still Not Available
            Controller-->>Client: 200 OK<br/>{leaderboard: []}
        end
    end
```

### 3. Live Update Flow (WebSocket)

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
    
    Note over Client,WebSocketServer: Connection established
    
    Note over ScoreboardService,PubSub: Score update occurs
    ScoreboardService->>PubSub: PUBLISH scoreboard:updates<br/>{userId, newScore, rank}
    PubSub->>Redis: Publish message
    Redis->>WebSocketServer: Receive update event
    WebSocketServer->>WebSocketServer: Format message
    WebSocketServer->>Client: Send update<br/>{type: "score_update", data: {...}}
    Client->>Client: Update UI in real-time
```

### 4. Get User Rank Flow

```mermaid
sequenceDiagram
    participant Client
    participant AuthMiddleware
    participant Controller
    participant ScoreboardService
    participant Redis

    Client->>AuthMiddleware: GET /api/scores/rank<br/>Authorization: Bearer {JWT}
    AuthMiddleware->>AuthMiddleware: Verify JWT token
    AuthMiddleware->>AuthMiddleware: Extract userId
    AuthMiddleware->>Controller: Request validated
    Controller->>ScoreboardService: getUserRank(userId)
    ScoreboardService->>Redis: ZREVRANK leaderboard:game_id userId
    
    alt User in top 10
        Redis-->>ScoreboardService: rank (0-9)
        ScoreboardService->>Redis: ZSCORE leaderboard:game_id userId
        Redis-->>ScoreboardService: score
        ScoreboardService-->>Controller: {rank, score}
        Controller-->>Client: 200 OK<br/>{userId, rank: 5, score: 150}
    else User not in top 10
        Redis-->>ScoreboardService: null
        ScoreboardService-->>Controller: null
        Controller-->>Client: 404 Not Found<br/>{error: "Not in top 10"}
    end
```

## API Endpoints

API documentation:
- [Update Score](./docs/api/update-score.md) - `POST /api/scores/update`
- [Get Leaderboard](./docs/api/get-leaderboard.md) - `GET /api/scores/leaderboard`
- [Get User Rank](./docs/api/get-rank.md) - `GET /api/scores/rank`
- [WebSocket Live Updates](./docs/api/websocket-live.md) - `ws://api/scores/live`

## Implementation Details

### 1. Redis Data Structure

**Sorted Set (Top 10 Only):**
```
Key: leaderboard:game_id
Type: ZSET (Sorted Set)
Members: user_id
Scores: user_score
Max Size: 10 users
```

**Cache:**
```
Key: leaderboard:cache
Type: STRING (JSON)
Value: Array of top 10 users
TTL: None (invalidated on updates)
```

**Pub/Sub Channel:**
```
Channel: scoreboard:updates
Purpose: Real-time update notifications
```

### 2. Lua Script (Atomic Score Update)

See [Leaderboard Cache Documentation](./leaderboardCACHE.md) for caching strategy and Lua script implementation.

### 3. Security Measures

#### Authentication
- JWT tokens required for score updates
- Token validation (signature, expiration, issuer)
- User identification from token

#### Authorization
- Users can only update their own scores
- Request validation ensures userId matches token

#### Rate Limiting
- Per-user: 100 updates/minute
- IP-based: Additional protection
- Redis-based distributed rate limiting

#### Input Validation
- Points must be positive integers
- Maximum 1000 points per update
- Request size limits

### 4. Code Structure

```
src/
├── domain/
│   ├── entities/
│   │   └── Score.ts
│   └── services/
│       └── ScoreboardService.ts
├── application/
│   ├── use-cases/
│   │   └── UpdateScoreUseCase.ts
│   └── dtos/
│       ├── UpdateScoreDTO.ts
│       └── LeaderboardDTO.ts
├── infrastructure/
│   ├── cache/
│   │   └── RedisScoreboardService.ts
│   ├── auth/
│   │   └── JwtAuthService.ts
│   └── websocket/
│       └── ScoreboardWebSocketServer.ts
└── presentation/
    ├── controllers/
    │   └── ScoreboardController.ts
    ├── middleware/
    │   ├── authMiddleware.ts
    │   └── rateLimiter.ts
    └── routes/
        └── scoreboardRoutes.ts
```

## Performance Characteristics

### Memory Usage
- **Redis Storage**: ~1 KB (only top 10 users)
- **Cache**: ~500 bytes (JSON serialized top 10)
- **Constant memory**: Regardless of total user count

### Operation Performance
- **Score Update**: ~0.5-1ms (Lua script execution)
- **Leaderboard Read**: ~0.1ms (from cache)
- **Cache Rebuild**: ~1-2ms
- **Throughput**: ~5,000-10,000 updates/sec

### Scalability
- **Horizontal Scaling**: Works with multiple Redis instances
- **Lock Contention**: Low (only conflicts for same user or cache updates)
- **Concurrent Updates**: Different users can update simultaneously

## Security Considerations


## Error Handling

### Error Responses

**400 Bad Request:**
```json
{
  "error": "Bad Request",
  "message": "Invalid points value. Must be between 1 and 1000."
}
```

**401 Unauthorized:**
```json
{
  "error": "Unauthorized",
  "message": "Invalid or expired authentication token"
}
```

**403 Forbidden:**
```json
{
  "error": "Forbidden",
  "message": "You can only update your own score"
}
```

**429 Too Many Requests:**
```json
{
  "error": "Rate limit exceeded",
  "message": "Too many score updates. Please try again later.",
  "retryAfter": 30
}
```

**500 Internal Server Error:**
```json
{
  "error": "Internal Server Error",
  "message": "An error occurred while updating score"
}
```

## Monitoring & Observability

### Key Metrics

- Score update rate
- Cache hit rate
- Lock contention
- Response times (P50, P95, P99)
- Error rates (4xx, 5xx)
- WebSocket connections

## Deployment Considerations

### Redis Configuration

```yaml
# docker-compose.yml
redis:
  image: redis:7-alpine
  ports:
    - "6379:6379"
  command: redis-server --appendonly yes
  volumes:
    - redis-data:/data
```

### Environment Variables

```bash
# Redis Configuration
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=

# JWT Configuration
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=24h

# Rate Limiting
RATE_LIMIT_ENABLED=true
RATE_LIMIT_MAX=100
RATE_LIMIT_WINDOW_MS=60000

# Server Configuration
PORT=3000
NODE_ENV=production
```

## Testing Strategy

### Unit Tests
- Scoreboard service logic
- Lua script execution
- Cache operations
- Lock acquisition/release

### Integration Tests
- API endpoint tests
- Authentication flow
- Rate limiting
- WebSocket connections

### Load Tests
- Concurrent score updates
- Cache stampede scenarios
- High read/write ratios


