---
name: openspec-apply-change
description: Implement tasks from an OpenSpec change. Use when the user wants to start implementing, continue implementation, or work through tasks. Also use when the user says "openspec apply", "opsx apply", or "openspec implement".
license: MIT
compatibility: Requires openspec CLI.
metadata:
  author: openspec
  version: "1.0"
  generatedBy: "1.14.0"
---

Implement tasks from an OpenSpec change.

**Store selection:** If the user names a store (a store is a standalone OpenSpec repo registered on this machine) or the work lives in one, run `openspec store list --json` to discover registered store ids, then pass `--store <id>` on the commands that read or write specs and changes (`new change`, `status`, `instructions`, `list`, `show`, `validate`, `archive`, `doctor`, `context`, `schemas`, `view`). Once selected, treat `--store <id>` as sticky for the rest of the workflow. Every unscoped example of those commands below is shorthand: before running it, append the flag. For example, run `openspec status --change "<name>" --json --store "<id>"`, not the unscoped form shown below. Other commands do not take the flag. Hints printed by commands already carry the flag; keep it on follow-ups. Without a store, commands act on the nearest local `openspec/` root.

**Project check:** These steps expect a project that already uses OpenSpec. Before the first step that writes anything (`new change`, `archive`, `sync specs`, or authoring an artifact file), confirm the project has a root: run `openspec list --json` (with `--store <id>` when a store is selected, since the store is then the root) and read `root`. A root object means the project is set up. `"root": null` means it is not - there is no `openspec/` directory here, and a write such as `openspec new change` would create one as a side effect. The command also exits non-zero, which is that answer rather than a broken CLI, so read the JSON instead of retrying or working around it.

One `"root": null` is not about setup: when a `status` error message starts with `Declared in` or `Invalid store declaration in` and names this project's `openspec/config.yaml` (or `config.yml`), the project does use OpenSpec through a store it declares, which this machine cannot resolve (the store is not registered, or the `store:` line is malformed). Do not treat it as uninitialized and skip the branches below: stop before writing and show the user that error's `message` and `fix`.

Otherwise, with no root, what happens next depends on how this workflow was reached:

- **Auto-selected**: you chose this workflow yourself, without the user naming OpenSpec, naming this skill, or running its slash command. Stop using OpenSpec and answer the request normally, as you would with no OpenSpec installed. Do not ask them to set anything up and do not mention OpenSpec setup.
- **Explicit OpenSpec request**: the user named OpenSpec, named this skill, or ran its slash command. Stop before writing and ask how to proceed: set this project up (`openspec init`), target a store they already have (`--store <id>`), or continue without OpenSpec for this request. Wait for their answer.

In both branches, never create the root as a side effect: do not run `openspec init` until the user asks for it, do not hand-create `openspec/` files, and do not let a command create it.

**Input**: Optionally specify a change name (e.g., `/opsx-apply add-auth`). If omitted, check if it can be inferred from conversation context. If vague or ambiguous you MUST prompt for available changes.

**Steps**

1. **Select the change**

   If a name is provided, use it. Otherwise:
   - Infer from conversation context if the user mentioned a change
   - Auto-select if only one active change exists
   - If ambiguous, run `openspec list --json` to get available changes and ask the user to select one

   Always announce: "Using change: <name>" and how to override (e.g., `/opsx-apply <other>`).

   **Task selection:** the user may also name a single task, either by its Azure
   Boards code in the title (e.g. `HU-05.1-T04`) or by work item ID. In that case
   fetch the work item with `azure-devops-supen-wit_work_item` (read-only),
   read its description and the `tasks.md` items it cites (the mapping table at
   the top of `tasks.md` helps), and implement ONLY those items. Check its
   `predecessor` links: if a predecessor task is not `Done`/complete, pause and
   report the blocker instead of starting. If the code cannot be resolved
   uniquely, ask the user.

2. **Check status to understand the schema**
   ```bash
   openspec status --change "<name>" --json
   ```
   Parse the JSON to understand:
   - `schemaName`: The workflow being used (e.g., "spec-driven")
   - `planningHome`, `changeRoot`, and `actionContext`: planning scope and edit constraints
   - Which artifact contains the tasks (typically "tasks" for spec-driven, check status for others)

