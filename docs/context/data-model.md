# Data model

All tables of Unblock, grouped by module. Product rules behind each table: [`knowledge-base/`](knowledge-base/README.md). Final column types and indexes are fixed by the spec that creates each table (D-57); this is the agreed shape.

Conventions: snake_case; `id uuid` primary keys (v7); `created_at` / `updated_at timestamptz` (UTC) on every table (not repeated below); soft delete with `archived_at` for content; money never appears in the MVP. `user_id` always references `user.id`. Enums are Postgres enums generated from the Zod enum lists in `packages/contracts` (backend/data.md §2).

---

## 1. Auth (created by Better Auth)

| Table | Key columns | Notes |
| --- | --- | --- |
| `user` | id, email, email_verified, name, image, role (`user`, `super_admin`, `content_editor`, `support`, `analyst`), banned, ban_reason, ban_expires, two_factor_enabled (learners: true from the start, the code by email; team: true once the authenticator app is set up), last_sign_in_at (team only) | Better Auth core + admin and two-factor plugins |
| `session` | id, user_id, token, expires_at, ip_address, user_agent, impersonated_by, two_factor_verified | `two_factor_verified`: opened with the authenticator app or a recovery code; the panel accepts no other (D-91) |
| `account` | id, user_id, provider_id (`credential`, `google`), account_id, password (hash) | One row per sign-in method |
| `verification` | id, identifier, value, expires_at | Hashed codes, pending second factors and trusted devices |
| `two_factor` | id, user_id, secret, backup_codes, verified, failed_verification_count, locked_until | TOTP secret and recovery codes (stored as the library does) |
| `sign_in_lockouts` | email_hash (PK), failed_attempts, last_failed_at, locked_until | Ours: wrong passwords and codes per email (KB 02 §3), as a hash because it also counts emails without an account |

## 2. Profile and onboarding

| Table | Key columns |
| --- | --- |
| `user_profiles` | user_id (PK), display_name, birth_date, country, timezone, ui_language (`es`,`en`), role, seniority, stack text[], goals text[], contexts text[], struggles text[], speaking_feeling, self_level jsonb (per skill, 1–5), initial_sublevels jsonb (per skill, 1–15), target_date, target_reason, daily_minutes, reminder_time, onboarding_completed_at, placement_completed_at, explore_tutorial_completed_at, reduced_motion, vacation_until, account_status (`active`,`blocked`,`deletion_pending`), deletion_requested_at |
| `onboarding_questions` | key (PK), step (one screen), sort_order, type (`single`,`multi`,`open`,`slider`,`date`,`time`,`avatar`; S34 adds `permission`), title_es, title_en, description_es, description_en (only the first question of a step), label_es, label_en, config jsonb (optional, min, max, past or future dates), updated_by |
| `onboarding_options` | (question_key, value) PK, label_es, label_en, description_es, description_en, icon, roles text[] (null = every role), sort_order, updated_by |
| `onboarding_answers` | (user_id, question_key) PK, values text[] (empty = skipped), answered_at |
| `avatars` | user_id (PK), config jsonb (option of each piece; the catalog is in `packages/contracts`). Phase 2 adds source (`builder`,`ai_photo`) and image_key |
| `communication_profiles` | user_id (PK), formality, regionalisms text[], emoji_level, humor, english_ratio, correction_style, motivators text[], last_analyzed_at, texts_since_analysis |
| `user_memories` | id, user_id, type (`fact`,`event`,`preference`,`session_summary`), content, event_date, importance (1–5), embedding vector, source_ref, archived_at |

## 3. Curriculum (content, edited in admin)

| Table | Key columns |
| --- | --- |
| `seasons` | cefr_level (A1…C1) PK, sort_order, status (`draft`,`published`) |
| `worlds` | id, season_level, theme_key (e.g. `daily-standup`) · unique together, name (in English in both languages), description_es, description_en, illustration_key, sort_order, status |
| `world_guides` | theme_key PK (one guide for the same world in every season), name, job_role, personality, illustration_key, base_lines jsonb (per moment and language) |
| `stages` | id, world_id, sort_order, title_es, title_en, can_do_keys text[], is_final_challenge, status · S16 adds the allowed templates |
| `can_do_statements` | key PK (`daily-standup.S.5`), theme_key, skill, sublevel (1–15), text_es, text_en |
| `role_scenarios` | key PK (`tickets-bugs.qa`), theme_key, role, technical_level (0–3), description |
| `tips` | key PK (`daily-standup.1`), theme_key, roles text[], seniority_min, seniority_max, text_es, text_en, status |
| `error_categories` | key PK (e.g. `prepositions`), group (`grammar`,`vocabulary`,`writing`,`pronunciation`,`comprehension`,`discourse`), name_es, name_en · S30 adds the concept |

