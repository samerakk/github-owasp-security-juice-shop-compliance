# CI/CD Security Scanning Documentation

## Overview

This project implements comprehensive security scanning in the GitLab CI/CD pipeline to identify vulnerabilities early in the development lifecycle. The security scanning configuration is defined in `.gitlab-ci.yml` and includes multiple security testing tools.

## Security Scanning Jobs

### 1. SAST (Static Application Security Testing)

**Job Name:** `gitlab-advanced-sast`

**Purpose:** Scans TypeScript/JavaScript source code for security vulnerabilities without executing the application.

**Configuration:**
- Template: `Security/SAST.gitlab-ci.yml`
- Variable: `GITLAB_ADVANCED_SAST_ENABLED: "true"`
- Variable: `SAST_DISABLED: "false"`

**What it scans:**
- Code injection vulnerabilities (SQL injection, XSS, command injection)
- Insecure cryptographic practices
- Authentication and authorization flaws
- Hardcoded secrets and credentials
- Insecure deserialization
- Path traversal vulnerabilities

**Execution:**
- Runs on merge request events (lines 102-108 in `.gitlab-ci.yml`)
- Runs on default branch commits
- Uses GitLab Advanced SAST analyzer for enhanced detection

**Artifacts:**
- Generates `gl-sast-report.json` security report
- Results displayed in merge request security widget

### 2. Dependency Scanning

**Job Name:** `gemnasium-dependency_scanning`

**Purpose:** Checks npm dependencies for known security vulnerabilities using the National Vulnerability Database (NVD) and other sources.

**Configuration:**
- Template: `Jobs/Dependency-Scanning.v2.gitlab-ci.yml`
- Variable: `DEPENDENCY_SCANNING_DISABLED: "false"`
- Variable: `DS_STATIC_REACHABILITY_ENABLED: true`

**What it scans:**
- Direct dependencies in `package.json`
- Transitive dependencies in `package-lock.json`
- Known CVEs (Common Vulnerabilities and Exposures)
- Outdated packages with security patches available

**Execution:**
- Runs on merge request events (lines 90-98 in `.gitlab-ci.yml`)
- Runs on default branch commits
- Analyzes both production and development dependencies

**Artifacts:**
- Generates `gl-dependency-scanning-report.json`
- Provides severity ratings (Critical, High, Medium, Low)
- Includes remediation advice

### 3. Secret Detection

**Job Name:** `secret_detection`

**Purpose:** Scans repository for accidentally committed secrets, API keys, passwords, and other sensitive credentials.

**Configuration:**
- Template: `Security/Secret-Detection.gitlab-ci.yml`
- Variable: `SECRET_DETECTION_DISABLED: "false"`
- Variable: `GIT_DEPTH: 100` (scans last 100 commits)

**What it detects:**
- API keys and tokens
- Private keys (RSA, SSH, PGP)
- Database credentials
- Cloud provider credentials (AWS, GCP, Azure)
- OAuth tokens
- Hardcoded passwords

**Execution:**
- Runs on merge request events (lines 150-158 in `.gitlab-ci.yml`)
- Runs on default branch commits
- Scans commit history (last 100 commits) to catch historical secrets

**Artifacts:**
- Generates `gl-secret-detection-report.json`
- Flags exact file locations and line numbers
- Provides secret type classification

### 4. Container Scanning

**Job Name:** `container_scanning`

**Purpose:** Scans Docker container images for vulnerabilities in base images and installed packages.

**Configuration:**
- Template: `Security/Container-Scanning.gitlab-ci.yml`
- Variable: `CONTAINER_SCANNING_DISABLED: "false"`

**What it scans:**
- Operating system packages in container image
- Known vulnerabilities in base images
- Outdated system libraries
- Insecure container configurations

**Execution:**
- Runs on merge request events (lines 82-88 in `.gitlab-ci.yml`)
- Runs on default branch commits
- Scans the built Docker image from the build stage

**Artifacts:**
- Generates `gl-container-scanning-report.json`
- Lists vulnerable packages with CVE references
- Provides upgrade recommendations

### 5. DAST (Dynamic Application Security Testing)

**Job Name:** `dast`

**Purpose:** Performs dynamic security testing by running the application and testing it like an attacker would.

**Configuration:**
- Template: `Security/DAST.gitlab-ci.yml`
- Variable: `DAST_DISABLED: "false"`
- Variable: `DAST_BROWSER_SCAN: "true"` (enables browser-based scanning for SPAs)
- Variable: `DAST_FULL_SCAN_ENABLED: "true"` (comprehensive scanning)

**What it tests:**
- Cross-Site Scripting (XSS)
- SQL Injection
- Cross-Site Request Forgery (CSRF)
- Insecure authentication
- Session management issues
- Security misconfigurations
- Sensitive data exposure