3. **Get apply instructions**

   ```bash
   openspec instructions apply --change "<name>" --json
   ```

   This returns:
   - `contextFiles`: artifact ID -> array of concrete file paths (varies by schema - could be proposal/specs/design/tasks or spec/tests/implementation/docs)
   - Progress (total, complete, remaining)
   - Task list with status, source path, and source line
   - Dynamic instruction based on current state
   - Optional `context`: current required project instruction input from the selected root
   - Optional `operationGuidance`: current advisory guidance for apply
   - `missingArtifacts` (when present): required artifact ids with no output

   **Handle states:**
   - If `state: "blocked"`: show the message and pause implementation.
     - If `missingArtifacts` is non-empty: suggest completing the missing artifacts. Run `openspec status --change "<name>" --json`, select the next `ready` artifact (not `skipped` or `blocked`), and use `openspec instructions "<artifact-id>" --change "<name>" --json` for its rules and template. Keep the selected `--store <id>` on both commands.
     - Otherwise, follow the CLI instruction to create or repair the schema-configured tracking file from existing planning artifacts. Do not assume another artifact is ready or start implementation while blocked.
   - If `state: "all_done"`: congratulate, suggest archive
   - Otherwise: proceed to implementation

   Treat `context` as a required prompt-level input. Read and consider it, and
   apply relevant project facts, conventions, and constraints while implementing.
   Treat `operationGuidance` as optional additive advice. Read and consider every
   entry, and follow entries that are applicable and compatible with the built-in
   workflow.

   Keep both fields separate from CLI-returned state, missing artifacts, tasks,
   progress, `contextFiles`, and the built-in `instruction`. They are not
   evidence of task completion, do not replace the built-in instruction, and do
   not permit bypassing a blocked state. If context conflicts with the built-in
   instruction, an explicit user choice, or a CLI-controlled value, report the
   conflict and preserve the controlling value. If guidance is inapplicable or
   conflicts with those controlling inputs, do not follow it and explain why.
   These are prompt-level behavior contracts, not enforceable checks.

4. **Read context files**

   Read every file path listed under `contextFiles` from the apply instructions output.
   The files depend on the schema being used:
   - **spec-driven**: proposal, specs, design, tasks
   - Other schemas: follow the contextFiles from CLI output

   Do not copy `context` or `operationGuidance` verbatim into implementation
   files or planning artifacts unless the user separately asks for that content.

5. **Show current progress**

   Display:
   - Schema being used
   - Progress: "N/M tasks complete"
   - Remaining tasks overview
   - Dynamic instruction from CLI

6. **Implement tasks (loop until done or blocked)**

   Before treating an external dependency as blocked, use available, authorized
   read-only access to investigate it: inspect the effective non-production
   database contracts, permissions and relevant configuration when applicable,
   distinguish observed evidence from reported claims, and record the result.
   Identify candidate test records and files without assuming they are
   synthetic or authorized; obtain confirmation when their status or permitted
   use cannot be established. Follow the test-data policy in
   `docs/openspec-tasks-mandatory-steps.md` before any state-changing test.
   Do not request approval again for the same operation and scope already
   explicitly authorized; authorization for read-only inspection does not
   authorize writes.

   If a task-level prerequisite or environment check cannot be resolved,
   record the exact blocker and dependent tasks, synchronize its Azure Task,
   and continue other authorized tasks only when their prerequisites are
   satisfied and the approved scope permits them. Do not mark the blocked
   task complete. Stop and ask when no independent task can proceed or a
   required decision or permission is missing. This does not override a
   CLI-controlled `blocked` state, a selected task's predecessor gate, an
   Azure synchronization failure, or an instruction to pause the workflow.

   **Explicit demonstration:** When the user has selected a demonstration
   for this change in an identified, authorized non-production environment,
   apply the demonstration policy in `openspec/config.yaml`. Present each
   unresolved decision or task-level blocker and its impact. If the user
   explicitly says to ignore that specific item for this demonstration, record
   the choice, provisional assumption or omitted verification, and affected
   tasks as DEMO ONLY in the authorized change artifacts. Preserve existing
   approved requirements; reconcile a conflicting artifact through its owning
   authorized workflow instead of silently changing it.

   Continue only the safe, authorized demonstration work enabled by that
   item-specific choice. An unverified external write contract may be explored
   only with an explicitly authorized isolated substitute, never invoked as
   if verified. Omitted checks stay unverified and tasks with unmet completion
   criteria stay unchecked. Do not extend the choice to another blocker or
   claim production readiness. CLI-controlled blocked states, selected-task
   predecessor gates, security, access permissions and the other pause
   conditions in step 6 remain in force.

   For each pending task:
   - Show which task is being worked on
   - **TDD (red → green → refactor), per `docs/base-standards.md` §1.2:** for
     executable behavior, first write the test and run it to see it fail for
     the expected reason (red), then implement the minimum code to pass
     (green), then refactor keeping tests green. Report the red and green
     results. Apply it when the behavior can be expressed before implementing,
     for business rules with verifiable inputs/outputs, regressions, and
     components that already have a test suite. Do not force it for
     documentation, configuration, research, DBA-only work, missing test
     infrastructure beyond scope, or purely visual changes; say when you skip
     it and why. Never claim a test failed or passed without running it
   - Make the code changes required
   - Keep changes minimal and focused
   - Before editing, confirm the checkbox at the returned `sourcePath` and `line` still matches the task description; if it does not, rerun the apply instructions and use the refreshed location
   - Mark the task complete at its returned `sourcePath` and `line`: `- [ ]` → `- [x]`
   - Rerun the apply instructions and confirm that task is now done and progress changed
   - Continue to next task

