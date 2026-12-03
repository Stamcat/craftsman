---
name: code-comments
description: "Inline code comment discipline for Craftsman's own source — when a comment is warranted, how long it may be, and where longer rationale belongs instead. Use whenever writing or reviewing a comment in any src/ or scripts/ file."
---

# Code comments (library-internal)

Applies to Craftsman's own source (`src/`, `scripts/`). Default to writing **no** inline
comments — code should read clearly enough on its own that most lines need none.

## Exception: the main component's doc comment

The JSDoc-style comment directly above a component's main exported function/const (e.g. `Avatar`,
`Button`, `Drawer`) is exempt from the one-line cap below — it is the component's public-facing
description (read directly by a consumer in their editor), not internal implementation reasoning.
Keep it accurate to the component's actual current behavior and update it in the same change
whenever that behavior changes. This exception applies only to that one top-of-component comment —
every other comment in the file still follows the one-line rule below.

## When a comment is warranted

Only add one to explain something genuinely non-obvious the code itself can't show — a workaround
for a browser/library quirk, a constraint invisible from the surrounding code, or why a
SonarLint/ESLint suppression is justified. Never add a comment that just restates what the next
line does.

## Length limit

One line, hard cap outside the main-component doc-comment exception above. If the reasoning needs
more than that:

- Put the full explanation in the nearest `AGENTS.md` (component-level, `src/components/{Name}/AGENTS.md`)
  or the relevant `.github/skills/*/SKILL.md` (repo-wide convention) instead.
- Leave only a short pointer in the code (e.g. `// see AGENTS.md`).

## Suppression comments are still "one line"

`// eslint-disable-next-line <rule> -- <short reason>` and `// NOSONAR: <short reason>` both count
as the one allowed comment line for the statement they annotate — don't pair them with a second,
separate explanatory comment above/below. See the
[linting-and-static-analysis skill](../linting-and-static-analysis/SKILL.md) for exactly where each
of these must be placed to actually take effect.
