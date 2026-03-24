# ⚡ DevUp

One command to set up any development environment.

```bash
cd your-project
devup
```

Auto-detects your stack, installs dependencies, starts databases, copies env files — in seconds.

![npm](https://img.shields.io/npm/v/devup-cli)
![License](https://img.shields.io/badge/license-MIT-green)

## What It Does

```
$ devup

  ⚡ DevUp
  One command to set up your dev environment

  Detecting project stack
  ✔ Found devup.yaml (my-api)
  ✔ Detected: node (pnpm)

  Starting services
  ✔ postgres running on port 5432
  ✔ redis running on port 6379

  Environment files
  ✔ Copied .env.example → .env

  Installing dependencies
  ✔ Dependencies installed

  Ready! 🚀

  postgres  localhost:5432
  redis     localhost:6379

  ℹ Run pnpm run dev to start your app
```

## Install

```bash
npm install -g devup-cli
```

## Commands

| Command | Description |
|---------|-------------|
| `devup` or `devup up` | Detect stack, install deps, start services |
| `devup down` | Stop all services |
| `devup status` | Show running services |
| `devup doctor` | Check system requirements |
| `devup init` | Create devup.yaml config |

## Stack Detection

DevUp auto-detects:

| File | Stack | Package Manager |
|------|-------|----------------|
| `package.json` | Node.js | npm/yarn/pnpm/bun (from lockfile) |
| `requirements.txt` / `pyproject.toml` | Python | pip/pipenv |
| `Cargo.toml` | Rust | cargo |
| `go.mod` | Go | go |
| `docker-compose.yml` | Docker | docker compose |

## Service Detection

From your `package.json` dependencies, DevUp auto-detects needed services:

| Dependency | Service | Port |
|-----------|---------|------|
| `pg`, `prisma`, `typeorm`, `drizzle-orm` | PostgreSQL | 5432 |
| `redis`, `ioredis`, `bullmq` | Redis | 6379 |
| `mongodb`, `mongoose` | MongoDB | 27017 |
| `mysql`, `mysql2` | MySQL | 3306 |
| `amqplib` | RabbitMQ | 5672 |
| `@elastic/elasticsearch` | Elasticsearch | 9200 |

## Configuration (devup.yaml)

```yaml
name: my-project
version: 1

stack:
  runtime: node
  package_manager: pnpm

services:
  postgres:
    port: 5432
    version: "16"
    env:
      POSTGRES_DB: myapp
      POSTGRES_USER: dev
      POSTGRES_PASSWORD: dev
  redis:
    port: 6379

env:
  copy:
    - from: .env.example
      to: .env

hooks:
  post_up: "npx prisma migrate dev"
```

## Requirements

- Node.js 20+
- Docker (for services)

## License

MIT
