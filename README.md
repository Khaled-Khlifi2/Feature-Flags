### Feature Flag & Release Management System

A robust, deterministic feature flag evaluation engine built with Node.js, TypeScript, and Express. This system allows for real-time feature management, environment-specific gating, and consistent user-based rollouts.

## Key Features
- **Management API:** Full CRUD capabilities for feature flag configurations.
- **Hierarchical Evaluation:** A strict logic "gauntlet" (Kill Switch -> Environment -> Tenant -> Rollout).
- **Deterministic Rollout:** Uses MD5 hashing to ensure a userId always maps to the same experience (bucket) for a specific flag.
- **Type Safety:** Built with strict TypeScript configuration and ESM modules.
- **Validation:** Robust error handling for malformed API requests.
---
## Architecture

The project follows a Clean Architecture pattern to separate concerns:
- `src/server.ts`: Entry point and middleware configuration.
- `src/routes/`: Express routers for API endpoint definitions.
- `src/services/`: Pure business logic (the evaluation engine).
- `src/utils/`: Shared helper functions (hashing logic).
- `src/types/`: Centralized TypeScript interfaces.
---
## Getting Started
**Prerequisites**
- Node.js (v18 or higher recommended)
- npm
**Installation**
1. Extract the submission ZIP.
2. Navigate to the project folder:
```Bash
  cd feature-release-system
```
3. Install dependencies:
```Bash
  npm install
```
**Running the System**
1. **Start the Backend API:**
```Bash
npm run dev
```
The server will run at `http://localhost:3000`.
2. **Start the Frontend Dashboard:**
```Bash
npm run frontend
```
(Or open `src/frontend/index.html` directly in your browser).

3. **Run Automated Tests:**
```Bash
  npm test
```
---
## API Usage Examples
1. **Create a Flag**
```Bash

curl -X PUT http://localhost:3000/flags/ui_refresh \
-H "Content-Type: application/json" \
-d '{
  "description": "New UI Layout",
  "environment": "prod",
  "enabled": true,
  "defaultValue": false,
  "allowedTenants": ["tenant_alpha"],
  "rolloutPercentage": 50
}'
```
2. **Evaluate for a User**
```Bash

curl -X POST http://localhost:3000/evaluate \
-H "Content-Type: application/json" \
-d '{
  "flagKey": "ui_refresh",
  "environment": "prod",
  "tenantId": "tenant_alpha",
  "userId": "user_123"
}'
```
---
## Evaluation Logic Flow
1. **Flag Existence:** If the flag key doesn't exist, return `NOT_FOUND`.
2. **Kill Switch:** If `enabled` is false, return `DISABLED_VIA_KILL_SWITCH`.
3. **Environment:** If the request environment doesn't match the flag, return `ENVIRONMENT_MISMATCH`.
4. **Tenant Gating:** If `allowedTenants` is defined, verify the user's `tenantId`.
5. **Rollout:** Calculate `(MD5(userId + flagKey) % 100)`. If result < `rolloutPercentage`, return `ENABLED`.
---
**Author:** Khaled Khlifi
**Project:** Feature Release System (PFE Internship Submission)