
# 🛡️ Mini SOC Lab – TriageDesk

### A Browser-Based Security Operations Center Simulation

TriageDesk is an educational cybersecurity project designed to demonstrate the basic workflow of a Security Operations Center (SOC).

It provides an interactive environment where users can explore simulated Windows and Linux security events, identify suspicious activity, investigate generated alerts, manage incident status and export investigation reports.

The project brings important SOC concepts such as event analysis, rule-based detection, alert triage and incident documentation into one browser-based platform.

---

## 🌐 Project Overview

TriageDesk demonstrates how security event data can be processed and converted into actionable alerts.

The platform follows a simplified SOC investigation workflow:

**Event Collection → Detection → Alert Generation → Investigation → Reporting**

It is designed for learning and demonstrating cybersecurity monitoring and incident response concepts.

---

## ✨ Key Features

### 1. Security Event Monitoring
- Simulated Windows and Linux security events.
- Structured event display.
- JSON log file upload.
- Search and filter event records.

### 2. Rule-Based Detection Engine
- JavaScript-based detection engine.
- Seven predefined detection rules.
- Identification of suspicious event patterns.
- Alert generation based on matching conditions.

### 3. Alert Management
- High, medium and low severity classification.
- Alert evidence and event details.
- Investigation status management.
- Alert tracking through different stages.

### 4. Investigation Workspace
- Individual alert investigation.
- Evidence review.
- Analyst investigation notes.
- Automatic browser-based saving of notes and status.
- Restoration of saved data after refreshing the page.

### 5. Security Analysis
- MITRE ATT&CK technique references.
- Base64 PowerShell content decoding.
- Detection rule references.
- Security event analysis.

### 6. Incident Reporting
- Markdown incident report generation.
- Alert status documentation.
- Investigation notes included in reports.
- Incident evidence summaries.

---

## 🖥️ Platform Preview

The platform includes:

| Section | Description |
|---|---|
| Overview | Introduction to TriageDesk |
| Security Workspace | Security statistics and alerts |
| Alert Investigation | Evidence, notes and status |
| Event Explorer | Searchable event records |
| Detection Capabilities | Seven detection rule categories |
| MITRE ATT&CK | Threat framework references |
| Investigation Workflow | SOC triage methodology |
| Resources | Sigma and security references |

---

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| HTML5 | Website structure |
| CSS3 | Responsive interface and styling |
| JavaScript | Application logic |
| LocalStorage | Browser-based data persistence |
| JSON | Security event data |
| MITRE ATT&CK | Threat technique references |
| Sigma | Detection rule reference |
| Markdown | Incident report generation |

---

## ⚙️ Project Architecture

```text
Mini-SOC-Lab-TriageDesk/
│
├── index.html
│
├── styles.css
│
├── app.js
│
├── engine.js
│
├── data.js
│
├── rules/
│   └── Detection rule references
│
├── playbooks/
│   └── Incident response references
│
└── README.md
```

### Application Components

**1. User Interface – HTML & CSS**

Provides the website layout, security workspace, alert panels and event explorer.

**2. Application Logic – app.js**

Handles event loading, alert rendering, investigation notes, status management and report generation.

**3. Detection Engine – engine.js**

Processes event data and applies predefined detection rules to generate alerts.

**4. Sample Dataset – data.js**

Contains simulated security events used for demonstrating the platform.

---

## 🚀 Getting Started

### Requirements

- A modern web browser.
- GitHub repository or a local copy of the project.

### Run Locally

**Step 1: Clone the repository**

```bash
git clone https://github.com/luna-codes-08/mini-soc-lab-triagedesk.git
```

**Step 2: Open the project folder**

```bash
cd mini-soc-lab-triagedesk
```

**Step 3: Launch the application**

Open `index.html` in your browser.

Alternatively, use the VS Code Live Server extension.

---

## 📊 How to Use

1. Open the TriageDesk website.
2. Navigate to the Security Operations Workspace.
3. Click **Load Sample Events**.
4. Review the generated security statistics.
5. Select an alert to inspect its evidence.
6. Update the investigation status.
7. Add investigation notes.
8. Explore the event records.
9. Export an incident report.

Investigation notes, statuses and loaded events are stored in the browser's LocalStorage.

---

## 🔍 Detection & Threat Framework

The project demonstrates rule-based event analysis and references the MITRE ATT&CK framework.

Detection categories include:

- Authentication anomalies
- Suspicious command activity
- Process monitoring
- Network indicators
- Privilege-related activity
- Encoded content analysis
- Anomaly detection

Detection results depend on the predefined rules and simulated dataset.

---

## 🔐 Security & Limitations

- This is an educational SOC simulation.
- It does not collect live system logs.
- It does not provide real-time threat monitoring.
- Detection is based on predefined rules.
- LocalStorage data is stored in the current browser.
- It is not a production-ready SIEM or SOC platform.

---

## 🎯 Project Objectives

- Understand fundamental SOC operations.
- Explore security event analysis.
- Learn rule-based threat detection.
- Understand alert triage and investigation.
- Explore MITRE ATT&CK mappings.
- Practice incident documentation and reporting.

---

## 🔮 Future Enhancements

- Integration with real security log sources.
- Advanced detection and anomaly analysis.
- Backend database for persistent investigations.
- Multi-user analyst workspace.
- Improved threat intelligence integration.
- Advanced incident response automation.
- Expanded detection rule library.

---

## 📚 References

- [MITRE ATT&CK](https://attack.mitre.org/)
- [Sigma](https://sigmahq.io/)
- [TheHive Project](https://thehive-project.org/)

---

## 📌 Project Information

**Project:** Mini SOC Lab – TriageDesk

**Category:** Cybersecurity / Security Operations Center

**Type:** Educational Web Application

**Focus:** Security Event Analysis, Threat Detection and Incident Triage

---

<p align="center">
  <b>Mini SOC Lab – TriageDesk</b><br>
  Learning Security Operations Through Practical Simulation.
</p>