**Execution:**
- Runs in the `dast` stage (lines 110-120 in `.gitlab-ci.yml`)
- Requires the review app to be deployed first
- Tests the live application in the review environment
- Browser-based scanning for JavaScript-heavy applications

**Artifacts:**
- Generates `gl-dast-report.json`
- Provides detailed attack vectors and proof-of-concept
- Includes remediation guidance

### 6. Infrastructure as Code (IaC) Scanning

**Job Name:** `kics-iac-sast`

**Purpose:** Scans infrastructure configuration files for security misconfigurations.

**Execution:**
- Runs on merge request events (lines 162-168 in `.gitlab-ci.yml`)
- Scans Kubernetes manifests, Dockerfiles, CI/CD configurations

## Viewing Security Reports

### In Merge Requests

1. Navigate to your merge request
2. Click on the **Security** tab
3. View detected vulnerabilities organized by scanner type
4. Each vulnerability shows:
   - Severity level (Critical, High, Medium, Low, Info)
   - Description and impact
   - Location (file, line number)
   - Remediation advice
   - CVE references (if applicable)

### In Security Dashboard

1. Go to **Security & Compliance > Vulnerability Report** in your project
2. Filter by:
   - Scanner type
   - Severity
   - Status (Detected, Confirmed, Dismissed, Resolved)
3. Create issues directly from vulnerabilities
4. Track remediation progress

### In Pipeline View

1. Go to **CI/CD > Pipelines**
2. Click on a pipeline
3. View security job results
4. Download artifact reports for offline analysis

## Configuring Security Scanning Variables

Security scanning behavior can be customized using CI/CD variables (lines 48-51 in `.gitlab-ci.yml`):

```yaml
variables:
  SAST_DISABLED: "false"                    # Enable/disable SAST
  DEPENDENCY_SCANNING_DISABLED: "false"     # Enable/disable dependency scanning
  SECRET_DETECTION_DISABLED: "false"        # Enable/disable secret detection
  CONTAINER_SCANNING_DISABLED: "false"      # Enable/disable container scanning
  DAST_DISABLED: "false"                    # Enable/disable DAST
```

### Additional Configuration Options

**SAST:**
- `SAST_EXCLUDED_PATHS`: Comma-separated paths to exclude from scanning
- `SAST_EXCLUDED_ANALYZERS`: Disable specific analyzers

**Dependency Scanning:**
- `DS_EXCLUDED_PATHS`: Paths to exclude from dependency scanning
- `DS_STATIC_REACHABILITY_ENABLED`: Enable reachability analysis

**Secret Detection:**
- `SECRET_DETECTION_EXCLUDED_PATHS`: Paths to exclude
- `GIT_DEPTH`: Number of commits to scan (default: 100)

**DAST:**
- `DAST_FULL_SCAN_ENABLED`: Enable comprehensive scanning
- `DAST_BROWSER_SCAN`: Enable browser-based scanning for SPAs
- `DAST_API_SPECIFICATION`: URL to OpenAPI/Swagger specification

## Artifact Reports and Retention

All security scanning jobs generate JSON reports stored as pipeline artifacts:

- **Report Format:** GitLab Security Report format (JSON)
- **Retention Policy:** Artifacts expire based on project settings
- **Download:** Available from pipeline job artifacts
- **Integration:** Automatically parsed and displayed in GitLab UI

## Best Practices

1. **Review security findings in every merge request** before merging
2. **Address Critical and High severity vulnerabilities** immediately
3. **Create issues** for Medium and Low severity findings to track remediation
4. **Don't disable security scanners** unless absolutely necessary
5. **Keep dependencies updated** to reduce vulnerability exposure
6. **Use `.gitignore`** to prevent committing secrets
7. **Rotate secrets immediately** if detected by Secret Detection
8. **Test fixes** by running security scans on feature branches

## Troubleshooting

### Security job fails

- Check job logs for specific error messages
- Verify templates are properly included
- Ensure required variables are set correctly

### No vulnerabilities detected (but you expect some)

- Verify scanner is not disabled
- Check excluded paths configuration
- Review scanner coverage for your technology stack

### Too many false positives

- Use vulnerability dismissal feature with justification
- Configure scanner-specific exclusions
- Adjust severity thresholds if needed

## References

- [GitLab SAST Documentation](https://docs.gitlab.com/ee/user/application_security/sast/)
- [GitLab Dependency Scanning Documentation](https://docs.gitlab.com/ee/user/application_security/dependency_scanning/)
- [GitLab Secret Detection Documentation](https://docs.gitlab.com/user/application_security/secret_detection/)
- [GitLab Container Scanning Documentation](https://docs.gitlab.com/ee/user/application_security/container_scanning/)
- [GitLab DAST Documentation](https://docs.gitlab.com/ee/user/application_security/dast/)
