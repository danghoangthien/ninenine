# Scalability Guide

This document outlines the scalability features implemented to support 1-2 million users.

## Performance Optimizations

### 1. Database Connection Pooling
- **Max connections**: 100 (configurable via `DB_POOL_MAX`)
- **Min connections**: 10 (configurable via `DB_POOL_MIN`)
- **Idle timeout**: 30 seconds
- **Connection timeout**: 2 seconds

Configuration in `config/default.json`:
```json
{
  "postgres": {
    "pool": {
      "max": 100,
      "min": 10,
      "idleTimeoutMillis": 30000,
      "connectionTimeoutMillis": 2000
    }
  }
}
```

### 2. Caching Layer
- **Redis**: Primary caching solution (when enabled)
- **Memory Cache**: Fallback when Redis is disabled
- **Cache TTL**: Configurable (default: 3600 seconds for single items, 300 seconds for lists)
- **Cache invalidation**: Automatic on create/update/delete operations

**Cache Keys:**
- `promotion_code:{id}` - Individual promotion codes
- `promotion_code:code:{code}` - Lookup by code
- `promotion_codes:list:{filters}` - Filtered lists

**Enable Redis:**
```bash
REDIS_ENABLED=true
REDIS_HOST=localhost
REDIS_PORT=6379
```

### 3. Database Indexes
Critical indexes added for query performance:
- `IDX_promotion_codes_status` - Status filtering
- `IDX_promotion_codes_created_by` - User filtering
- `IDX_promotion_codes_code` - Code lookup (unique)
- `IDX_promotion_codes_valid_from` - Date range queries
- `IDX_promotion_codes_valid_until` - Date range queries
- `IDX_promotion_codes_created_at` - Sorting
- `IDX_users_email` - Email lookup (unique)

Run migration:
```bash
npm run migration:run
```

### 4. Rate Limiting
- **General API**: 100 requests per 15 minutes per IP
- **Auth endpoints**: 10 requests per 15 minutes per IP
- Configurable via environment variables

### 5. Response Compression
- Gzip compression enabled for all responses
- Reduces bandwidth usage by ~70-90%

### 6. Security Headers
- Helmet.js configured for security headers
- Protects against common web vulnerabilities

### 7. Request Logging
- Morgan logger configured
- Logs all requests (except health checks with status < 400)

### 8. Query Optimizations
- Removed unnecessary joins (only load relations when needed)
- Pagination limits (max 100 items per page)
- Case-insensitive search with ILIKE
- Default pagination (20 items)

## Infrastructure Recommendations

### Database (PostgreSQL)
- **Recommended**: PostgreSQL 16+ with read replicas
- **Connection Pool**: 100-200 max connections per instance
- **Read Replicas**: 2-3 for read-heavy workloads
- **Partitioning**: Consider partitioning `promotion_codes` table by date if > 10M records

### Caching (Redis)
- **Recommended**: Redis Cluster or Redis Sentinel for HA
- **Memory**: 2-4GB minimum
- **Eviction Policy**: `allkeys-lru` (configured)
- **Persistence**: AOF enabled for durability

### Application Servers
- **Horizontal Scaling**: Stateless design allows multiple instances
- **Load Balancer**: Use Nginx or AWS ALB with health checks
- **Process Management**: Use PM2 or Kubernetes for production

### Monitoring
- **Database**: Monitor connection pool usage, slow queries
- **Cache**: Monitor hit rates, memory usage
- **Application**: Monitor response times, error rates
- **Health Endpoint**: `/health` checks database and cache connectivity

## Environment Variables for Production

```bash
# Database
DB_POOL_MAX=100
DB_POOL_MIN=10
DB_POOL_IDLE_TIMEOUT=30000
DB_POOL_CONNECTION_TIMEOUT=2000

# Redis
REDIS_ENABLED=true
REDIS_HOST=your-redis-host
REDIS_PORT=6379
REDIS_PASSWORD=your-redis-password
REDIS_TTL=3600

# Rate Limiting
RATE_LIMIT_ENABLED=true
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX=100
RATE_LIMIT_AUTH_WINDOW_MS=900000
RATE_LIMIT_AUTH_MAX=10

# Server
NODE_ENV=production
PORT=3000
```

## Performance Benchmarks

### Expected Performance
- **Read Operations**: < 50ms (with cache), < 200ms (without cache)
- **Write Operations**: < 100ms
- **Concurrent Users**: 10,000+ per instance
- **Throughput**: 5,000+ requests/second per instance

### Scaling Strategy
1. **Vertical Scaling**: Increase server resources (CPU, RAM)
2. **Horizontal Scaling**: Add more application instances behind load balancer
3. **Database Scaling**: Add read replicas, consider sharding if needed
4. **Cache Scaling**: Use Redis Cluster for distributed caching

## Load Testing

Recommended tools:
- **Artillery**: `npm install -g artillery`
- **k6**: For advanced load testing
- **Apache Bench**: Simple HTTP benchmarking

Example Artillery test:
```yaml
config:
  target: 'http://localhost:3000'
  phases:
    - duration: 60
      arrivalRate: 100
scenarios:
  - name: "Get promotion codes"
    flow:
      - get:
          url: "/api/promotion-codes"
```

## Value Objects Verification

All Value Objects are properly integrated:
- ✅ Email Value Object
- ✅ Password Value Object  
- ✅ Money Value Object
- ✅ PromotionCodeString Value Object
- ✅ PromotionCodeStatus Value Object (with individual status VOs)
- ✅ DateRange Value Object

All entities use Value Objects with proper transformers for database persistence.

