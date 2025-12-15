# Update Score API

## Endpoint

`POST /api/scores/update`

## Description

Updates a user's score by adding points. Maintains top 10 users automatically. Updates cache and publishes live update event if user is in top 10.

## Authentication

**Required** - JWT Bearer token

## Request

### Headers

```
Authorization: Bearer {JWT_TOKEN}
Content-Type: application/json
```

### Request Body

```json
{
  "points": 10
}
```

#### Request Body Schema

| Field | Type | Required | Constraints | Description |
|-------|------|----------|-------------|-------------|
| `points` | number | Yes | Integer, 1-1000 | Points to add to user's score |

## Response

### Success Response (200 OK)

```json
{
  "success": true,
  "oldScore": 100,
  "newScore": 110,
  "rank": 5,
  "wasInTop10": true,
  "addedToLeaderboard": true,
  "leaderboardUpdated": true,
  "timestamp": 1234567890
}
```

#### Response Fields

| Field | Type | Description |
|-------|------|-------------|
| `success` | boolean | Always `true` for successful updates |
| `oldScore` | number | User's score before update |
| `newScore` | number | User's score after update |
| `rank` | number \| null | User's rank in leaderboard (0-9) or `null` if not in top 10 |
| `wasInTop10` | boolean | Whether user was already in top 10 before update |
| `addedToLeaderboard` | boolean | Whether user was added/updated in leaderboard |
| `leaderboardUpdated` | boolean | Whether leaderboard cache was updated |
| `timestamp` | number | Unix timestamp of the update |

### Error Responses

#### 400 Bad Request

```json
{
  "error": "Bad Request",
  "message": "Invalid points value. Must be between 1 and 1000."
}
```


#### 401 Unauthorized

```json
{
  "error": "Unauthorized",
  "message": "Invalid or missing authentication token"
}
```


#### 403 Forbidden

```json
{
  "error": "Forbidden",
  "message": "You can only update your own score"
}
```


#### 429 Too Many Requests

```json
{
  "error": "Rate limit exceeded",
  "message": "Too many score updates, please try again later",
  "retryAfter": 30
}
```


#### 500 Internal Server Error

```json
{
  "error": "Internal Server Error",
  "message": "An error occurred while updating score"
}
```

## Sequence Diagram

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

## Implementation Details

### Rate Limiting
- Per-user: 100 updates/minute
- IP-based: 1000 requests/minute

### Locking Strategy
- Per-user lock: Prevents duplicate updates (TTL: 5s)
- Cache lock: Ensures consistent cache rebuilds (TTL: 2s)

### Atomic Operations
Uses Lua script to maintain exactly 10 users atomically.

### Cache Update
Cache updated only when user is in top 10. Rebuilt atomically on updates.

### Live Updates
Update events published to Redis Pub/Sub when user is in top 10. WebSocket server broadcasts to all clients.

## Example Usage

### cURL

```bash
curl -X POST https://api.example.com/api/scores/update \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json" \
  -d '{"points": 10}'
```

### JavaScript (Fetch)

```javascript
const response = await fetch('https://api.example.com/api/scores/update', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${jwtToken}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    points: 10
  })
});

const result = await response.json();
console.log('New score:', result.newScore);
console.log('Rank:', result.rank);
```

### TypeScript

```typescript
interface UpdateScoreRequest {
  points: number;
}

interface UpdateScoreResponse {
  success: boolean;
  oldScore: number;
  newScore: number;
  rank: number | null;
  wasInTop10: boolean;
  addedToLeaderboard: boolean;
  leaderboardUpdated: boolean;
  timestamp: number;
}

async function updateScore(
  points: number,
  token: string
): Promise<UpdateScoreResponse> {
  const response = await fetch('https://api.example.com/api/scores/update', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ points })
  });

  if (!response.ok) {
    throw new Error(`Failed to update score: ${response.statusText}`);
  }

  return response.json();
}
```


