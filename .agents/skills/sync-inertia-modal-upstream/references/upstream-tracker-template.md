# UPSTREAM.md Template

Update repo-root `UPSTREAM.md` after verification passes. Keep the
Divergences section current: it is the list the next sync must preserve.

```markdown
# Upstream Tracker

<one paragraph: src/ renders the published @inertiaui/modal-vue with Vuetify,
and the sync-inertia-modal-upstream skill>

## Source

- Repository: https://github.com/inertiaui/modal.git
- Branch: <upstream release branch, e.g. 4.x>
- Dependency range: `<range in package.json>`
- Reviewed commit: `<full sha>`
- Reviewed commit title: `<subject line>`
- Reviewed at: `<YYYY-MM-DD>`
- Matches release: `<inertiaui/modal and @inertiaui/modal-vue version>`

## Divergences

Every intended difference from upstream's styled components, with the
upstream issue or PR when there is one. Remove an entry once it no longer
applies.

- <presentation differences, local-only features>

Not supported:

- <options the Vuetify renderer cannot express>

## Last Review

- Adopted: <options and behavior mapped, or "none">
- Skipped: <commits and reasons>

## Verification

- [ ] Commands in the skill's `references/upgrade-checklist.md`
- [ ] Manual smoke when behavior changed

## Residual Risk

- <untested areas, unreported upstream bugs, follow-up work>
```
