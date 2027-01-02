# Project — pending items

Work that is on hold because it waits for something outside the code. This file only says what is missing and what it blocks; the detail lives in the linked document. Remove a row when it is solved. Accounts and keys by spec: [`roadmap.md`](roadmap.md) §4.

Updated 2027-01-01.

| Pending | Who provides it | Blocks | Detail |
| --- | --- | --- | --- |
| **S05 — Speech spike, whole spec:** Azure Speech resource and region, R2 dev bucket, voice recordings from Chrome and Safari | The user | S16, and through it S17–S37, S39, S41, S42 and S44–S47; closing P-4 and milestone M0 | [S05](../../specs/S05-speech-spike.md) |
| Choose between Cloudflare R2 and the Neon bucket `uploads` declared in `neon.ts` | The user, with a proposal from the agent | S05 | [S03](../../specs/S03-database-settings-worker.md#follow-ups), D-23 |
| A person who knows the English levels scores the 20 `WRITE_TASK` reference answers | The user finds the person | Grading real learners with AI | [S04](../../specs/S04-ai-gateway-text-spike.md#follow-ups), D-74 |
| Paid AI plan, and confirmation of whether Groq trains with the texts it receives | The user | Real learners using AI | [S04](../../specs/S04-ai-gateway-text-spike.md#follow-ups), [KB 14 §2.1](../knowledge-base/14-ia.md) |
| **Product name:** settle the availability of Unblock (domain, social handles, trademark) or choose another name, and the budget for domain and registration | The user decides; the agent helps with candidates | Buying a domain, publishing, S47 | P-1, D-77, [KB 17 §6](../knowledge-base/17-marca.md) |
| **Google sign-in:** OAuth client for localhost, of type web application, with the redirect addresses `http://localhost:3002/api/auth/callback/google` and `http://localhost:5446/api/auth/callback/google`; its two values go in the env file of `apps/api` as `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`. The Google Cloud project already exists | The user | S48, which must be done before S47. Email accounts do not wait for it | [S48](../../specs/S48-google-sign-in.md), D-84 |
| **Final legal texts:** terms and privacy policy, in Spanish and English; today they are drafts without legal effect | The user or a lawyer | Real users, S47 | D-83, [KB 13](../knowledge-base/13-privacidad-y-datos.md) |
| **Support address:** the email that people write to when their account is locked or blocked; the screens already say "escríbenos" | The user | Real users, S47 | [S11](../../specs/S11-auth-screens.md) |
| Review the A1–B1 content: stages, can-dos, guides, scenarios and tips | The user | Nothing: each correction is a change in the seeds, or in the panel from S40 | [S15](../../specs/S15-curriculum-explore-map.md), `packages/db/src/seeds/curriculum/` |
| Session length of the panel: today 30 days without use, like the web `[por confirmar]` | The user | Nothing until S47 | [S38](../../specs/S38-admin-foundation.md#follow-ups) |
| Try installation and push on a real Android phone and iPhone; it needs HTTPS, which S34 sets up | The user, with the phones | Closing S34 | [S09](../../specs/S09-pwa-shell.md#follow-ups), [S34](../../specs/S34-push-permission-notification-settings.md) |
| Final art of guides, worlds and avatar, and Rive animations | The user | Nothing: the product is built with the current SVGs | D-77, [`prompts.md`](../../design/prompts.md) |

## What goes on without AI

S06, S08, S09 and S10–S15, in that order (D-76). None of them calls an AI provider. The API also starts without AI keys when `AI_FAKE=true` ([`../ai/gateway.md`](../ai/gateway.md) §6).

## How to resume S05

1. The user creates the Azure Speech resource and the bucket, and writes the keys in the env file of `apps/api`.
2. Answer the open questions of S05 (who records the voices, Azure region) and move it to `Ready`.
3. Do S05 before S16. If it is still blocked when S15 closes, decide the next spec with the user; S38, S40 and S43 (admin) do not need AI.
