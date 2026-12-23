# Changelog

All notable changes to this project are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses
[Semantic Versioning](https://semver.org/).

## [Unreleased]

## [0.4.7] - 2026-12-24

### Compatibility

- Revalidated against DeepSeek Harness `e018ed8b99eca2bef24dcd5299146e4e9ab002c4` (`0.4.0-alpha.1`, release commit `207635ecfc`), 593 commits ahead of the previous baseline `9e7a0955611d0ce6ad198b8b750cbb90ee1d120b` (`0.3.0-rc.4`).
- Breaking upstream contract: `agent/request-error` was replaced by the `agent/request-finish` waterfall (`packages/core/agent/src/runtime-types.ts`). The payload is now `RequestFinishPayload` `{ agent, turn, step, attemptId, config, reason, usage?, startTime, endTime, retryPolicy, signal }`, where `reason` is a `FinishReason` (`error`/`aborted` carry `failure`) and `config.provider` replaces the top-level `provider`. The action is `RequestFinishAction = { kind: 'retry'; beforeResend?: () => Promise<void> } | undefined`. The retry veto now listens on `agent/request-finish` (still `prepend: true`), passes through finishes whose kind is not `error`/`aborted`, reads `reason.failure` and `config.provider`, and still returns `undefined` without calling `next()` to veto. `dsh-llm-retry` migrated to the same event and still decides to retry a RATE_LIMIT failure without consulting downstream listeners, so prepending remains required. `packages/core/agent-loop/src/agent.ts` dispatches the waterfall after every finished attempt; `ReactLoopAgent.session` and `agents.get(sessionId)` are unchanged.
- Unchanged: `llm/stream` signature and dispatch (`packages/llm/llm/src/index.ts`), `GenerateOptions` (`provider`, `model`, `messages`, `tools`, `toolHistory`, `sessionId`, ...), `packages/llm/llm/src/content.ts` (`projectToolUpdates`/`toolDeclarations`), `settings.configure(presentation, owner)` (`packages/settings/settings/src/index.ts:266`), `loader/volatile-update`, `PatchOptions` (`vendor/include/src/patch.ts`), `plugin-compatibility.ts` and `plugin-manager/src/patch.ts`. `StreamChunk` `finish` gained optional `requestId`/`traceId`, `FinishReasonMap['max-tokens']` gained optional `maxTokens`, and `LlmFailure` gained optional `traceId`; all are additive and pass through the filter/restore path unchanged.
- Vendored `cordis` moved to `4.2.2-alpha.3`, `loader` to `1.2.2-alpha.3`, `schemastery` to `3.20.2-alpha.3` (still inside the declared `>=3.18.4 <4` peer range). Cordis removed the boolean shorthand for `on(..., prepend)` (the plugin already passes `{ prepend: true }`) and normalizes dotted service names to colon form (the plugin only uses dot-free service names: `llm`, `agents`, `settings`, `configForms`, `locale`, `layout`, `commandUi`, `slots`). `prepend`/`waterfall` semantics the plugin relies on are preserved.
- Client side: `packages/extensions/cordis-client-runner/src/client/slot-catalog.ts` still exposes `main`, `sidebar.panellist`, `settings.section`, `settings.section.icon`, `plugins.row.config` and `plugins.bundle.config` with the same signatures; only unrelated slots/factories were added. `configForms.get/mutate` and `commandUi.register` are unchanged; `ConfigForms` (`packages/client/ui-settings/src/client/config-form.ts`) only changed comments, and `SettingsDescribeFace.ensure` gained optional `{ refresh?: boolean }`. Every injected client package (`@deepseek-ai/dsh-client-locale`, `ui-commands`, `ui-plugin-manager`, `ui-primitives`, `ui-settings`) still exists at `0.4.0-alpha.1`.
- The default rule was re-checked: the identity line is still `You are an AI agent powered by DeepSeek Harness.` (`packages/core/system-prompt/src/index.ts`), matched by `^\s*You are an AI agent,? powered by .+\.\s*$`. `plugin_manager`, the `skill` tool, and the `dsh-badge`, `dsh-doc`, `official-plugins`, `diagnose-windows-sandbox-acl` skills are still defined upstream; no default-rule change was required.
- Tests: `test/apply.test.js` updated to the `agent/request-finish` payload shape and gained coverage that a completed (`stop`) attempt is never vetoed.

## [0.4.6] - 2026-12-18

### Compatibility

- Revalidated against DeepSeek Harness `9e7a0955611d0ce6ad198b8b750cbb90ee1d120b` (`0.3.0-rc.4`, release commit `8039a8d2a7`), 73 commits (58 non-merge) ahead of the previous baseline `d87fa15ef2c744cab21b4684eb7bd3d882c36a39` (`0.3.0-rc.3`). No host or client plugin code change was required.
- The sources of `packages/llm/llm`, `llm-retry`, `core/agent-loop`, `packages/core/agent/src/index.ts`, `core/agent/src/runtime-types.ts`, `settings/settings`, `packages/boot/app-boot/src/plugin-compatibility.ts`, `packages/client/ui-slots`, `packages/client/locale`, `packages/extensions/ui-settings` and `vendor/cordis`, `vendor/loader`, `vendor/schemastery`, `vendor/include` have no diff between the baselines. `llm/stream`, `GenerateOptions` (`messages`, `tools`, `toolHistory`, `sessionId`), the `StreamChunk` variants (`tool-call-delta`, `block-end`, `finish`), `projectToolUpdates`/`toolDeclarations`, the `agent/request-error` payload, the `llm-retry` decision order, `prepend`/`waterfall`, `loader/volatile-update`, `settings.configure(presentation, owner)` and the `PatchOptions` format behave as before. Vendored `cordis` `4.2.1`, `loader` `1.2.1` and `schemastery` `3.20.1` keep their versions, so `schemastery` stays inside the declared `>=3.18.4 <4` peer range. `packages/core/session-store/src/tool-history.ts` only shortened its module comment; `boot/plugin-manager` only replaced two lookups with `Object.hasOwn`/`some`.
- The `workflow` and `ralph` tools were removed upstream (`cfe24186a1`; `TOOL_WORKFLOW`/`TOOL_RALPH` were dropped from `SECTION_ORDERS`, and the old `tool-workflow/*` session events are kept as retired declarations in `packages/core/session/src/retired-events.ts`). Neither tool is in the default `nameMap`. `tool-exec-host` was renamed to `exec-host-policy` (`ctx.toolExecHosts.allowHostSwitch` became `ctx.execHostPolicy.canSwitchHosts(session)`); the plugin uses neither. `skill` (`packages/skill/tool-skill/src/index.ts:136`) keeps its name and `{ name }` arguments and only gained `hostIsOnlyMachine` lookup handling. The session header still carries `origin: 'subagent'` and `delegationDepth`, which `lib/session.js` reads.
- Client side: `slot-catalog.ts` removed `connectors.actions` and added `conversation.input.model.teamIcon` and `plugins.section.detail`. `main`, `sidebar.panellist`, `settings.section`, `settings.section.icon`, `plugins.row.config` and `plugins.bundle.config` differ only in their `source` line numbers; `PluginConfigViewProps` (`view: 'summary' | 'page'`, optional `form`) is unchanged and `PluginManagerPage.tsx` still renders both config slots. The `dsh.client` manifest parser moved from `packages/client/modules/src/client/manifest.ts` to `packages/client/modules/src/protocol.ts` with an identical body, so the `platform`/`inject` declaration in `package.json` still parses. `commandUi.register(contribution)`, `configForms`, `locale` and `layout.selectPanel` are unchanged, and every injected client package keeps its name (now `0.3.0-rc.4`). `SettingsForm` only gained an optional `flushStart` prop.
- The default rule was re-checked: the identity line is still `You are an AI agent powered by DeepSeek Harness.` (`packages/core/system-prompt/src/index.ts:522`), which the shipped regex `^\s*You are an AI agent,? powered by .+\.\s*$` matches. `packages/context/harness-dev-context/src/index.ts` only switched to `execHostPolicy`, and its runtime-context paragraphs keep the `stripLines` anchors. No new prompt section adds brand tokens. `plugin_manager` (`packages/boot/plugin-manager/src/tools.ts:88`), the `session_event_*` tools (`packages/experimental/tool-session-query`) and the skills `dsh-badge`, `official-plugins`, `dsh-doc` and `diagnose-windows-sandbox-acl` are still defined; the `ops_*` and `acp_*` tool ids are still not defined in the upstream repository.

## [0.4.5] - 2026-12-17

### Compatibility

- Revalidated against DeepSeek Harness `d87fa15ef2c744cab21b4684eb7bd3d882c36a39` (`0.3.0-rc.3`, release commit `a42b6d8fce`), 247 commits (195 non-merge) ahead of the previous baseline `5cbf6b8d614020bb10f4c1343b0f26c61a40767f` (`0.3.0-rc.2`). No host or client plugin code change was required.
- The sources of `packages/llm/llm` (`content.ts`, `types.ts`, `index.ts`, `retry-policy.ts`, `assembler.ts`, `assistant-stream.ts`, `message.ts`), `llm-retry`, `core/agent-loop`, `core/agent/src/runtime-types.ts`, `settings/settings`, `boot/plugin-manager`, `skill/tool-skill`, `vendor/cordis`, `vendor/loader`, `vendor/schemastery`, `packages/boot/app-boot/src/plugin-compatibility.ts`, `packages/client/ui-slots` and `packages/extensions/ui-settings/src/client/config-form.ts` have no diff between the baselines. `llm/stream`, `GenerateOptions` (`messages`, `tools`, `toolHistory`, `sessionId`), the `StreamChunk` variants (`tool-call-delta`, `block-end`, `finish`), `projectToolUpdates`/`toolDeclarations`, the `agent/request-error` payload, the `llm-retry` decision order, `prepend`/`waterfall`, `loader/volatile-update`, `settings.configure(presentation, owner)` and the `PatchOptions` format behave as before. `vendor/include` source is unchanged; vendored `cordis` `4.2.1`, `loader` `1.2.1` and `schemastery` `3.20.1` only bumped package versions, so `schemastery` stays inside the declared `>=3.18.4 <4` peer range.
- Client side: `slot-catalog.ts` keeps `main`, `sidebar.panellist`, `settings.section`, `settings.section.icon`, `plugins.row.config` and `plugins.bundle.config` with the same signatures; it only updated `label` thunk docs and added `conversation.hero.workspace.mark` and `sidebar.workspaces.header.action`. `api-catalog.ts` only added optional `instant` parameters to `layout.openRightbar`/`closeRightbar`, dropped the `origin: 'side'` fork option and removed internal `Session`/`ProjectionValueStore` types; the `locale`, `configForms`, `commandUi` and `layout.selectPanel` services used by `client.js` are unchanged, and every injected client package keeps its name (now `0.3.0-rc.3`). `ui-plugin-manager`, `ui-settings` and `ui-commands` sources have no diff.
- `packages/core/system-prompt/src/index.ts` added `BEHAVIOR_PROGRESS_UPDATES: 100` to `SECTION_ORDERS` and moved the identity line to line 524; its text is still `You are an AI agent, powered by DeepSeek Harness.`, which the shipped regex `^\s*You are an AI agent,? powered by .+\.\s*$` matches. The new `packages/context/progress-updates` plugin adds the section `behavior:progress-updates` ("Send the user a 1–2 sentence update before starting and at natural checkpoints …"); it carries no identity or brand tokens, so the default rule needs no change. `packages/context/working-directory-context` only gained an optional `required` config and `packages/core/tool-registry-native` an optional `allow` config.
- `plugin_manager` (`packages/boot/plugin-manager/src/tools.ts:88`) and `skill` (`packages/skill/tool-skill/src/index.ts:123`) still exist upstream, as do the bundled skills `dsh-badge` (`packages/experimental/skill-badge/src/index.ts:26`), `official-plugins` (`packages/extensions/plugin-recommendations/src/skill.ts:85`), `dsh-doc` (`packages/preset/agent-preset/skills/dsh-doc/SKILL.md`) and `diagnose-windows-sandbox-acl` (`packages/sandbox/sandbox-windows-acl/assets/diagnose-windows-sandbox-acl/SKILL.md`). The `ops_*` and `acp_*` tool ids are still not defined in the upstream repository.

## [0.4.4] - 2026-12-15

### Compatibility

- Revalidated against DeepSeek Harness `5cbf6b8d614020bb10f4c1343b0f26c61a40767f` (`0.3.0-rc.2`, release commit `694d792285`), 108 commits (70 non-merge) ahead of the previous baseline `bb6cdc38265d7e445b9ae6e18ff025cc918a9b87` (`0.3.0-rc.1`). No host or client plugin code change was required.
- The sources of `packages/llm/llm`, `llm-retry`, `core/session`, `core/system-prompt`, `settings/settings`, `boot/plugin-manager`, `skill/tool-skill`, `vendor/cordis`, `vendor/loader` and `vendor/schemastery`, plus `packages/core/agent/src/runtime-types.ts` and `packages/boot/app-boot/src/plugin-compatibility.ts`, have no diff between the baselines. `llm/stream`, `GenerateOptions` (`messages`, `tools`, `toolHistory`), the `StreamChunk` variants (`tool-call-delta`, `block-end`, `finish`), `projectToolUpdates`/`toolDeclarations`, the `agent/request-error` payload, the `llm-retry` decision order, `prepend`/`waterfall`, `loader/volatile-update`, `settings.configure(presentation, owner)` and the `PatchOptions` format behave as before. `core/tools/src/contracts.ts` only changed a doc link.
- `AgentRegistry.register(agent)` was removed from `@deepseek-ai/dsh-agent` and moved to the test kit (`9cdde3d782`, `f64ef0b8bf`). The plugin never calls it; it only reads `ctx.agents.get(sessionId)?.session?.header`, and `get(id: SessionId): Agent | undefined` (`packages/core/agent/src/index.ts:621`) is unchanged. `agent-loop` now accepts and ignores a legacy `agents` config with a warning (`fa95a067ea`); the plugin never set it.
- Computer Use moved from `packages/experimental` to `packages/computer-use`, and the retired `@deepseek-ai/dsh-cua-bundle` is migrated at profile load (`packages/boot/app-boot/src/migrate-cua.ts`). The migration only runs when that bundle is selected and only adds or edits the `cua-runtime`/`ui-cua` rows, so the `dsh-prompt-filter` row is left as written. `llm-pi-ai` moved to `@earendil-works/pi-ai` `1.10.0` and defaults missing image limits to 2000 px; that happens inside the adapter, after the plugin's `llm/stream` hook, and the plugin does not rewrite image blocks.
- Client side: `slot-catalog.ts` added the `conversation.hero.headline` (hoc) and `plugins.item.control` (keyed) slots and changed only Computer Use occupants; no slot was removed. `main`, `sidebar.panellist`, `settings.section`, `settings.section.icon`, `plugins.row.config` and `plugins.bundle.config` are untouched. `ui-plugin-manager` added `pluginNavigation.openItem(id)` and row icons for built-in item cards, which do not affect bundle rows; `ui-settings` only changed a comment. Every injected client package keeps its name (now `0.3.0-rc.2`).
- `pnpm-lock.yaml` changed `pi-ai`, added `yaml` for `app-boot`, and moved the Computer Use links; none of these is a plugin dependency. `schemastery` stays `3.20.0`, inside the `>=3.18.4 <4` peer range.
- The default rule was re-checked: the identity line is still `You are an AI agent powered by DeepSeek Harness.` (`packages/core/system-prompt/src/index.ts:523`), and every other `stripLines` anchor appears in the same upstream files as before. `plugin_manager` and the `session_event_*` tools are still defined, as are the skills `dsh-doc`, `diagnose-windows-sandbox-acl`, `dsh-badge` (`packages/experimental/skill-badge/src/index.ts`) and `official-plugins` (`packages/extensions/plugin-recommendations/src/skill.ts`). The `ops_*` and `acp_*` tool ids are not defined in the upstream repository at either baseline, so this range cannot change them.

## [0.4.3] - 2026-12-13

### Fixed

- The shipped default rule in `cordis.patch.yml` now strips the upstream harness identity line. Its first `stripLines` entry was the literal `You are an AI agent, powered by DeepSeek Harness.`, with a comma that came in with 6c43814. DSH emits `You are an AI agent powered by DeepSeek Harness.` without one (section `harness:identity`, `packages/core/system-prompt/src/index.ts:523`), so the entry never matched. `replace` then rewrote the line to `You are an AI agent powered by the agent.`, and that text still reached gemini/claude requests. The entry now uses the regex that `FALLBACK_RULES` and both examples already use, `^\s*You are an AI agent,? powered by .+\.\s*$`, which matches both spellings. A profile whose `cordis.patch.yml` row for `dsh-prompt-filter` carries its own copy of the rules keeps the old literal until that copy is edited. This also corrects the 0.4.2 note that every stripped identity line still appeared upstream: the comma spelling never did.
- `test/fixture.js` now uses the real upstream sentence. The new `test/shipped-rules.test.js` runs the `stripLines` of the shipped `cordis.patch.yml` through the rule compiler and checks them against `FALLBACK_RULES`, so a drifting anchor fails a test (both cases fail against the previous patch).

### Compatibility

- Revalidated against DeepSeek Harness `bb6cdc38265d7e445b9ae6e18ff025cc918a9b87` (`0.3.0-rc.1`, release commit `b0b57bb6ac`), 21 commits (15 non-merge) ahead of the previous baseline `741a7ae1a55f760398cf93ae3fd9dbd97cb07e90` (`0.3.0-alpha.1`). No host or client plugin code change was required.
- The sources of `packages/llm/llm`, `llm-retry`, `core/agent`, `core/agent-loop`, `core/session`, `core/tools`, `settings/settings`, `boot/plugin-manager`, `vendor/cordis` and `vendor/loader` have no diff between the baselines. That covers `llm/stream`, `GenerateOptions` (`messages`, `tools`, `toolHistory`), the `StreamChunk` variants (`tool-call-delta`, `block-end`, `finish`), `projectToolUpdates`/`toolDeclarations`, the `agent/request-error` payload, the `llm-retry` decision order, `prepend`/`waterfall`, `loader/volatile-update`, `settings.configure(presentation, owner)` and the `PatchOptions` format. All of them behave as before.
- The vendored `cordis` `4.2.0`, `loader` `1.2.0` and `schemastery` `3.20.0` left prerelease with package-version changes only. `schemastery` `3.20.0` satisfies the `>=3.18.4 <4` peer range without prerelease matching. The plugin declares neither `engines.dsh` nor a `@deepseek-ai/dsh*` peer, so the unchanged compatibility gate (`packages/boot/app-boot/src/plugin-compatibility.ts`) accepts it on `0.3.0-rc.1`.
- The breaking upstream change `3b13fbfb3b` removed `@deepseek-ai/dsh-client-ui-rewind`, `ctx.rewind` and the `rewind` Remote (`packages/extensions/cordis-host-runner/src/api-catalog.ts`). The plugin uses none of them. `SessionOrigin` still lists `'rewind'` (`packages/core/session/src/types.ts:154`), so existing rewind sessions stay readable and `isSubagentHeader` still filters them as main sessions.
- Client side: `slot-catalog.ts` dropped the rewind occupants and added the keyed slot `conversation.session.panel.activity.item.actions`. `main`, `sidebar.panellist`, `settings.section`, `settings.section.icon`, `plugins.row.config` and `plugins.bundle.config` are untouched. The `ui-settings` and `ui-plugin-manager` sources have no diff, and every injected client package keeps its name (now `0.3.0-rc.1`). `HoverCard` only changed its dwell behaviour, and the plugin does not use it.
- `pnpm-lock.yaml` only lost the `client-ui-rewind` importer; no third-party dependency changed. The other commits in the range (computer-use animations and preferences, app-cast preview dismissal, session-panel activity actions, desktop helper cleanup) touch nothing the plugin hooks.

## [0.4.2] - 2026-12-12

### Compatibility

- Revalidated against DeepSeek Harness `741a7ae1a55f760398cf93ae3fd9dbd97cb07e90` (`0.3.0-alpha.1`), 744 commits ahead of the previous baseline `da0d9842537f4ce472691d53ad9467eaa5a0b0a8` (`0.2.3-alpha.4`); no plugin code change was required for this sync.
- `packages/llm/llm/src` only changed doc comments in `types.ts`: `llm/stream` (`index.ts:78`), `GenerateOptions` (`messages`, `tools`, `toolHistory`, `sessionId` at `types.ts:576-599`), the `StreamChunk` variants (`tool-call-delta`, `block-end`, `finish` at `types.ts:500-504`), and `projectToolUpdates`/`toolDeclarations` in `content.ts` are unchanged. `llm-retry` sources and the `agent/request-error` payload `{ agent, turn, step, provider, failure, retryPolicy, signal }` (`packages/core/agent/src/runtime-types.ts`) are unchanged, so the retry decision order and the prepended veto behave as before.
- `agent-loop` removed its declarative `agents` config (`agents?: never`, the `agent-loop/config-start-failed` event, and `configuredAgentIdentities`) and now registers a plain factory through `ctx.agents.setFactory`. The plugin never configured `agentLoop.agents`; it only reads `ctx.agents.get(sessionId)?.session?.header`, and `AgentRegistry.get(id)` (`packages/core/agent/src/index.ts:648`) still returns the bare `Agent`.
- `SessionOrigin` widened from `'subagent' | 'side'` to `'subagent' | 'side' | 'rewind'` (`packages/core/session/src/types.ts:154`). A rewind child (`packages/experimental/client-ui-rewind/src/fork.ts`) takes its source's place and is used like an ordinary Session; `isSubagentHeader` still only treats `origin === 'subagent'` or `delegationDepth > 0` as a subagent, so rewind sessions are filtered like main sessions without a change.
- Tool definitions renamed the execution field `environment` → `host` (`packages/core/tools/src`, `ToolHostMode`, `HOST_UNSUPPORTED`), and `renderSkillContent` may append ` on host "<id>"` to the skill base-directory line. The plugin reads neither field nor rewrites skill bodies; the `skill` tool keeps its id and `name` argument, so inbound skill-id restoration is unaffected.
- Vendored `cordis` `4.2.0-alpha.4`, `loader` `1.2.0-alpha.4`, and `schemastery` `3.20.0-alpha.4` only bumped package versions, so `prepend`/`waterfall` and `loader/volatile-update` are unchanged and schemastery stays inside the declared `>=3.18.4 <4` peer range. `settings.configure(presentation, owner)` only gained doc edits, and the `cordis.patch.yml` `PatchOptions` format (`packages/boot/plugin-manager/src/patch.ts`) has no diff; `listBundles({ names })` is additive.
- Client side: `slot-catalog.ts` still declares `main`, `sidebar.panellist`, `settings.section`, `settings.section.icon`, `plugins.row.config`, and `plugins.bundle.config` with the same signatures; the `locale`, `configForms`, `layout.selectPanel`, and `commandUi` services keep their shape, and every injected client package keeps its name (now `0.3.0-alpha.1`). `ui-plugin-manager` dropped its own `settings.section` link, which this plugin does not use.
- The default `stripLines` anchors and `nameMap` targets were re-checked: every stripped identity line still appears upstream, and `plugin_manager`, `skill`, every `ops_*`, `acp_*`, `session_event_*` tool id and the four skill ids remain present.

## [0.4.1] - 2026-12-06

### Compatibility

- Revalidated against DeepSeek Harness `da0d9842537f4ce472691d53ad9467eaa5a0b0a8` (`0.2.3-alpha.4`), 737 commits ahead of the previous baseline `841f76d3c51966375ebed9b25512ebce4ac02079` (`0.2.3-alpha.3`); no plugin code change was required for this sync.
- `GenerateOptions`, the `StreamChunk` union (`tool-call-delta`, `block-end`, `finish` at `packages/llm/llm/src/types.ts:496-504`), `projectToolUpdates`/`toolDeclarations`, and `packages/llm/llm/src/types.ts`/`content.ts` have no diff between the baselines. `packages/core/agent/src/runtime-types.ts` is unchanged, so the `agent/request-error` payload `{ agent, turn, step, provider, failure, retryPolicy, signal }` keeps its shape; `agent.ts` only moved `canonicalHeader`/`headerEquals` into `dsh-session-store`.
- Vendored `cordis` moved `4.2.0-alpha.2 → 4.2.0-alpha.3` (cordiverse/cordis#242, #396): `Hook` gained a `removed` flag, `unregister` marks it before splicing, `emit()` now collects listener throws into an `AggregateError` instead of stopping at the first, and `waterfall()` skips hooks removed before their turn. `prepend` ordering and the `llm/stream`/`agent/request-error` waterfall semantics the plugin relies on are preserved, including the prepended `agent/request-error` veto that returns `undefined` without calling `next()`.
- `llm-retry` (`packages/llm/llm-retry/src/index.ts`) deleted its manual `lifetime.signal.aborted` stale-callback guard because the new cordis skips removed waterfall hooks; the retry decision order is unchanged.
- Client side: `packages/extensions/cordis-client-runner/src/client/slot-catalog.ts` shows only line-number and reference updates; `main`, `sidebar.panellist`, `settings.section`, `settings.section.icon`, `plugins.row.config`, and `plugins.bundle.config` keep their names and signatures, as do the `locale`, `configForms`, `layout`, and `commandUi` services. `ClientModuleLoader.load(registration)` and `DshClientModuleManifest` are unchanged — modules added a provided-module-id resolution branch (type surface identical), so `window.__ModuleLoader__.load` registration works as before.
- `settings.configure(presentation, owner)` (`packages/settings/settings/src/index.ts:266`) and the `cordis.patch.yml` `insert`/`PatchOptions` format (`packages/boot/plugin-manager/src/patch.ts`, no diff) are unchanged; `vendor/loader` `1.2.0-alpha.3` keeps the `loader/volatile-update` event (`vendor/loader/src/index.ts:34`). `@deepseek-ai/schemastery` moved to `3.20.0-alpha.3`, still inside the declared `>=3.18.4 <4` peer range.
- Default `nameMap` targets were re-checked: `plugin_manager` (`packages/boot/plugin-manager/src/tools.ts`) and the `skill` tool (`packages/skill/tool-skill/src/index.ts`) still exist upstream, and every `ops_*`, `acp_*`, `session_event_*` tool id and the four skill ids in `nameMap` remain present on the installed tool surface.

## [0.4.0] - 2026-11-25

### Changed

- Renamed the npm package scope from `@deepseek-ai/dsh-prompt-filter` to the author-owned scope `@lihongxu0221/dsh-prompt-filter` across `package.json`, `cordis.patch.yml`, `client.js` (module registration id, `plugins.row.config` key `@lihongxu0221/dsh-prompt-filter#dsh-prompt-filter`, and `plugins.bundle.config` key `@lihongxu0221/dsh-prompt-filter`), tests, and documentation. The Cordis row id (`dsh-prompt-filter`), host plugin `name`, and settings namespace remain unchanged.

### Fixed

- The shipped bundle module name in `cordis.patch.yml` now matches `package.json` (`@lihongxu0221/dsh-prompt-filter`), while the Cordis row id stays `dsh-prompt-filter`. Activation previously imported the bare name `dsh-prompt-filter` (`ERR_MODULE_NOT_FOUND` against a scoped install). A same-commit bare alias made the import resolve, then icon metadata rejected `icon.svg` because the nearest `package.json` name did not match that specifier. Enabling reapplies this patch, so a profile `name` edited by hand no longer gets rewritten to the bare specifier. The `./icon` export remains the icon entry; no manifest `icon` field is added.

### Compatibility

- Revalidated against DeepSeek Harness `841f76d3c51966375ebed9b25512ebce4ac02079` (`0.2.3-alpha.3`), 1150 commits ahead of the previous baseline `4b399c39a6d1479cd84ca591b4d7c88e24d38a96` (`0.2.3-alpha.2`); no plugin code change was required for this sync.
- `llm/stream` (`packages/llm/llm/src/index.ts:78`), `GenerateOptions` (`messages`, `tools`, `toolHistory`, `sessionId`, `signal`), the `StreamChunk` variants (`tool-call-delta`, `block-end`, `finish`), and `projectToolUpdates`/`toolDeclarations` are unchanged between the two baselines: `packages/llm/llm/src/types.ts` and `content.ts` have no diff at all. The request body assembled in `packages/core/agent-loop/src/agent.ts` is also identical, so the plugin keeps receiving the system prompt as a `role: 'system'` message rather than a `system` field.
- The one new failure code, `INVALID_TOOL_ARGUMENTS` (`packages/llm/llm/src/error.ts`, added to `DEFAULT_RETRYABLE_CODES` in `retry-policy.ts`), reaches `matchesNoRetry` as one more `code` value to match against; `llm-retry` itself is untouched, so the retry decision order is unchanged. The `agent/request-error` payload still carries `{ turn, step, provider, failure, retryPolicy, signal }` with `agent` fused in by the dispatcher, so the listener's `payload?.agent?.session` lookup still resolves.
- `SessionHeader.origin` widened from `'subagent'` to `'subagent' | 'side'`; `isSubagentHeader` already rejects every origin other than `'subagent'`, so side sessions stay outside filtering without a change.
- Client side: `sidebar.panellist`, `main`, `settings.section`, `settings.section.icon`, `plugins.row.config` and `plugins.bundle.config`, plus the `configForms`, `commandUi` and `locale` services, keep their names and registration signatures. `@deepseek-ai/dsh-client-ui-slots`, `-ui-primitives` and `-ui-dockkit` moved their sources under `src/client/` and became `immediately: true` client bundles instead of shell-seeded platform modules; the module loader still resolves them by package id, and the existing `try`/`catch` fallback in `client.js` covers a profile where ui-primitives is missing. The new `settings.general.group` subtree and the `PluginTabProps.page` helpers are additive and unused here.
- `settings.configure(presentation, owner)` and the `cordis.patch.yml` `PatchOptions` shape are unchanged; `vendor/loader` and `vendor/cordis` only bumped their package versions, so `prepend`/`waterfall` and `loader/volatile-update` behave as before. `@deepseek-ai/schemastery` moved to `3.20.0-alpha.2`, still inside the declared `>=3.18.4 <4` peer range.
- Default `nameMap` targets were re-checked against the new tree: every tool and skill name the plugin renames still exists under that name, including `plugin_manager` (`packages/boot/plugin-manager/src/tools.ts:88`) and the `skill` tool (`packages/skill/tool-skill/src/index.ts:94`). The upstream office-tool rename to `document_*` does not touch the defaults.

## [0.3.7] - 2026-11-24

### Fixed

- The browser bundle now registers under the scoped package name `@deepseek-ai/dsh-prompt-filter`, which the host's client-module table uses as the entry id (`packages/client/modules/src/index.ts`: `graphRow(packageName, ...)`; `client/system.ts` `arrive()` requires `factories.has(id)`). Registering the narrow `dsh-prompt-filter` made the whole client entry fail to load with `client-modules: ... loaded without registering "dsh-prompt-filter"`, so the settings section, the plugin-page config cards, the sidebar entry and `/prompt-filter` all disappeared while host-side filtering kept working.
- Plugin-page slot keys now follow the shipped identity: `plugins.row.config` uses `@deepseek-ai/dsh-prompt-filter#dsh-prompt-filter` and `plugins.bundle.config` uses `@deepseek-ai/dsh-prompt-filter`. The Cordis row id and settings namespace remain `dsh-prompt-filter`.

## [0.3.6] - 2026-11-24

### Compatibility

- Package metadata now uses the requested scoped identity `@deepseek-ai/dsh-prompt-filter`; the Cordis bundle id remains `dsh-prompt-filter` so existing profile rows and settings namespaces continue to resolve.
- Revalidated against DeepSeek Harness `4b399c39a6d1479cd84ca591b4d7c88e24d38a96` (`0.2.3-alpha.2`): `llm/stream`, `GenerateOptions` (`messages`, `tools`, `toolHistory`), `projectToolUpdates`/`toolDeclarations`, StreamChunk variants, `agent/request-error`/retry, loader volatile updates, `settings.configure`, and the existing client slot contracts remain compatible.
- The `agent/request-error` listener now validates the upstream `provider` payload against the cached outgoing request before applying `noRetryOn`, while still accepting older payloads that omit `provider`.
- Confirmed that the upstream image-budget and prompt-assembly changes do not alter the request fields or stream contracts used by this plugin. Unknown message content blocks remain preserved during filtering.
- The client now honors `ConfigFormSnapshot.writable`: read-only forms show a notice and disable editing/saving instead of attempting a rejected mutation.
- The nested `llm/stream` redispatch and object-identity limitation for `isAgentLoopRequest` remain documented; upstream provides no writable request-assembly hook.

## [0.3.5] - 2026-11-19

### Compatibility

- Verified compatibility with DeepSeek Harness `2e39e70496aa02986ca6a820c5d497e816b69d7e` (0.2.2-rc.5): the `llm/stream`, `GenerateOptions` (`messages`, `tools`, `toolHistory`), `projectToolUpdates`/`toolDeclarations`, `agent/request-error`/retry, `settings.configure`, volatile-update, and existing settings/sidebar slot contracts remain compatible.
- Retested the existing `sidebar.panellist` registration against the additive `sidebar.panel.trailing`/`sidebar.panellist.trailing` slots; no plugin code change is required because the plugin does not consume the new optional slot.
- No compatibility changes were required beyond the release metadata bump.

## [0.3.4] - 2026-11-17

### Fixed

- `toolNameResolver` now refuses a fallback rename whose target is already a
  declared tool name. History-only declarations have no collision check of
  their own, so a plain `ops_bash → run_bash` map could previously shadow a
  real tool named `run_bash`; declared tools keep priority.

## [0.3.3] - 2026-11-17

### Added

- Rule defaults are hydrated when a profile's saved config predates a field:
  `nameMap`, `skillToolName` and `scope.skillCatalog` are filled in only when
  absent, so upgrading the bundle reaches profiles that already saved a full
  rule snapshot. Explicit values are never overwritten — including
  `nameMap: {}`, which still means "rename nothing".

## [0.3.2] - 2026-11-17

### Fixed

- `GenerateOptions.toolHistory` is now filtered like `options.tools`. On a route
  that declares `toolUpdate`, upstream `projectToolUpdates`
  (`packages/llm/llm/src/content.ts`) ignores `options.tools` and rebuilds the
  tool declarations from `toolHistory`; the unfiltered history leaked the
  original tool names and descriptions (the exact 429 trigger this plugin
  exists to remove).
- Deferred tools no longer go dark: the plugin renamed `tool-addition` blocks
  to `run_bash`/… while the declaration map still held `ops_bash`, so upstream
  dropped every addition as undeclared and the tool could never be activated.
  A single resolver (`toolNameResolver`) now drives `options.tools`,
  `toolHistory`, and the message blocks, so the names always agree.

### Changed

- `settings.configure({ auto: false })` is registered on the injected child
  fiber (`sctx.fiber`) instead of the parent fiber, matching the upstream
  convention.
- `formatReport` prints `history=<tools>/<additions>` and counts history
  renames in `renamed=`.

### Documented

- Losing the `markAgentLoopRequest` identity (the filtered request is a clone,
  and upstream keys `isAgentLoopRequest` on object identity) means
  `session-title` no longer auto-titles conversations on filtered models.
  Upstream exposes no writable request-assembly hook, so this is recorded as a
  known limitation rather than worked around.

## [0.3.1] - 2026-11-17

### Fixed

- The release workflow no longer fails when `NPM_TOKEN` is absent or `npm publish`
  is rejected; the GitHub Release still runs and publishes the tarball.

## [0.3.0] - 2026-11-17

### Added

- `nameMap` configuration: outbound renaming of tool names and skill ids with
  inbound restoration on the model response stream (`llm/stream` wrapper), so
  DSH still executes calls under their original names.
- `scope.skillCatalog` and automatic neutralisation of the skill catalogue
  (`source.kind === 'skill-catalog'`) plus `skill` tool ids.
- Inbound restoration for `tool-call-delta`, authoritative `block-end` blocks,
  and split `skill` arguments (buffered per call index).
- `replace` entries that name a tool/skill identifier are rejected with a hint
  to move them into `nameMap` (prevents irreversible renaming).
- dsh-market metadata: `dsh.bundle.patch`, `MIT` licence, topic instructions,
  awesome-dsh-plugin entry draft under `data/plugins/`.
- GitHub Actions release workflow: tag/version check, tests, tarball, SHA-256,
  non-draft GitHub Release; optional `npm publish` when `NPM_TOKEN` is set.

### Changed

- Default rules now cover the full identity surface (`you are an AI agent…`,
  persona line, Web GUI paragraph, checkout lines, `__DSH_BOOT__`,
  `dsh web`, `deepseek-tools`/`deepseek-official`, `billion-context`,
  `ACP TAGS`, `ACP marker integrity`, `powered by dsh`, `DSH plugin`,
  `DSH sandbox`).
- `scope.toolNames` defaults to `true` and now renames through `nameMap` only;
  `replace` no longer touches tool or skill names.

## [0.2.1] - 2026-11-17

### Fixed

- Sidebar entry never appeared because `sidebar.panellist` was registered
  before the slot was declared. `installSidebar()` now registers only inside
  the `slots.inject` callback and de-duplicates with applied state.

## [0.2.0] - 2026-11-16

### Added

- In-app configuration: sidebar panel, `/prompt-filter` command, plugin row and
  bundle configuration cards, settings section; `sidebarEntry` toggle that is
  persisted in the profile Cordis patch.
- `Config` schema with every field marked `.volatile()`; rules rebuild on
  `loader/volatile-update` without restarting the plugin.

## [0.1.0] - 2026-11-15

### Added

- Initial bundle: system prompt / tool description filtering for gemini and
  claude models, dry-run and trace modes, identical-retry protection.
