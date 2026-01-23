# Security Advisory Template

## Advisory Information

**Advisory ID:** [ADVISORY-YYYY-NNN]
**Publication Date:** [YYYY-MM-DD]
**Last Updated:** [YYYY-MM-DD]
**Severity:** [Critical/High/Medium/Low]
**CVSS Score:** [X.X]

## Executive Summary

[Brief, non-technical summary of the security issue and its impact]

## Affected Products

| Product | Affected Versions | Fixed Version | Status |
|---------|------------------|---------------|--------|
| [Product Name] | [Version range] | [Fixed version] | [Status] |

## Vulnerability Description

### Technical Summary
[Detailed technical description of the vulnerability]

### Attack Scenario
[Description of how an attacker might exploit this vulnerability]

### OWASP Classification
- **OWASP Top 10:** [Category]
- **CWE ID:** [CWE-XXX]
- **CVE ID:** [CVE-YYYY-NNNN] (if assigned)

## Impact Assessment

### Risk Level
- **Confidentiality:** [High/Medium/Low]
- **Integrity:** [High/Medium/Low]
- **Availability:** [High/Medium/Low]

### Potential Impact
- [ ] Data breach
- [ ] Unauthorized access
- [ ] Service disruption
- [ ] Code execution
- [ ] Privilege escalation
- [ ] Information disclosure

### Business Impact
[Description of potential business consequences]

## Solution and Recommendations

### Immediate Actions Required
1. **[Action 1]** - [Description and urgency]
2. **[Action 2]** - [Description and urgency]
3. **[Action 3]** - [Description and urgency]

### Upgrade Instructions
```bash
# Example upgrade commands
[Upgrade steps]
```

### Configuration Changes
```yaml
# Required configuration updates
[Configuration examples]
```

### Verification Steps
1. [Step to verify fix is applied]
2. [Step to verify system is secure]
3. [Step to verify functionality]

## Workarounds

### Temporary Mitigation
[If immediate fix is not available, provide temporary solutions]

```bash
# Example workaround commands
[Workaround steps]
```

**Note:** Workarounds are temporary measures and should be replaced with permanent fixes as soon as possible.

## Detection and Monitoring

### Indicators of Compromise (IoCs)
- [Log patterns to look for]
- [Network signatures]
- [File system changes]

### Monitoring Recommendations
```yaml
# Example monitoring configuration
[Monitoring setup]
```

### Log Analysis
```bash
# Commands to check for exploitation attempts
[Log analysis commands]
```

## Additional Security Measures

### Defense in Depth
1. **Network Security:** [Recommendations]
2. **Access Controls:** [Recommendations]
3. **Monitoring:** [Recommendations]
4. **Incident Response:** [Recommendations]

### Security Best Practices
- [Best practice 1]
- [Best practice 2]
- [Best practice 3]

## Frequently Asked Questions

### Q: [Common question 1]
**A:** [Answer]

### Q: [Common question 2]
**A:** [Answer]

### Q: [Common question 3]
**A:** [Answer]

## Timeline

| Date | Milestone |
|------|----------|
| YYYY-MM-DD | Vulnerability reported |
| YYYY-MM-DD | Vulnerability confirmed |
| YYYY-MM-DD | Fix developed |
| YYYY-MM-DD | Fix tested |
| YYYY-MM-DD | Security advisory published |
| YYYY-MM-DD | Fix released |

## Contact Information

### Security Team
- **Email:** [security@organization.com]
- **PGP Key:** [Key ID or link]
- **Response Time:** [Expected response time]

### Support
- **Technical Support:** [support@organization.com]
- **Documentation:** [Link to documentation]
- **Community:** [Link to community forums]

## References and Resources

### External References
- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [CWE-XXX](https://cwe.mitre.org/data/definitions/XXX.html)
- [CVE-YYYY-NNNN](https://cve.mitre.org/cgi-bin/cvename.cgi?name=CVE-YYYY-NNNN)

### Internal Documentation
- [Link to internal security procedures]
- [Link to incident response plan]
- [Link to security architecture documentation]

### Tools and Utilities
- [Security scanning tools]
- [Vulnerability assessment tools]
- [Monitoring solutions]

## Acknowledgments

**Discovered by:** [Researcher/Organization]
**Coordinated by:** [Security team member]
**Special thanks to:** [Contributors]

---

**Document Classification:** [Public/Internal/Confidential]
**Document Version:** 1.0
**Next Review Date:** [YYYY-MM-DD]
**Approved by:** [Security Officer]
**Distribution:** [Distribution list]
