# Get User Rank API

## Endpoint

`GET /api/scores/rank`

## Description

Retrieves rank and score for authenticated user. Returns 404 if user is not in top 10.

## Authentication

**Required** - JWT Bearer token

## Request

### Headers

```
Authorization: Bearer {JWT_TOKEN}
```

### Query Parameters

None (userId extracted from JWT token)

## Response

### Success Response (200 OK)

```json
{
  "userId": "user123",
  "rank": 5,
  "score": 150
}
```

#### Response Fields

| Field | Type | Description |
|-------|------|-------------|
| `userId` | string | User identifier (from JWT token) |
| `rank` | number | User's rank in leaderboard (0-9, where 0 is highest) |
| `score` | number | User's current score |

### Error Responses

#### 401 Unauthorized

```json
{
  "error": "Unauthorized",
  "message": "Invalid or missing authentication token"
}
```


#### 404 Not Found

```json
{
  "error": "Not in top 10",
  "message": "User is not currently in the top 10 leaderboard"
}
```


## Sequence Diagram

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

## Implementation Details

### Redis Operations
- ZREVRANK: Gets user rank (0-9) or null if not in top 10
- ZSCORE: Gets user score (only if in top 10)

### Performance
- Operation time: ~0.2ms
- Read-only operation, no locks

## Example Usage

### cURL

```bash
curl https://api.example.com/api/scores/rank \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

### JavaScript (Fetch)

```javascript
async function getUserRank(token) {
  const response = await fetch('https://api.example.com/api/scores/rank', {
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });

  if (response.status === 404) {
    console.log('User is not in top 10');
    return null;
  }

  if (!response.ok) {
    throw new Error(`Failed to get rank: ${response.statusText}`);
  }

  const data = await response.json();
  console.log(`Rank: ${data.rank + 1}, Score: ${data.score}`);
  return data;
}
```

### TypeScript

```typescript
interface UserRankResponse {
  userId: string;
  rank: number;
  score: number;
}

async function getUserRank(token: string): Promise<UserRankResponse | null> {
  const response = await fetch('https://api.example.com/api/scores/rank', {
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });

  if (response.status === 404) {
    return null; // User not in top 10
  }

  if (!response.ok) {
    throw new Error(`Failed to get rank: ${response.statusText}`);
  }

  return response.json();
}
```

### React Hook Example

```typescript
import { useState, useEffect } from 'react';

function useUserRank(token: string) {
  const [rank, setRank] = useState<number | null>(null);
  const [score, setScore] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    async function fetchRank() {
      try {
        setLoading(true);
        const data = await getUserRank(token);
        if (data) {
          setRank(data.rank);
          setScore(data.score);
        } else {
          setRank(null);
          setScore(null);
        }
      } catch (err) {
        setError(err as Error);
      } finally {
        setLoading(false);
      }
    }

    if (token) {
      fetchRank();
      
      // Refresh every 10 seconds
      const interval = setInterval(fetchRank, 10000);
      return () => clearInterval(interval);
    }
  }, [token]);

  return { rank, score, loading, error };
}
```


