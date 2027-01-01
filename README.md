# Mini SOC Lab
Browser-based detection and triage dashboard using simulated Windows and Linux events.

## Features
- 7 detections mapped to MITRE ATT&CK
- Base64 PowerShell decoding
- Triage status and notes (saved in your browser)
- JSON log upload and Markdown incident report
- Sample Sigma rules and a triage playbook

## Run
Open `index.html` in a browser. No build step.

## Log format
`[{"ts":"2027-01-02T09:00:00Z","action":"logon_failure","host":"web-01","user":"root","srcIp":"203.0.113.5"}]`

## Limitations
Data is simulated and normalized. The app does not collect live logs, and the Sigma files are
reference rules: the JavaScript engine implements its own logic and does not execute them.
