# SHAPE-2 prototype: binding exit criteria

- Written before either arm existed (the experiment brief), authored against the open fork `imposition.wiki/03-Shape.md` "Still open at the requirement level" records: "Ladder representation: a data DSL or a plain conditional in component code."
- Both arms implement the same demo component, `InboxCard`, against the identical shared content contract SHAPE-1 established (`src/prototypes/shape1/shared/InboxCard.contract.ts`), so every criterion is measured on the same fields, roles, and three-band ladder (full >= 30em, stacked 18em-30em, minimal < 18em).
- Four criteria are binding (S1-S4). S5 (indirection) is a tie-breaker only: it is consulted solely if S1-S4 end in a tie, never on its own.

## Verdict table

| # | Criterion | Binding | Arm it targets |
|---|---|---|---|
| S1 | Diffability | yes | both |
| S2 | Authorability | yes | both |
| S3 | Test surface | yes | both |
| S4 | Type safety | yes | both |
| S5 | Indirection | tie-breaker only | both |

## S1: diffability

**Pass condition**: add a hypothetical new band (a "compact" band, between `stacked` and `minimal`) to each arm and measure the diff: files touched, changed lines, and whether the change is local and declarative or forces new code shapes (new switch cases, new exported types) outside the arm's own data.

**How to read the result**: smaller, more local, more declarative diff wins. A diff that stays inside the arm's own presentation data is a stronger result than one that forces a new case in a renderer or a new exported type in the shared contract surface.

## S2: authorability

**Pass condition**: have a builder unfamiliar with the arm add a new band, without prior guidance beyond the arm's own files, and log every friction incident and every file read outside the arm's own directory ("outside-arm file").

**How to read the result**: fewer friction incidents and fewer outside-arm files read wins. This measures how much of the surrounding codebase a builder has to hold in their head to add one band, not raw line count.

## S3: test surface

**Pass condition**: the arm's presentation-set completeness must be assertable in a unit test that needs neither jsdom nor a mounted renderer (vitest `environment: node`, matching SHAPE-1's C2 method), and that same completeness check must be statically checkable by a future gate script without invoking `tsc`.

**How to read the result**: an arm that can assert completeness by walking a single exported data structure (no component invocation, no element-tree inspection, no string search) wins outright. An arm whose gate script would have to fall back to invoking the component and inspecting the returned tree, or to a string search over the component's source file, is a weaker result even if its own unit tests are green.

## S4: type safety

**Pass condition**: for each arm, remove a band's entry from its presentation data (or band table) and confirm `tsc` raises a compile error; separately, add a bogus/unknown field to a presentation declaration and confirm `tsc` raises a compile error. Both breaks must be caught at compile time, not silently accepted or only caught at runtime.

**How to read the result**: pass/fail per arm per break scenario (missing band, unknown field), four checks total. Any arm that produces a real compile error for both scenarios passes this criterion; if both arms pass both scenarios, the criterion is a tie and does not move the verdict.

## S5: indirection (tie-breaker only)

**Pass condition**: not consulted unless S1-S4 end in a tie. Count the hops between the size-measurement token and the rendered JSX for each arm (token, bucketToken, hook, and whatever sits between the hook and the final markup).

**How to read the result**: fewer hops wins, but only as a tie-breaker; a shorter path does not outweigh a real margin on S1-S4.