## 4. Exercises and assessment

| Table | Key columns |
| --- | --- |
| `exercise_templates` | id, type (`LISTEN_CHOICE`, …), skills jsonb (skill → weight), primary_skill, timing jsonb, rubric jsonb, prompt_key, phase (`mvp`,`f2`), status |
| `exercises` | id, template_id, sublevel, theme_key, role, can_do_key, content jsonb (validated), answer_key jsonb, audio_keys text[], prompt_version_id, ai_call_id, shareable bool, times_served, rating_up, rating_down, retired_at |
| `attempts` | id, user_id, exercise_id, context (`stage`,`review`,`placement`,`level_exam`,`practice`), context_ref_id, answer_text, answer_audio_key, transcript, scores jsonb (skill → 0–100), score_total, criteria jsonb, feedback jsonb, corrected_version, sublevel_at_attempt jsonb, duration_ms, started_at, submitted_at, graded_at, grading_status (`pending`,`graded`,`failed`), is_retry, counts_for_mastery bool |
| `attempt_errors` | id, attempt_id, user_id, category_id, original, correction, explanation |
| `integrity_events` | id, user_id, attempt_id, assessment_id, type (`tab_hidden`,`blur`,`paste_blocked`,`typing_anomaly`), duration_ms, severity |
| `exercise_ratings` | user_id, exercise_id, value (+1/−1), reason · unique (user_id, exercise_id) |
| `assessments` | id, user_id, type (`placement`,`level_exam`), skill (null for placement), status (`in_progress`,`completed`,`invalidated`,`abandoned`), sections jsonb (state per section and staircase), result jsonb, started_at, completed_at |
| `assessment_items` | id, assessment_id, section, attempt_id, sublevel, item_order |

## 5. Progress and plan

| Table | Key columns |
| --- | --- |
| `skill_levels` | user_id, skill, sublevel, mastery, attempts_in_sublevel, calibration_attempts, calibration_moves, level_entered_at, xp_since_level_entered · PK (user_id, skill) |
| `skill_level_history` | id, user_id, skill, from_sublevel, to_sublevel, reason (`placement`,`calibration`,`promotion`,`level_exam`,`retake`), ref_id |
| `can_do_mastery` | user_id, can_do_key, mastery, attempts · PK |
| `user_world_progress` | user_id, world_id, status (`locked`,`available`,`in_progress`,`completed`), current_stage_order, final_challenge_score, completed_at · PK |
| `user_stage_progress` | user_id, stage_id, status, best_score, stars, attempts_count, in_progress_state jsonb (resume), completed_at · PK |
| `daily_plans` | id, user_id, plan_date (user local), items jsonb (stages and review), goal_xp, earned_xp, completed bool, generated_at |
| `error_bank` | user_id, category_id, total_count, count_14d, last_example jsonb, last_seen_at, correct_streak, status (`active`,`improving`,`mastered`) · PK |
| `srs_items` | id, user_id, source_type (`phrase`,`error`,`saved`,`glossary`), source_ref_id, front jsonb, back jsonb, fsrs state (due, stability, difficulty, elapsed_days, scheduled_days, reps, lapses, state, last_review), suspended |

## 6. Study

| Table | Key columns |
| --- | --- |
| `concepts` | id, slug, cefr_level, skills text[], theme_keys text[], error_category_keys text[], title_es/en, body_es/en (markdown subset), examples jsonb, typical_mistakes jsonb, quiz jsonb, status (`draft`,`published`,`archived`), drafted_by_ai_call_id, approved_by, approved_at |
| `stage_notes` | id, user_id, stage_id, attempt_ids uuid[], key_phrases jsonb, concept_ids uuid[], errors jsonb, best_answer jsonb, tip_id, created_at |
| `glossary_terms` | id, term, category, cefr_level, roles text[], meaning_es/en, example, audio_key, example_audio_key, status |
| `saved_items` | id, user_id, type (`word`,`phrase`,`exercise`,`attempt`,`concept`), ref_id, text, note, created_at · unique (user_id, type, ref_id, text) |
| `concept_views` | user_id, concept_id, last_viewed_at, quiz_best_score · PK |

## 7. Gamification

