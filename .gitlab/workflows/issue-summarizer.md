# Issue Summarizer Workflow

## Purpose
This workflow template helps analyze and summarize GitLab issues using GitLab Duo Workflow.

## Variables to Configure
- `<issue_reference_id>`: The issue ID to analyze (e.g., #1, #2)
- `<project_path>`: Full project path

## Workflow Prompt Template

```yaml
Analyze and summarize the issue <issue_reference_id> in project <project_path>. 

Provide a comprehensive summary including:
1. Main objective and requirements
2. Key implementation tasks
3. Acceptance criteria
4. Priority and timeline
5. Dependencies and blockers
6. Recommended next steps

Make sure to access the complete issue content including description, comments, and metadata.
```

## Usage Instructions

1. Replace variables with actual values
2. Create a new issue with this prompt content
3. Use GitLab Duo Workflow in VS Code to execute
4. The agent will analyze the referenced issue and provide detailed summary

## Example Usage

For Issue #2 (Banana Shake Juice):
```
Analyze and summarize the issue #2 in project gitlab-learn-labs/ai-sandbox/samer-akkoub-demo-group/owasp-security-juice-shop-compliance.
```

For Issue #1 (Extreme Energy Drink):
```
Analyze and summarize the issue #1 in project gitlab-learn-labs/ai-sandbox/samer-akkoub-demo-group/owasp-security-juice-shop-compliance.
```
