# RAG Implementation — Grounded Pooja Assistant

Status: **design draft for review. No code written yet.** Derived from `docs/PRD.md` (sections 3, 4.2, 6),
`docs/HANDOFF-2026-11-21.md` (AI assistant is the *last* stage) and the current `mobile/` code.

## 1. Goal and non-goals

**Goal.** Answer doubts *during a pooja* ("which leaf is next?", "can I use a steel plate?", "I'm late, what can I skip?")
using only verified vidhi content, in Telugu or English, aware of the current step, the user's tradition, headcount and today's panchangam.

**Non-goals (hard rules from the PRD).**
- The LLM never invents mantras, quantities, dates or timings. Those come from content or deterministic code.
- Theological / out-of-scope questions get a polite "please consult a priest" (see §7), not an opinion.
- The app never calls the LLM directly; it calls our own endpoint.

## 2. What exists today (and what that changes)

| Fact in the repo | Consequence |
|---|---|
| Backend is **Supabase** (`schema.sql`, `src/lib/supabase.ts`, Supabase Auth), not Firebase as the PRD suggested | Use **Supabase Postgres + `pgvector`** for the vector store and a **Supabase Edge Function** as the AI service. One platform, RLS already in place. Update PRD 4.2 accordingly. |
| `ChatScreen.tsx` is a keyword-matched stub (`CANNED` regexes) | Replace `send()` with a call to the new `/assistant` endpoint; keep the UI. |
| Content is structured in code: `src/data/books.ts` (`BookBlock`: chapter / instruction / mantra / katha / note, `en`+`te`, `only: tradition[]`, `sankalpa`), `src/data/poojas.ts` (steps, items), `src/data/regional.ts` | Ingest straight from these types; they already carry **language, tradition and block kind** = ready-made chunk metadata. |
| Quantity calculator is deterministic (`calculateChecklist`) | Exposed to the model as a **tool**, never retrieved or guessed. |
| Panchangam engine runs **on device** (`src/lib/panchangam/`) | The client sends today's brief (tithi, nakshatra, Rahu, Abhijit) in the request; the server does not recompute it. |
| Content is a **draft** pending the owner's PDF + purohit review | Every chunk carries `verified: bool`; unverified content is retrievable only in dev. |

## 3. Architecture

```
 RN app (ChatScreen / Reader "Ask a doubt" / voice)
        │  POST /assistant  { question, lang, tradition, poojaId, stepId, headcount, panchangam, history[] }
        ▼
 Supabase Edge Function  "assistant"      (auth: Supabase JWT, rate-limited per user)
   1. classify   → in-scope? small talk? planning? quantity? (cheap model / rules)
   2. rewrite    → standalone query (+ step title, tradition) in EN and TE
   3. retrieve   → pgvector (cosine) + Postgres full-text, hybrid, filtered by tradition/verified
   4. rerank     → top 6–8 chunks, drop below score floor
   5. generate   → Claude with ONLY those chunks + tools (calculate_checklist, get_step)
   6. verify     → every claim cites a chunk id; mantra text must be a verbatim substring of a chunk
   7. respond    → streamed answer + citations [{chunkId, title, source}] or the "ask a priest" fallback
        ▼
 Postgres (Supabase):  kb_documents · kb_chunks(embedding vector) · assistant_logs · assistant_feedback
```

Why an Edge Function and not a separate Node/Cloud Run service: the logic is request/response with a few DB calls;
it keeps secrets (LLM + embedding keys) off the device and avoids a second deployment. Move to a service only if
we need long-running ingestion or heavy reranking.

## 4. Knowledge base

### 4.1 Sources (in priority order)
1. **Owner's Ganesh / Vinayaka Chavithi pooja book (PDF)** — converted into `books.ts` format first (already planned in the handoff), then ingested.
2. `books.ts` blocks (vratha kalpam, patri names, shodashopachara steps).
3. `poojas.ts` steps, items and substitutions ("no kalash → use a clean copper pot").
4. `regional.ts` tradition differences (Telugu / Tamil / Kannada / North / Bengali / Maharashtrian).
5. Priest-written FAQ (20–40 real doubts with answers) — highest value per token, write these with the purohit.
6. Later: other poojas (Satyanarayana, Lakshmi, Shiva abhishekam), festival notes.

