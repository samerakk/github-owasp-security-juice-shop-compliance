# Epic Summarizer Workflow

## Purpose
This workflow template helps analyze and summarize GitLab epics using GitLab Duo Workflow.

## Variables to Configure
- `<epic_reference_id>`: The epic ID to analyze (e.g., &1, &2)
- `<group_path>`: Full group path

## Workflow Prompt Template

```yaml
Analyze and summarize the epic <epic_reference_id> in group <group_path>. 

Provide a comprehensive epic summary including:
1. Epic objective and strategic goals
2. Child issues and their status
3. Overall progress and completion percentage
4. Key milestones and deliverables
5. Timeline and dependencies
6. Risks and blockers
7. Recommended actions for epic completion

Make sure to access the complete epic content including description, child issues, comments, and metadata.
```

## Usage Instructions

1. Replace variables with actual values
2. Create a new issue with this prompt content
3. Use GitLab Duo Workflow in VS Code to execute
4. The agent will analyze the referenced epic and provide detailed summary

## Example Usage

For Epic &1 in group:
```
Analyze and summarize the epic &1 in group gitlab-learn-labs/ai-sandbox/samer-akkoub-demo-group.
```
