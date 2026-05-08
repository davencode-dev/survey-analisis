# Voz · Comentarios de encuesta

Herramienta interna para procesar de forma colaborativa los comentarios de la
encuesta de satisfacción anual: votar prioridad, votar en qué área hay que
actuar (equipo / sección / empresa), proponer acciones (con upvotes), añadir
ejemplos reales y generar un informe final para management.

Stack: **Next.js 15 (App Router) + TypeScript + Tailwind CSS v4 + Supabase
(Postgres con RLS, magic-link auth, realtime)**.

---

## Setup local

### Requisitos

- Node.js 20+
- pnpm 9+ (`corepack enable && corepack prepare pnpm@latest --activate`)

### 1. Crear un proyecto Supabase

1. Entra a [supabase.com](https://supabase.com) y crea una cuenta.
2. **New project** → ponle nombre (p. ej. `voz`), región cerca de tu equipo,
   genera y guarda la contraseña de la base de datos.
3. Espera ~1 minuto a que esté listo.
4. En el panel del proyecto:
   - **Project Settings → API**: copia `Project URL` y `anon public`.
   - **Project Settings → API → service_role**: copia esta clave también
     (útil más adelante; la v1 no la necesita en runtime).
5. **Authentication → Providers → Email** → activa **Email Magic Link**.
6. (Recomendado para uso interno) **Authentication → Sign In / Up →
   Confirm email** → desactívalo. Así tus compañeros pueden entrar con un
   solo clic en el enlace que reciben.
7. **Authentication → URL Configuration**:
   - **Site URL**: `http://localhost:3000` durante desarrollo.
   - **Redirect URLs**: añade `http://localhost:3000/auth/callback`.
   - Cuando despliegues en Vercel, añade también la URL de producción
     (ej: `https://voz.vercel.app` y `https://voz.vercel.app/auth/callback`).

### 2. Aplicar las migraciones SQL

Tienes dos formas:

**Opción A — desde el dashboard (sencillo):**

1. Ve a **SQL Editor → New query**.
2. Copia y pega el contenido de [`supabase/migrations/0001_init.sql`](supabase/migrations/0001_init.sql), ejecuta.
3. Repite con [`supabase/migrations/0002_profile_trigger.sql`](supabase/migrations/0002_profile_trigger.sql).

**Opción B — con el CLI de Supabase (para repetibilidad):**

```bash
npx supabase login
npx supabase link --project-ref <tu-project-ref>
npx supabase db push
```

### 3. Variables de entorno

```bash
cp .env.local.example .env.local
```

Rellena `.env.local` con los valores de Supabase:

```
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGci...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGci...
```

### 4. Arrancar

```bash
pnpm install
pnpm dev
```

Abre [http://localhost:3000](http://localhost:3000). Te redirigirá a
`/login`. Introduce tu email, recibirás el enlace mágico, click → vuelves
a la app y se te pedirá un nombre (la primera vez).

### Setup local con `supabase start` (alternativa para desarrollo aislado)

Si prefieres una base de datos local en Docker:

```bash
npx supabase start                # arranca Postgres + Studio + Auth en local
npx supabase db reset             # aplica las migraciones
```

`supabase start` te imprime las claves locales (`anon`, `service_role`,
URL `http://127.0.0.1:54321`). Úsalas en `.env.local`. El bucket de email
local (Inbucket) está en `http://127.0.0.1:54324` — ahí ves los magic
links sin enviar emails reales.

---

## Deploy en Vercel

1. Push del repo a GitHub.
2. En [vercel.com](https://vercel.com) → **Add New… → Project** → importa el
   repositorio. Framework `Next.js` se detecta solo.
3. **Environment Variables**: añade las tres del `.env.local` (asegúrate de
   marcar `Production`, `Preview` y `Development` para las dos
   `NEXT_PUBLIC_…`).
4. **Deploy**.
5. Vuelve a Supabase → **Authentication → URL Configuration**:
   - Añade tu URL de Vercel (ej: `https://voz.vercel.app`) a **Site URL**
     y a **Redirect URLs** (incluyendo `/auth/callback`).
6. Listo. Comparte la URL con tu equipo.

---

## Cómo añadir compañeros

Cualquier persona puede registrarse desde `/login` con su email; recibirán
un magic link, harán click y entrarán. La primera vez se les pedirá un
nombre que se mostrará junto a sus votos, acciones propuestas y ejemplos.

### Restringir el acceso a un dominio concreto

Para limitar a, p. ej., `@tuempresa.com`, ejecuta este SQL en el dashboard
de Supabase:

```sql
create or replace function public.enforce_email_domain()
returns trigger
language plpgsql
security definer
as $$
begin
  if new.email !~* '@(tuempresa\.com)$' then
    raise exception 'Email domain not allowed';
  end if;
  return new;
end;
$$;

drop trigger if exists enforce_email_domain on auth.users;
create trigger enforce_email_domain
  before insert on auth.users
  for each row execute function public.enforce_email_domain();
```

Cambia `tuempresa\.com` por tu dominio (escapando los puntos). Para
varios dominios usa una alternancia: `@(tuempresa\.com|otroempresa\.com)$`.

---

## Estructura del proyecto

```
app/
  layout.tsx                 # fuentes Fraunces / IBM Plex
  page.tsx                   # redirige a /comments o /login
  login/                     # form de magic-link
  auth/
    callback/                # exchange code → session
    signout/                 # POST /auth/signout
  api/profile/               # POST display_name
  (authed)/                  # rutas protegidas (header + tabs + name gate)
    comments/                # lista
    comments/[id]/           # detalle de un comentario
    add/                     # añadir comentarios en bulk
    report/                  # informe + Markdown + print
components/
  auth/                      # LoginForm
  layout/                    # Header, Tabs, NameGate
  comments/                  # CommentsList, CommentCard, CommentDetail,
                             # ImportanceVoter, AreaVoter, ProposedActions,
                             # Examples
  add/                       # AddView
  report/                    # ReportView, ReportCard, SummaryStat
  ui/                        # Section
lib/
  supabase/                  # browser, server, middleware clients
  hooks/useLiveComments.ts   # suscripción realtime a las 6 tablas
  stats.ts                   # getCommentStats, enrichAndSortComments
  markdown-report.ts         # buildMarkdownReport
  format.ts                  # fmtShortDate, fmtFullDate
  queries.ts                 # fetchAllComments, fetchCommentById
types/
  db.ts                      # tipo Database (paridad con el schema)
  domain.ts                  # CommentWithRelations, CommentStats, …
supabase/
  migrations/0001_init.sql
  migrations/0002_profile_trigger.sql
  config.toml
proxy.ts                     # auth gate + cookie refresh (Next.js 16 proxy)
```

### Regenerar `types/db.ts` desde el schema real

```bash
npx supabase gen types typescript --project-id <ref> --schema public > types/db.ts
```

---

## Scripts

```bash
pnpm dev          # arranca next dev (Turbopack)
pnpm build        # build de producción
pnpm start        # sirve el build (después de build)
pnpm lint         # eslint
pnpm typecheck    # tsc --noEmit
```

---

## Decisiones de diseño

- **Server Components por defecto** para fetching inicial (vía Supabase
  con cookies). Solo lo interactivo (voters, formularios, listas en vivo)
  es `'use client'`.
- **RLS**: todo se valida en Postgres. Cualquier autenticado puede leer;
  solo puedes mutar tus propias filas. Sin service_role en cliente.
- **Optimistic updates**: voters, acciones y ejemplos aplican el cambio
  local primero, hacen rollback si la mutación falla.
- **Realtime**: una sola suscripción a las 6 tablas relevantes que
  re-renderiza la UI sin recargar.
- **Diseño editorial**: Fraunces (display), IBM Plex Sans (body),
  IBM Plex Mono (mono), acento `amber-700` sobre `stone-100`. Mantenido
  del prototipo original.
- **Sin tests, i18n, dark mode ni paginación** en v1, por encargo.