Public-domain mantra text only; anything copyrighted needs the owner's written permission before ingestion.

### 4.2 Chunking
- **One chunk = one ritual step or one logical block**, never a fixed token window. A shodashopachara step with its mantra stays together.
- Mantras are stored **separately** (`kind = 'mantra'`, Telugu script + transliteration) and linked to their step by `step_id`, so retrieval can return "the step" and "its mantra" as a pair.
- Telugu and English are **two chunks of the same `doc_key`** (`lang` column), not mixed text. Embed both so a Telugu question can hit English-only content and vice versa.
- Target 80–300 tokens per chunk; katha (story) blocks split on paragraph.

### 4.3 Schema (Supabase migration, `schema.sql` additions)

```sql
create extension if not exists vector;

create table kb_documents (
  id uuid primary key default gen_random_uuid(),
  doc_key text unique not null,         -- 'book:ganesh-chavithi:telugu'
  pooja_id text,                        -- matches poojas.ts id, e.g. 'ganesh-pooja'
  title jsonb not null,                 -- {en, te}
  source text not null,                 -- 'Owner PDF, p.12' / 'Purohit X'
  verified boolean not null default false,
  verified_by text, verified_at timestamptz,
  version int not null default 1
);

create table kb_chunks (
  id uuid primary key default gen_random_uuid(),
  document_id uuid references kb_documents on delete cascade,
  step_id text,                         -- ties to Walkthrough/Reader step
  kind text not null,                   -- instruction|mantra|katha|note|faq|substitution
  lang text not null check (lang in ('en','te')),
  traditions text[] not null default '{}',   -- empty = all
  body text not null,
  tsv tsvector generated always as (to_tsvector('simple', body)) stored,
  embedding vector(1024),               -- dimension fixed by the chosen model (see §10)
  token_count int
);
create index on kb_chunks using hnsw (embedding vector_cosine_ops);
create index on kb_chunks using gin (tsv);
create index on kb_chunks (step_id);
```
RLS: `kb_*` read-only to authenticated users via the Edge Function only (service role); users never query it directly.

### 4.4 Ingestion pipeline (`scripts/ingest-kb.ts`)
`books.ts` / `poojas.ts` / `regional.ts` / FAQ yaml → normalise to chunks → embed (batch) → upsert by `(doc_key, step_id, kind, lang)`.
Idempotent; bumps `version` when body changes. A CI check fails if any shipped chunk has `verified = false`.

## 5. Retrieval

1. **Query rewrite**: fold in the current step title + tradition, produce EN and TE variants ("what leaf after Brihati patram" → step-aware).
2. **Hybrid search**: vector top-20 ∪ full-text top-20, filtered by `verified`, `lang IN (user, en)`, and `traditions @> {user} OR traditions = '{}'`.
3. **Boost**: chunks with the same `step_id` / `pooja_id` as the current screen get a score bonus (context-awareness without trusting the model to infer it).
4. **Rerank** to top 6–8; **drop below a score floor**. If nothing survives → fallback answer (§7), do not let the model improvise.
5. Mantra questions bypass the model: return the stored mantra chunk verbatim (+ optional TTS).

## 6. Generation

- **Model**: Claude via the Anthropic API from the Edge Function (PRD recommendation). Default to the faster tier (`claude-sonnet-5-5`) for answers, a small model for classify/rewrite; make both env-configurable. Streamed to the app.
- **System prompt rules** (non-negotiable): answer only from `<sources>`; cite chunk ids; reply in the user's language (Telugu answers in Telugu script, mantras never translated or re-spelled); short, calm, priest-like tone; if sources do not answer, say so and suggest a priest.
- **Tools** (deterministic, so the model never does arithmetic or calendar maths):
  - `calculate_checklist(poojaId, headcount, includeChildren, extendedFamily)` → wraps the same logic as `calculateChecklist`, ported to the Edge Function (shared `packages/vidhi-core` or a copy with a parity test).
  - `get_step(poojaId, stepId)` → exact step text.
  - Panchangam values arrive in the request payload; they are *context*, not retrieved.
- **Output contract**: `{ answer, citations[{chunkId}], confidence, fallback: bool }`. App renders citations as small "Source" chips (PRD P2 "content sourcing").

## 7. Guardrails

