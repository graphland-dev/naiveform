# NaiveForm

Form builder monorepo — NestJS API, Vite console, public form app, and marketing landing.

## Stack

| Layer | Choice |
| --- | --- |
| Console | Vite, TanStack Router, TanStack Query |
| Form fill | Next.js (`apps/form`) |
| Landing | Next.js (`apps/landing`) |
| API | NestJS, GraphQL (`/graphql`), Better Auth |
| Multi-tenant | Yes — Better Auth organizations |
| Database | MongoDB (remote) |
| API infra | mail, redis, queues (BullMQ), R2 uploads |

## Apps

| App | Package | Dev URL |
| --- | --- | --- |
| API | `@naiveform/api` | http://localhost:4001 |
| Console | `@naiveform/console` | http://localhost:5173 |
| Form | `@naiveform/form` | http://localhost:3000 |
| Landing | `@naiveform/landing` | http://localhost:3001 |

## Quick start

```bash
docker compose up -d          # Redis (requires Docker)
# Or: brew services start redis
cp apps/api/.env.example apps/api/.env
cp apps/console/.env.example apps/console/.env
cp apps/form/.env.example apps/form/.env
cp apps/landing/.env.example apps/landing/.env
# Edit apps/api/.env — set MONGODB_URI, BETTER_AUTH_SECRET, R2 keys, etc.
bun install
bun dev                       # mprocs: api + console + form + landing
```

- API health: http://localhost:4001/health
- Swagger: http://localhost:4001/docs
- GraphQL: http://localhost:4001/graphql
- Public form: `GET/POST /f/:idOrSlug`
- Console: http://localhost:5173 → `/access`
- Form fill: http://localhost:3000/:formIdOrSlug
- Landing: http://localhost:3001
