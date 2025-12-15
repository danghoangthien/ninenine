# Get Leaderboard API

## Endpoint

`GET /api/scores/leaderboard`

## Description

Retrieves top 10 users' scores. Response is cached. Retries up to 3 times if cache unavailable.

## Authentication

**Optional** - If provided, can include personalized rank information

## Request

### Headers

```
Authorization: Bearer {JWT_TOKEN}  (optional)
```

### Query Parameters

None

## Response

### Success Response (200 OK)

```json
{
  "leaderboard": [
    {
      "userId": "user1",
      "score": 1000,
      "rank": 0,
      "timestamp": 1234567890
    },
    {
      "userId": "user2",
      "score": 950,
      "rank": 1,
      "timestamp": 1234567890
    },
    {
      "userId": "user3",
      "score": 900,
      "rank": 2,
      "timestamp": 1234567890
    }
    // ... up to 10 users
  ],
  "version": 123
}
```

#### Response Fields

| Field | Type | Description |
|-------|------|-------------|
| `leaderboard` | array | Array of leaderboard entries (max 10) |
| `leaderboard[].userId` | string | User identifier |
| `leaderboard[].score` | number | User's current score |
| `leaderboard[].rank` | number | User's rank (0-9, where 0 is highest) |
| `leaderboard[].timestamp` | number | Unix timestamp when entry was last updated |
| `version` | number | Cache version number (for optimistic locking) |

### Empty Response (200 OK)

If cache is not available after retries:

```json
{
  "leaderboard": [],
  "version": 0
}
```

## Sequence Diagram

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

## Implementation Details

### Caching Strategy
- Cache key: `leaderboard:cache`
- Cache type: JSON string
- Expiration: None (invalidated on updates only)

### Retry Logic
If cache unavailable: wait 50ms, retry up to 3 times, return empty array if still unavailable.

### Performance
- Cache hit: ~0.1ms
- Cache miss: ~150ms (3 retries)

## Example Usage

### cURL

```bash
# Without authentication
curl https://api.example.com/api/scores/leaderboard

# With authentication (optional)
curl https://api.example.com/api/scores/leaderboard \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

### JavaScript (Fetch)

```javascript
// Without authentication
const response = await fetch('https://api.example.com/api/scores/leaderboard');
const data = await response.json();

console.log('Top 10 users:');
data.leaderboard.forEach((entry, index) => {
  console.log(`${index + 1}. ${entry.userId}: ${entry.score}`);
});
```

### TypeScript

```typescript
interface LeaderboardEntry {
  userId: string;
  score: number;
  rank: number;
  timestamp: number;
}

interface LeaderboardResponse {
  leaderboard: LeaderboardEntry[];
  version: number;
}

async function getLeaderboard(
  token?: string
): Promise<LeaderboardResponse> {
  const headers: HeadersInit = {
    'Content-Type': 'application/json'
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(
    'https://api.example.com/api/scores/leaderboard',
    { headers }
  );

  if (!response.ok) {
    throw new Error(`Failed to get leaderboard: ${response.statusText}`);
  }

  return response.json();
}
```

### React Hook Example

```typescript
import { useState, useEffect } from 'react';

function useLeaderboard(token?: string) {
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    async function fetchLeaderboard() {
      try {
        setLoading(true);
        const response = await getLeaderboard(token);
        setLeaderboard(response.leaderboard);
      } catch (err) {
        setError(err as Error);
      } finally {
        setLoading(false);
      }
    }

    fetchLeaderboard();
    
    // Refresh every 5 seconds
    const interval = setInterval(fetchLeaderboard, 5000);
    return () => clearInterval(interval);
  }, [token]);

  return { leaderboard, loading, error };
}
```


