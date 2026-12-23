---
name: tonssbase-postgres-best-practices
description: Bonnes pratiques officielles pour développer avec TonssBase (@tonssbase/tonssbase-js), PostgreSQL 15, GoTrue Auth, Storage S3/MinIO et Row Level Security (RLS).
---

# TonssBase Best Practices

Lorsque tu écris du code qui interagit avec une base de données, l'authentification ou le stockage de fichiers dans un projet **TonssBase** :

## 1. SDK officiel
- **Toujours** utiliser le SDK officiel **`@tonssbase/tonssbase-js`** (jamais `@supabase/supabase-js` directement dans le code applicatif).
- Initialiser le client avec `createTonssbaseClient()` :

```ts
import { createTonssbaseClient } from '@tonssbase/tonssbase-js';

export const tonssbase = createTonssbaseClient(
  process.env.NEXT_PUBLIC_TONSSBASE_URL!,
  process.env.NEXT_PUBLIC_TONSSBASE_ANON_KEY!
);
```

## 2. Variables d'environnement
- Côté client (public) :
  - `NEXT_PUBLIC_TONSSBASE_URL`
  - `NEXT_PUBLIC_TONSSBASE_ANON_KEY`
- Côté serveur (secret — **ne jamais exposer au client**) :
  - `TONSSBASE_SERVICE_ROLE_KEY`

## 3. Sécurité PostgreSQL & RLS
- Toujours activer le Row Level Security sur chaque nouvelle table :
  ```sql
  alter table public.ma_table enable row level security;
  ```
- Toujours définir des politiques explicites (`for select`, `for insert`, `for update`, `for delete`) basées sur `auth.uid()`.
- Ne jamais utiliser `TONSSBASE_SERVICE_ROLE_KEY` dans un composant client (`'use client'`).

## 4. Endpoints API TonssBase
- REST (PostgREST) : `${TONSSBASE_URL}/rest/v1/`
- Auth (GoTrue) : `${TONSSBASE_URL}/auth/v1/`
- Storage (S3/MinIO) : `${TONSSBASE_URL}/storage/v1/`
