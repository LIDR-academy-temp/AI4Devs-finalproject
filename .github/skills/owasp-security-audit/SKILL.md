---
name: owasp-security-audit
description: Use when auditing application security, reviewing a change or release against OWASP, assessing vulnerabilities, or verifying security remediation across application-specific technology stacks.
---
# OWASP Security Audit

## Purpose
Perform evidence-based application security reviews using OWASP Top 10:2025 by default, or the version required by approved institutional policy. Audit control effectiveness, not the presence of particular libraries. OWASP Top 10 coverage is not a certification or exhaustive security assessment.

## Scope and modes
- Incremental: changed files, affected contracts, trust boundaries, dependencies and regression risks. Default for a story/change.
- Component: complete selected component and its affected interfaces.
- Full: all in-scope components, trust boundaries and applicable categories.
- Design review: requirements, threat scenarios and proposed controls; do not claim runtime verification.

## Mandatory context discovery
1. Identify authorized scope, change/work item, repository roots, actual stack, environments and available tools. Default to local read-only review; do not assume authorization for active tests.
2. Read applicable repository instructions, institutional standards, configuration and component-specific documents. In VES use `docs/security-audit-context.md` when present, plus its referenced sources. Resolve paths from repository root. If unavailable, discover equivalent files; record missing inputs.
3. Read approved requirements, design, specs and tasks when present; compare with observed implementation. Identify data flows, actors, assets, entry points and trust boundaries. Document conflicts rather than silently selecting an unsafe interpretation.
4. Load `references/owasp-top10-2025.md` and `references/audit-methodology.md`; load applicable stack references only. Use actual technology rather than assuming VES or Node.js.

## Non-negotiable rules
- Preserve institutional authorization boundaries and existing security controls. Never disable authentication, authorization, TLS/mTLS, or introduce mocked permissions to make verification pass.
- Do not install tools, contact external services, run active endpoint tests, access privileged environments or perform mutating operations without applicable explicit authorization. Never test production by default.
- Do not modify source, dependencies, configuration, SQL, pipelines, branches or Azure Boards as part of an audit unless separately authorized. An audit is not permission to remediate.
- Never print secrets, tokens, private keys, sensitive business data or unredacted scan output. Use redacted evidence and restricted reports.
- Do not label a documented assertion, missing library or unavailable tool as a confirmed vulnerability. Do not treat a skipped test as passed.
- Respect DBA, security, infrastructure and architecture ownership. Do not accept risks on behalf of authorized humans.

## Workflow
### 1. Establish baseline
Record scope, mode, commit/diff, environment, applicable standards, known exceptions and unresolved verification items. Identify approved execution capabilities. Enumerate entry points and authorization rules; in incremental mode trace affected callers and downstream services.
### 2. Automated checks and manual review
Use available approved scanners, dependency inventory, secret scanning and static inspection. Run external advisory queries only with authorization. Record command/tool, version, scope, result and limitations; redact output. Do not auto-install tools or auto-fix dependencies. Review each OWASP category against the checklist; explicitly justify out-of-scope and not-applicable controls.
### 3. Verification
Corroborate suspected issues with source/configuration evidence and authorized tests. Test positive and negative authorization, validation, error handling and trust boundaries as applicable. Use isolated test data and approved non-production environments. Record what was actually executed and expected/observed outcomes. Follow mandatory project test and database restoration rules; stop when safety or authorization is uncertain.
### 4. Findings and remediation
Classify evidence, severity, exposure, business impact and confidence using methodology reference. Assign stable finding IDs. Recommend minimal corrective actions, owner, verification and regression tests. Avoid prescriptive stack-specific fixes without context. Distinguish existing from introduced risks; do not invent remediation dates or approvals.
### 5. Report and handoff
Use `references/report-template.md`. Return summary in requested language (Spanish by default for VES), coverage matrix, findings, blockers and recommended next steps. Write a report only to an authorized location; use the project's report convention if defined. Link work item and spec references without modifying external systems. If remediation is approved, hand off to applicable implementation workflow and re-test independently.

## Completion criteria
All in-scope categories assessed or explicitly marked unverified/blocked; evidence traceable; findings prioritized; test limitations explicit; risk acceptance attributed to authorized owner; no secret disclosure or unauthorized modifications. Report security gate blockers according to approved policy; absent policy, recommend blocking release for unresolved critical/high findings and mandatory unverified controls, without claiming authority to approve or reject release.
