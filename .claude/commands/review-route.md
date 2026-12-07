---
description: Review a resource's routes against this project's conventions
argument-hint: <resource, e.g. users>
---

Review the routes for this resource: $ARGUMENTS

If no resource is named, review every file in `routes/`.

Read `.claude/skills/api-route/SKILL.md` and `CLAUDE.md`, then check the route file, its helpers in `db/store.js`, its tests and its section in `docs/api.md` against those rules.

Report each gap with its file and line, what could go wrong, and the smallest fix. If there are none, say so. Do not change any files.