| Table | Key columns |
| --- | --- |
| `xp_ledger` | id, user_id, amount, reason, ref_id, user_local_date |
| `gem_wallets` | user_id (PK), balance (cache of transactions) |
| `gem_transactions` | id, user_id, amount (±), reason, ref_id, admin_id (manual adjustments) |
| `streaks` | user_id (PK), current, longest, last_active_local_date, freezes_available, last_repair_at, vacation_days_used_year |
| `streak_events` | id, user_id, type (`extended`,`frozen`,`lost`,`repaired`,`paused`), local_date, value |
| `quests` | id, key, rule jsonb (metric, target), reward_xp, reward_gems, min_sublevel, status |
| `user_quests` | id, user_id, quest_id, local_date, progress, completed_at, claimed_at |
| `achievements` | id, key, name_es/en, description_es/en, icon_key, rule jsonb, reward_gems |
| `user_achievements` | user_id, achievement_id, earned_at · PK |
| `store_items` | id, key, type (`avatar_part`,`streak_freeze`,`streak_repair`,`profile_bg`), price_gems, rarity, asset_key, status |
| `user_inventory` | user_id, store_item_id, acquired_at, equipped · PK |

## 8. Notifications and analytics

| Table | Key columns |
| --- | --- |
| `notification_preferences` | user_id, type, push_enabled, email_enabled · PK |
| `push_subscriptions` | id, user_id, endpoint, keys jsonb, user_agent, last_success_at, failed_count |
| `notification_templates` | id, type, language, variant, title, body, status |
| `notifications` | id, user_id, type, channel, template_id, variant, title, body, scheduled_for, sent_at, opened_at, converted_session_id, status |
| `app_sessions` | id, user_id, started_at, ended_at, active_seconds, device (`desktop`,`mobile`), is_pwa, entry (`direct`,`notification`,`email`) |
| `analytics_events` | id, user_id, name, properties jsonb, occurred_at (critical events only; the rest go to PostHog) |

## 9. Entitlements (ready for billing, D-20)

| Table | Key columns |
| --- | --- |
| `features` | key (PK, enum `feature_key`), type (`boolean`,`quota`), description |
| `plans` | key (PK: `free`, …), name |
| `plan_features` | plan_key, feature_key, enabled, limit_value (null = unlimited), period (`day`,`month`,`lifetime`; null = not counted), updated_by · PK (plan_key, feature_key) |
| `subscriptions` (billing) | id, user_id, plan_key, status, provider, provider_ref, current_period_end, trial_ends_at |
| `credit_ledger` (billing) | id, user_id, amount (±), reason, ref_id |
| `usage_counters` | user_id, feature_key, period_start (date in the learner's timezone), used · PK (user_id, feature_key, period_start) |
| `products` / `purchases` (billing) | id, key, price, currency / id, user_id, product_id, provider_ref, status |

In the MVP every user resolves to plan `free`. The tables marked "billing" are created with the billing spec (D-86).

## 10. AI

| Table | Key columns |
| --- | --- |
| `ai_routes` | capability (PK), provider, model, params jsonb, fallback_provider, fallback_model, fallback_params jsonb, is_enabled, updated_by |
| `prompts` | id, key, version, text, output_schema_key, suggested_model, is_active, notes, created_by · unique (key, version) · one active version per key |
| `ai_calls` | id, capability, provider, model, prompt_id, user_id (null = system), attempt, is_fallback, input_tokens, output_tokens, audio_seconds (S05), cost_usd_estimate, latency_ms, status (`ok`,`invalid_output`,`error`), error_code · one row per provider call |
| `ai_evaluations` | id, capability, provider, model, prompt_id, cases_count, mean_abs_error, details jsonb, run_by, run_at |
| `golden_cases` | id, capability, template_id, input jsonb, human_scores jsonb, source (`team`,`opt_in_user`) |
| `tts_cache` | hash (PK), text, voice, provider, audio_key |

## 11. Admin, privacy and settings

| Table | Key columns |
| --- | --- |
| `app_settings` | key (PK), value jsonb, group, description, updated_by (uuid, null until an admin edits it) |
| `audit_log` | id, actor_id (null = a script), action (`admin.created`), entity, entity_id, before jsonb, after jsonb, reason, request_id (finds the request in the logs), created_at. Rows are only added |
| `consents` | id, user_id, type (`terms`, `privacy`, `adult_declaration`; more with their specs), version (null for the age declaration, which has no document), granted bool, ip, user_agent, granted_at |
| `legal_documents` | id, kind (`terms`,`privacy`), version, body_es, body_en, published_at · unique (kind, version) · the current one is the last published |
| `data_requests` | id, user_id, type (`export`,`delete`), status, requested_at, completed_at, file_key |

## 12. Future (mapped, not created in the MVP)

`friendships`, `leagues`, `league_members`, `shared_achievements`, `chests`, `monthly_challenges`, `guardian_consents`.
