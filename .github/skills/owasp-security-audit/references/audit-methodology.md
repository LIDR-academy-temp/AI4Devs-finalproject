# Audit methodology

## Control outcomes
PASS: specific control verified within recorded scope; FAIL: evidence establishes a control failure; BLOCKED: a required verification cannot be executed; NOT VERIFIED: evidence is insufficient; N/A: control is genuinely inapplicable with justification; OUT OF SCOPE: excluded by agreed scope. ACCEPTED RISK is a separate disposition, not a replacement for FAIL. Record owner, approval reference, date and review/expiry condition.

## Finding confidence and severity
Separate confirmed findings from suspected risks. Record confidence high/medium/low and why. Critical: credible severe compromise with major impact; high: significant compromise with realistic prerequisites; medium: meaningful but constrained impact or exposure; low: limited impact; informational: improvement or observation. Consider exposure, exploit prerequisites, affected assets, business impact and verified compensating controls. Use approved institutional severity methodology when available. A missing tool/library or outdated version alone does not establish a vulnerability. Record CVE/advisory identifiers when supported.

## Evidence
Record repository-relative path/line or artifact ID, commit, environment, test/tool version, command or procedure, expected and observed results, date and limitations. Use redacted excerpts and test identifiers; never store credentials or personal data in the report. For dependency scans record advisory source, freshness and whether affected usage is established. Static evidence is not automatically runtime proof.

## Regression cases for validating this skill
- Express-specific library absent in ASP.NET Core: no finding solely for absence.
- JWT decoded with no verified validation boundary: pending verification unless failure is evidenced.
- Frontend-only permission check: trace backend enforcement; classify based on evidence.
- Scanner unavailable or external access denied: BLOCKED, not PASS.
- Approved anonymous health endpoint: verify scope and compensating controls.
- Critical finding with risk acceptance: preserve finding and approval record separately.
- Documentation-only request: no code changes or active tests.
