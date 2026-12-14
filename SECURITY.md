# Security policy

SENTINEL AI is intended for defensive security learning and assessments of assets you own or are explicitly authorized to test.

- Never test third-party systems without written permission and a clearly defined scope.
- The starter release does not execute scans, exploit code, brute-force credentials, or modify target systems.
- Any future assessment runner must enforce allowlisted scope, rate limits, audit logs, isolated execution, and human approval before active tests.
- Treat discovered secrets and personal data as sensitive; do not commit them to this repository.
- Report vulnerabilities privately to the asset owner.

## Safe development

Use intentionally vulnerable local training applications or systems you control. Keep API keys in environment variables and never place secrets in frontend code.
