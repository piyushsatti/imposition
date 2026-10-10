---
last_updated: 2026-08-09
---

# SHAPE-2 prototype: decision record

## Verdict

| Field | Value |
|---|---|
| Verdict | arm-dsl (declarative presentation-set DSL) |
| Confidence | High |

## Per-criterion result

| # | Criterion | arm-dsl | arm-cond |
|---|---|---|---|
| S1 | Diffability | Winner. Adding a hypothetical compact band: 2 files, 18 changed lines, renderer untouched (pure type widening) | Loser. 2 files, 26 changed lines, ~10 new lines of JSX for the new case, plus a new exported union type (`InboxCardCondPresentation`) forced into existence because the never-check binds to the shared contract union |
| S2 | Authorability | Winner. Builder log: 2 friction incidents, 3-4 outside-arm files read | Loser. Builder log: 3 incidents, 8 distinct outside-arm files, roughly double arm-dsl, files verified to exist |
| S3 | Test surface | Winner on the statically-checkable clause. Both suites 22/22 green in node env, no jsdom. Completeness asserted by walking the exported `INBOX_CARD_PRESENTATIONS` const; a future gate script can import and iterate it directly | Weaker. Completeness must invoke the component and inspect the element tree against hand-typed markers; the suite's own header concedes a future gate script would fall back to a string search over the component file |
| S4 | Type safety | Tie. `tsc` raises TS2741 (missing property on Record) for a dropped band and TS2322 (bogus field not assignable) for an unknown field | Tie. `tsc` raises TS2322 (not assignable to `never`) for a dropped band and TS2353 (unknown property on Band) for an unknown field |
| S5 | Indirection (tie-breaker) | Not reached. Longer path: token, bucketToken, hook, declaration lookup, generic renderer (5 hops) | Not reached. Shorter path: token, bucketToken, hook, switch, JSX (4 hops). Would have won the tie-breaker, but S1-S4 already resolve the verdict, so S5 is not consulted |

## Judge process note

The judge took nothing on faith. It independently re-ran the S1 compact-band addition in both arms itself, captured live `tsc` output for all four S4 break scenarios, re-ran both S3 suites, and restored everything afterward (verified via diff against backups plus a post-restore green `tsc`/vitest run).

## Consequence

- Production components authored in the DSL style (`src/components/inbox-card`, `src/components/stat-card`) are the SHAPE-2 outcome, not a working choice pending decision.
- arm-cond is retained as frozen experiment evidence; whether it is removed later is an owner call (SHAPE-1 precedent removed arm A, but that removal was named in the approved plan and this one is not).
- arm-dsl stays in place as frozen experiment evidence, same convention as SHAPE-1's arm B.