| Risk | Control |
|---|---|
| Hallucinated mantra / wrong script | Mantras only as verbatim substring of a retrieved chunk; post-check rejects otherwise. |
| Wrong quantity | Quantities only from the `calculate_checklist` tool result. |
| Theology, doctrine, "is X sinful?", medical/legal | Classifier → fixed "please consult your family priest" reply, optional tap to the Priest-on-call screen. |
| Prompt injection via user text | User text is data; sources and system prompt are separate blocks; no tool can write or send anything. |
| Unverified content shipping | `verified` filter in retrieval + CI gate. |
| Abuse / cost | Per-user rate limit, max input length, max history 6 turns, daily token budget. |
| Privacy | Send only question, tradition, step, headcount, panchangam brief. No name, email, phone, address. Logs store a hashed user id. |

## 8. App changes (when we build)

1. `src/lib/assistant.ts` — `askAssistant(payload)` → Edge Function, streams tokens; offline → friendly "needs internet" message.
2. `ChatScreen.tsx` — replace `CANNED`/`send()`; show streaming text, citation chips, 👍/👎 (writes `assistant_feedback`), keep existing suggestions.
3. Entry points: Reader "Ask a doubt" (passes `poojaId` + current block → `stepId`), Walkthrough, and the Planning chat ("I have 10 guests…" → tool call).
4. Voice (phase 2): STT on device (`react-native-voice` or Google STT) → same endpoint → existing `src/lib/tts.ts` reads the answer (note Telugu voice availability from the handoff).
5. Remove the centre-FAB decision from the handoff only when this ships (AI stays "last stage").

## 9. Evaluation (before any user sees it)

- **Golden set**: 60–100 questions (EN + TE, per tradition) with expected source chunk ids and a must-not-say list; written with the purohit.
- Metrics: retrieval recall@6, citation validity (100% required), mantra-verbatim rate (100% required), refusal precision on out-of-scope, Telugu answer quality (human review), p50/p95 latency (target p95 < 4 s to first token ≤ 1.5 s), cost per question.
- Regression run in CI on every prompt / chunk change (`scripts/eval-rag.ts`).

## 10. Decisions needed from the owner

1. **Embedding model** — must handle Telugu well (Claude has no embeddings endpoint). Shortlist: a multilingual embedding API (e.g. Voyage multilingual, Cohere multilingual, OpenAI `text-embedding-3-large`) or self-hosted multilingual-e5/bge-m3. Pick after a 30-question Telugu retrieval bake-off; the vector dimension in §4.3 follows from this.
2. **Supabase vs. separate AI service** — recommended: Edge Function now, revisit if latency or ingestion needs outgrow it.
3. **Who verifies content** (named purohit) and the sign-off process per document.
4. **PDF**: share the Ganesh pooja book so Phase 1 can start.
5. **Budget**: acceptable monthly LLM/embedding spend and per-user daily limits.
6. **Languages for launch**: Telugu + English only (matches the app today), Hindi later?

## 11. Phases

| Phase | Deliverable | Done when |
|---|---|---|
| 0 | Owner PDF → `books.ts`; purohit verifies; FAQ of 30 doubts written | `verified = true` for the Ganesh pooja corpus |
| 1 | Migration, ingestion script, hybrid retrieval, `/assistant` returns grounded answer + citations (text only) | Golden-set recall@6 ≥ 90%, citation validity 100% |
| 2 | Tools (`calculate_checklist`, `get_step`), guardrails, fallback, rate limits; ChatScreen wired | Out-of-scope refusal ≥ 95%, mantra-verbatim 100% |
| 3 | Voice in/out, planning chat, feedback loop, dashboard of 👎 answers | Pilot with 10 families, weekly review of thumbs-down |
| 4 | Add Satyanarayana / Lakshmi / Shiva poojas using the same pipeline | Each new pooja passes the golden set |

## 12. Risks

- **Telugu retrieval quality** is the biggest unknown → bake-off in §10.1 before committing.
- **Content verification is the bottleneck**, not engineering → start Phase 0 now.
- Regional variation can produce *conflicting* correct answers → tradition filter + show the user's tradition in the answer ("In the Telugu tradition…").
- Mantra script rendering on device (fonts) is separate from RAG but affects trust → test on the realme phone from the handoff.
