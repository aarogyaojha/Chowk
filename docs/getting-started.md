# Chowk getting started

Prerequisites: Node 24 (see `.nvmrc`), Corepack, Git, and Docker Compose.

```sh
corepack enable
pnpm install
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local
docker compose up -d mongo
pnpm dev
```

The web app runs at `http://localhost:3000`; the API runs at `http://localhost:3001/api/v1`. Run `pnpm build`, `pnpm lint`, `pnpm typecheck`, and `pnpm test` to verify the workspace. Run `pnpm --filter web test:responsive` for the device matrix.
