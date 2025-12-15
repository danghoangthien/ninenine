# NineNine Solutions

A collection of coding problems and solutions covering algorithms, backend architecture, and real-time systems.

## Overview

This repository contains three distinct problem solutions:

- **Problem 4**: Algorithm implementation - Sum to N
- **Problem 5**: Backend API - Promotion Code Management System
- **Problem 6**: Real-time System - Scoreboard API

## Problem 4: Sum to N

A TypeScript implementation demonstrating three different approaches to calculate the sum of integers from 1 to n.

### Approaches

1. **Iterative Loop** (`sum_to_n_a`): Traditional for-loop approach
2. **Array Reduce** (`sum_to_n_b`): Functional programming approach using Array.reduce()
3. **Recursive** (`sum_to_n_c`): Recursive function approach

### Features

- Handles edge cases (negative numbers, zero)
- Type-safe implementation
- Example usage and test cases included

### Quick Start

```bash
cd problem4
npm install
npx ts-node sum_to_n.ts
```

**Location**: [`problem4/`](./problem4/)

---

## Problem 5: Promotion Code API

A production-ready backend API built with ExpressJS and TypeScript, implementing Domain-Driven Design (DDD) architecture for managing promotion codes with JWT authentication.

**Location**: [`problem5/`](./problem5/)  
**Documentation**: See [problem5/README.md](./problem5/README.md) for detailed information, setup instructions, and API documentation.

---

## Problem 6: Scoreboard API

A real-time scoreboard system displaying the top 10 users' scores with live updates via WebSocket. Built with Redis, Lua scripts for atomic operations, and WebSocket for real-time updates.

**Location**: [`problem6/`](./problem6/)  
**Documentation**: See [problem6/README.md](./problem6/README.md) for detailed information, architecture, API endpoints, and implementation details.

---

## Repository Structure

```
ninenine/
├── problem4/          # Sum to N algorithm solutions
├── problem5/          # Promotion Code API (DDD architecture)
├── problem6/          # Scoreboard API (real-time system)
└── README.md          # This file
```

## Technologies Used

- **Languages**: TypeScript, JavaScript
- **Frameworks**: ExpressJS
- **Databases**: PostgreSQL, Redis
- **Architecture Patterns**: Domain-Driven Design (DDD)
- **Real-time**: WebSocket, Redis Pub/Sub
- **Testing**: Jest
- **Containerization**: Docker, Docker Compose

## Getting Started

Each problem is self-contained with its own dependencies and setup instructions. Navigate to the specific problem directory for detailed documentation.

## License

ISC

