# OWASP Top 10:2025 checklist
Source: https://top10.owasp.org/2025/ . Apply the approved version if institutional policy differs; do not mix category IDs between versions.

| Category | Review controls |
|---|---|
| A01 Broken Access Control | Server-side authorization for every protected operation; object/tenant ownership, privilege boundaries, intentional anonymous routes, CSRF, SSRF and direct access to downstream services. |
| A02 Security Misconfiguration | Environment-specific defaults, CORS, allowed hosts, debug endpoints, headers, least privilege, TLS settings and exposed configuration. |
| A03 Software Supply Chain Failures | Direct/transitive dependencies, advisory findings, trusted package feeds, lockfiles where applicable, build provenance, pipeline permissions and update policy. |
| A04 Cryptographic Failures | Transport protection, certificate validation, approved cryptography, secret management, key lifecycle, sensitive storage and token integrity. |
| A05 Injection | Parameterized database access, output encoding, safe HTML rendering, command and template boundaries, validation, path handling. |
| A06 Insecure Design | Threat scenarios, trust boundaries, abuse prevention, business invariants, resource limits, file handling and secure failure design. |
| A07 Authentication Failures | Identity provider integration, token signature/issuer/audience/lifetime validation, session expiration, replay controls and approved authentication exceptions. |
| A08 Software or Data Integrity Failures | Integrity and authenticity of artifacts, untrusted inputs, deserialization, files and service contracts. |
| A09 Security Logging and Alerting Failures | Security event logging, correlation, redaction, alert routing and authorized access to evidence. |
| A10 Mishandling of Exceptional Conditions | Fail-closed behavior, transaction consistency, timeouts, bounded retries, resource exhaustion, error redaction and recovery. |

For each category record affected controls, evidence, coverage, outcome, and limitations. Also assess application-specific risks not adequately captured by the Top 10. An absent control is a finding only when required and supported by evidence.
