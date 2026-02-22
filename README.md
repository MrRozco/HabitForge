# HabitForge

HabitForge is a serene, modern habit tracker that blends calm design with AI-powered guidance. Create habits with structure or natural language, track daily completions, and receive gentle weekly insights from Grok.

## Highlights

- Next.js App Router + Server Actions
- Supabase Auth, Postgres, and Realtime subscriptions
- Tailwind CSS + shadcn/ui with a soft, calming palette
- Grok-powered natural language parsing + weekly insights
- Calm, minimal UI with gentle motion and accessible focus states

## Local setup

1) Install dependencies:

```bash
npm install
```

2) Create .env.local:

```bash
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
XAI_API_KEY=your-xai-api-key
XAI_MODEL=your-xai-model-id
```

3) Run the app:

```bash
npm run dev
```

## Aesthetic notes

- Soft neutrals, generous whitespace, and calm typography.
- Minimal shadows and gentle transitions (200–300ms ease-out).
- Dark mode stays quiet with deep charcoal and softened accents.

## Tech stack

- Next.js 15 (App Router)
- TypeScript (strict)
- Tailwind CSS + shadcn/ui
- Supabase (auth + realtime)
- Zod, sonner, lucide-react, date-fns, recharts, framer-motion
