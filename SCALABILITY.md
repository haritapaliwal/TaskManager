# SCALABILITY.md – Task Manager Architecture at Scale

This document describes the design decisions made to ensure Task Manager can scale horizontally and handle production traffic.

---

## 1. Stateless JWT Authentication (Horizontal Scaling)

Access tokens are **self-contained JSON Web Tokens** signed with a server secret. No session state is stored on the server.

- Every API node can validate a token independently — no shared session store required.
- Adding more Node.js instances behind a load balancer requires zero configuration changes.
- Refresh tokens *are* stored in MongoDB, but only for revocation purposes (logout), not for every request.

**Result:** App servers are completely stateless → pure horizontal scalability.

---

## 2. MongoDB Atlas — Elastic Database Scaling

MongoDB Atlas supports:

- **Auto-scaling**: Read/write capacity adjusts automatically based on load.
- **Horizontal sharding**: The `Task` collection can be sharded by `owner` (user ID), distributing writes across shards.
- **Replica sets**: 3-node replica set by default — automatic failover, high availability.
- **Global clusters**: Data can be geo-distributed for low-latency reads worldwide.

---

## 3. Redis for Caching Frequent Reads

Currently every GET request hits MongoDB. At scale, the following can be cached in Redis:

| Data | Cache Key Pattern | TTL |
|---|---|---|
| User task list | `tasks:user:{userId}:page:{n}` | 60 seconds |
| Admin stats | `admin:stats` | 5 minutes |
| User profile | `user:{userId}` | 5 minutes |

Cache is invalidated on any write (create/update/delete). This pattern reduces DB load by ~80% for read-heavy workloads.

---

## 4. Microservices-Ready Structure

The folder structure mirrors a microservice boundary:

```
server/
├── routes/v1/auth.routes.js     → Auth Service
├── routes/v1/task.routes.js     → Task Service
└── routes/v1/admin.routes.js    → Admin Service
```

Each feature (auth, tasks, admin) communicates only through HTTP routes and shared MongoDB collections today. To split into microservices later:

1. Extract each router + controller + model into its own Node.js service.
2. Replace direct function calls with REST or gRPC calls between services.
3. Add an API Gateway (e.g., Nginx, AWS API Gateway) in front.

---

## 5. Load Balancer — Nginx / AWS ALB

```
Client → Load Balancer (Nginx / AWS ALB)
               ├── Node Instance 1 :5000
               ├── Node Instance 2 :5000
               └── Node Instance 3 :5000
```

- **Round-robin** distribution across Node instances.
- Node.js **Cluster** module can be used before moving to multiple VMs — utilises all CPU cores.
- Health-check endpoint (`GET /health`) allows the LB to route around failed instances.

---

## 6. Docker Containerisation → Cloud Deployment

Every service runs in its own container:

```yaml
services:
  api:   # Node.js - scales horizontally (replicas: N)
  mongo: # MongoDB  - or replace with MongoDB Atlas
```

This enables:
- **Railway / Render**: Deploy by connecting GitHub repo, zero infra management.
- **AWS ECS / EKS**: Run the same Docker image in a managed Kubernetes cluster.
- **Zero-downtime deploys**: Rolling image updates with `docker service update`.

---

## 7. Soft Delete Strategy

Tasks and users are never permanently removed from the database — they receive `isDeleted: true`.

Benefits at scale:
- **Data recovery**: Accidentally deleted records can be restored instantly.
- **Audit trails**: Historical data is preserved for analytics.
- **No cascading deletes**: Referential integrity is maintained.

The `pre(/^find/)` Mongoose middleware automatically filters deleted records from all queries with zero application-layer changes.

---

## 8. Pagination on All List Endpoints

Every list endpoint supports `?page=N&limit=M` with a hard cap of 50 records per page.

- Prevents full-table scans on large collections.
- Indexed fields (`owner`, `status`, `createdAt`) make paginated queries O(log n).
- The response always includes `{ total, page, limit, totalPages }` for cursor-aware clients.

---

## Summary

| Concern | Solution |
|---|---|
| **Auth at scale** | Stateless JWT — any node validates independently |
| **DB scaling** | MongoDB Atlas auto-scaling + sharding by `owner` |
| **Read performance** | Redis cache layer (60s TTL) |
| **Compute scaling** | Docker + Nginx load balancer across N Node instances |
| **Service isolation** | Microservices-ready folder/route structure |
| **Deployment** | Docker Compose locally, Railway/Render/ECS in cloud |
| **Data safety** | Soft delete — no hard deletes in production |
| **Query efficiency** | Pagination with DB indexes + hard cap on limit |
