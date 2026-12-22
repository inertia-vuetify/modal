---
name: sync-inertia-modal-upstream
description: Use when checking upstream inertiaui/modal (the Laravel package or @inertiaui/modal-vue) for new releases, raising the @inertiaui/modal-vue dependency, mapping new upstream options, slot props, or dialog behavior into the Vuetify renderer, or updating UPSTREAM.md.
---

# Sync Inertia Modal Upstream

## Overview

The runtime is the headless entry of the published `@inertiaui/modal-vue`;
`src/` only renders it
with Vuetify. Engine and protocol fixes reach users through the dependency
range without a sync. A sync reviews upstream since the commit recorded in
`UPSTREAM.md` for what the renderer must follow: new or changed options, slot
props, exports, the `HeadlessModal` lifecycle, and behavior of upstream's
styled dialog that users expect from ours.

## Required Reading

1. `AGENTS.md` - guardrails (Vuetify contracts, public API).
2. `UPSTREAM.md` - reviewed commit, divergences, unsupported options.
3. `references/adapter-mirror-map.md` - upstream file -> local file.
4. `references/upgrade-checklist.md` - gap checks, verification, metadata.
5. `references/upstream-tracker-template.md` - `UPSTREAM.md` format.

## Workflow

### 1. Resolve the range

```sh
git status --short --branch
git ls-remote --symref https://github.com/inertiaui/modal.git HEAD
gh release list -R inertiaui/modal --limit 5
npm view @inertiaui/modal-vue version
```

The range starts at `UPSTREAM.md`'s reviewed commit and ends at the user's
target, or the newest release tag on branch `4.x`. Clone outside the repo:

```sh
TMP="$(mktemp -d)"
git clone https://github.com/inertiaui/modal.git "$TMP/modal"
git -C "$TMP/modal" log --oneline <reviewed>..<target>
git -C "$TMP/modal" diff --stat <reviewed>..<target> -- common vue php docs
```

### 2. Triage every commit

Classify each commit in the range with the mirror map:

- **Engine** - `common/` except the DOM helpers, `php/`, and the headless
  parts of `vue/src`. Nothing to port. Check only whether it changes a type,
  default, or lifecycle the renderer relies on.
- **Contract** - `common/types.ts`, `common/config.ts`, `vue/src/props.ts`,
  `vue/src/context.ts`, `vue/src/HeadlessModal.ts`, `vue/src/ModalRoot.ts`,
  `vue/src/ModalLink.ts`, `vue/src/headless.ts`, `vue/src/inertiauiModal.ts`. New options, slot
  props, config keys, and exports: map them.
- **Presentation** - `vue/src/ModalDialog.vue`, `AlertDialog.ts`,
  `ModalLoading.ts`, `ModalParts.ts`, `CloseButton.vue`, and the DOM helpers
  in `common/`. Port the behavior into the Vuetify components; skip classes
  and markup.
- **Docs** - `docs/v4`: adapt to `docs/` when the behavior exists here. Turn
  its site-root links (`/page#anchor`) into `page.md#anchor`, because our docs
  are read on GitHub.
- **Other** - React, CI, playground: skip.

Report new user-facing features to the user with a decision each (map now,
defer, document as unsupported) before implementing them. A major upstream
version is a planning task, not a sync. The step is done when every commit has
a class and a decision.

### 3. Apply

- Raise `@inertiaui/modal-vue` in root `package.json` only when `src/` needs
  the new version; otherwise the caret range already covers it. Raise the
  demo's `inertiaui/modal` and npm packages to the target either way.
- Map each contract change with the follow-up list in the mirror map.
- A browser test covers each mapped behavior and fails without it.
- When upstream closes a gap listed in `UPSTREAM.md` (replaceable alert
  dialog, headless entry, a fixed bug), delete the local code or note that
  covered it.

### 4. Verify

Run the commands and smoke list in `references/upgrade-checklist.md`. The
browser tests are the check that a new engine version still drives the
renderer. The step is done when every command passes or the failure is
reported.

### 5. Record

- Update `UPSTREAM.md` from `references/upstream-tracker-template.md`.
- Update `README.md` and `docs/` for consumer-visible changes, and `AGENTS.md`
  for durable rules.
- Upstream bugs found on the way: ask the user before reporting them to
  `inertiaui/modal`.

Report the reviewed range, each commit's decision, files changed, verification
results, and residual risk.

## Stop Conditions

- The renderer would need an export upstream does not publish: stop and
  report it; do not copy upstream source into `src/`.
- Unrelated dirty files overlap required edits: preserve them and make the
  smallest compatible change.
- Two copies of `@inertiaui/modal-vue`, Vue, Vuetify, or Inertia after
  install: fix the metadata or demo dedupe before claiming the sync complete.
