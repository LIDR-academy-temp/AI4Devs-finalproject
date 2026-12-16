# Azure Boards synchronization

Use the `azure-devops-supen` MCP server for all Azure Boards operations. Do not use GitHub tools for this integration.

## Project and hierarchy

Unless the user specifies another project, use organization `supen` and project `AI-Project`.

## Source precedence

When the repository contains a `readme.md` or `README.md` with explicit user
stories and ticket sections, that inventory is the primary Azure Boards
backlog source. Read those sections before creating or updating work items.
OpenSpec changes and specs supplement the README with implementation progress,
technical evidence, and additional acceptance detail; they must not replace
the README's story or ticket titles.

Preserve the README's identifiers and order (for example `HU-01` through
`HU-04` and `HU01-T01` through `HU04-T05`). Create one Azure User Story per
README story and one child Task per README ticket. If existing board items
were created from a different decomposition, reconcile or repurpose them
instead of leaving a competing hierarchy. Never create duplicate stories or
tickets merely because an OpenSpec change uses a different name.

Map an OpenSpec change to this Agile hierarchy:

- One Epic for the broader product or module scope.
- One Feature per OpenSpec change.
- If the README defines the hierarchy, use its story/ticket inventory under the
  closest feature and use OpenSpec changes as traceability metadata.
- Otherwise, use one User Story per user-visible capability in the change and
  one Task per coherent implementation, test, documentation, or deployment
  phase.

Before creating an item, query existing work items by exact or distinctive title. Reuse an existing matching item and never create duplicates. Preserve unrelated work items.

## Descriptions and acceptance criteria

Place criteria according to work item type:

- **User Story:** put acceptance criteria only in
  `Microsoft.VSTS.Common.AcceptanceCriteria`. Keep its description for scope,
  traceability, current progress, and child-task links; do not duplicate the
  acceptance criteria there.
- **Every other work item type** (including Epic, Feature, and Task): put
  acceptance or verification criteria in `System.Description`. Do not put
  those criteria in `Microsoft.VSTS.Common.AcceptanceCriteria`.

For every User Story:

1. Read the README story criteria first, then merge compatible OpenSpec
   scenarios into the Azure field `Microsoft.VSTS.Common.AcceptanceCriteria`.
2. Keep the README's acceptance wording and distinguish planned, executed,
   blocked, and unverified checks.
3. Use Markdown checkboxes: `[x]` only for behavior verified by completed
   tasks or recorded evidence; `[ ]` for unverified or pending behavior.
4. Keep the OpenSpec change path in the description when it applies and include
   the README story/ticket identifiers.
5. Include current progress and links to child tasks in the description without
   duplicating acceptance criteria.

For every Task:

1. Preserve the README ticket title and identifier. Include its objective,
   type, component, acceptance/verification criteria, and functional test
   reference in `System.Description`; do not populate the acceptance-criteria
   field for a Task.
2. Add relevant OpenSpec task numbers, spec path, implementation/test evidence,
   and control checks when applicable.
3. Keep completed checks marked `[x]` and pending checks marked `[ ]`.
4. A task with both checked and unchecked controls is `Active`.
5. A task with all controls checked and verified is `Closed`.
6. A task with no started controls is `New`.

## Synchronization lifecycle

After creating or finding the hierarchy, synchronize it whenever OpenSpec progress changes:

1. Query the current Azure revision before updating and use a `test` operation on `/rev`.
2. Update task descriptions and states from the OpenSpec task checkboxes and evidence.
3. Recompute each User Story's acceptance criteria from the delta spec and
   update only `Microsoft.VSTS.Common.AcceptanceCriteria`. Update its
   description separately for scope, traceability, progress, and child-task
   links; do not duplicate acceptance criteria there. For every non-User-Story
   item, keep acceptance or verification criteria in `System.Description`.
4. Set User Stories and Features to `Active` while any child task or acceptance criterion is incomplete; set them to `Closed` only when all required children and acceptance criteria are complete.
5. Set the Epic to `Active` while any mapped Feature remains incomplete; close it only after every mapped Feature is closed.
6. Re-read all changed work items and report their IDs, states, and any pending controls.

If a required Azure operation fails, report the exact error and do not claim that synchronization completed. Do not close work merely because code exists; use the OpenSpec checks and evidence.