7. **Synchronize Azure Boards**

   For an explicitly selected demonstration, write only to specifically
   identified demonstration items with separate authorization, as required by
   the demonstration policy. If none are authorized, report Boards as not
   synchronized and do not write to business items; this is not a failed
   synchronization. If an authorized synchronization is attempted and fails,
   report the exact error and pause.

   After selecting the change and before implementation, load
   [Azure Boards synchronization](./references/azure-boards.md). When
   synchronization is authorized, use the `azure-devops-supen` MCP server to
   find or create the mapped Epic, Feature, User Story, and Tasks in
   organization `supen`, project `AI-Project`, unless the user specifies
   another project. In demonstration mode, creation also requires explicit
   authorization and the items must be identified as demonstration items.

   After every completed, partially completed, or blocked OpenSpec task, when
   synchronization is authorized:
   - synchronize the corresponding Azure Task description, checks, and state;
   - refresh the User Story's `Microsoft.VSTS.Common.AcceptanceCriteria` from
     the delta spec scenarios;
   - keep acceptance criteria only in that field for User Stories; put criteria
     for every other work item type in `System.Description`, as defined in the
     Azure Boards synchronization reference;
   - update parent Feature and Epic progress and state;
   - use optimistic concurrency with the current `/rev`;
   - re-read changed work items and report exact IDs and states.

   Never mark a partially checked task, story, feature, or epic as `Closed`.
   If Azure synchronization fails, report the exact MCP error and pause before
   claiming completion.

   **Pause if:**
   - Task is unclear → ask for clarification
   - Implementation reveals a design issue → suggest updating artifacts
   - A task needs work beyond what the spec and tasks describe, or you are tempted to drop, narrow, defer, or accept exceptions to specified behavior to make it fit → surface the added scope and ask; do not absorb it silently
   - Unresolved task-level error or blocker → report and continue only
     independent authorized work as described in step 6; pause when none can
     proceed or a decision is required
   - User interrupts

8. **On completion or pause, show status**

   Display:
   - Tasks completed this session
   - Overall progress: "N/M tasks complete"
   - If all done: suggest archive
   - If paused: explain why and wait for guidance

**Output During Implementation**

```
## Implementing: <change-name> (schema: <schema-name>)

Working on task 3/7: <task description>
[...implementation happening...]
✓ Task complete

Working on task 4/7: <task description>
[...implementation happening...]
✓ Task complete
```

**Output On Completion**

```
## Implementation Complete

**Change:** <change-name>
**Schema:** <schema-name>
**Progress:** 7/7 tasks complete ✓

### Completed This Session
- [x] Task 1
- [x] Task 2
...

All tasks complete! You can archive this change with `/opsx-archive`.
```

**Output On Pause (Issue Encountered)**

```
## Implementation Paused

**Change:** <change-name>
**Schema:** <schema-name>
**Progress:** 4/7 tasks complete

### Issue Encountered
<description of the issue>

**Options:**
1. <option 1>
2. <option 2>
3. Other approach

What would you like to do?
```

**Guardrails**
- Keep going through tasks until done or blocked
- Always read context files before starting (from the apply instructions output)
- If task is ambiguous, pause and ask before implementing
- If implementation reveals issues, pause and suggest artifact updates
- Keep code changes minimal and scoped to each task
- Follow test-first (red → green → refactor) for executable behavior unless a `docs/base-standards.md` §1.2 exception applies; implementation tasks must not be completed before their tests exist and were seen failing
- Update task checkbox immediately after completing each task
- Do not guess on errors, blockers, or unclear requirements; apply the
  task-level continuation rules in step 6 and preserve the mandatory pause
  conditions there
- When a task needs work beyond what the spec describes, surface the added scope and pause - never silently narrow, defer, or simplify away specified behavior
- Only mark a task `- [x]` when its specified behavior is fully implemented, not when it is partially done or deferred
- Use contextFiles from CLI output, don't assume specific file names
- Use each task's sourcePath and line to update its exact checkbox
- Do not use context or operation guidance as proof that a task is complete
- Apply relevant project context; report conflicts with controlling workflow inputs
- Consider every guidance entry; explain any inapplicable or conflicting advice
- Do not copy runtime context or operation guidance into implementation files or planning artifacts
- Preserve CLI-controlled blocked/ready/all-done behavior and completion criteria
- Keep Azure Boards synchronized with OpenSpec progress and acceptance criteria; do
  not silently skip a failed board update

**Fluid Workflow Integration**

This skill supports the "actions on a change" model:

- **Can be invoked anytime**: Before all artifacts are done (if tasks exist), after partial implementation, interleaved with other actions
- **Allows artifact updates**: If implementation reveals design issues, suggest updating artifacts - not phase-locked, work fluidly
