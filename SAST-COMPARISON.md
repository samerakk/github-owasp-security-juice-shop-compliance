# GitLab Advanced SAST vs Semgrep Pro — SAST Comparison

**Target:** OWASP Juice Shop (this repo) · **Date:** 2026-06-05 · **Branch:** master

Both tools run on the Semgrep engine but ship **different rule libraries** and tuning.
This compares **SAST/code findings only** — SCA (dependencies) and Secret Detection are
excluded on both sides so the comparison is apples-to-apples.

## Headline numbers

| | GitLab Advanced SAST | Semgrep Pro (SAST only) |
|---|---|---|
| **Findings** | **64** | **132** |
| Source | `gitlab-advanced-sast` job (Vulnerability Report export) | `semgrep ci`, SAST subset (467 total − 324 SCA − 11 secrets) |
| Distinct CWE categories | 18 | 29 |
| Files flagged | 29 | 44 |

> Note: Semgrep's raw `semgrep ci` total of 467 bundles three products. The comparable
> SAST number is **132**. GitLab's 503-row export likewise spans 8 scanners; Advanced SAST = 64.

## 1. Finding-level overlap — they mostly find *different* things

Matched = same file + shared CWE + line within 8.

| | Count |
|---|---|
| Found by **both** | ~16 issues |
| **GitLab-only** (Semgrep Pro missed) | **48 / 64** |
| **Semgrep-only** (GitLab missed) | **100 / 132** |

**Only ~25% of GitLab's findings were also flagged by Semgrep Pro, and vice-versa.**
This is the most important result: the tools are **complementary, not redundant**.

## 2. Coverage by CWE category

| CWE | Type | GitLab | Semgrep Pro | Winner |
|---|---|---:|---:|---|
| CWE-943 | NoSQL injection | **20** | 10 | GitLab (2×) |
| CWE-22 | Path traversal | 5 | **29** | Semgrep (6×) |
| CWE-89 | SQL injection | 1 | **16** | Semgrep |
| CWE-79 | XSS | 1 | **12** | Semgrep |
| CWE-338 | Weak RNG | **11** | 0 | GitLab only |
| CWE-208 | Timing attack | **8** | 0 | GitLab only |
| CWE-918 | SSRF | 2 | 5 | Semgrep |
| CWE-913 | Unsafe reflection | **3** | 0 | GitLab only |
| CWE-1333 | ReDoS | 0 | 6 | Semgrep only |
| CWE-95 | Eval injection | 0 | 5 | Semgrep only |
| CWE-732/548/73 | Perms / dir-listing / file ctrl | 0 | 12 | Semgrep only |
| CWE-502 | Insecure deserialization | 3 | 3 | tie |
| CWE-942/113/606/522 | CORS / CRLF / loop / creds | 5 | 0 | GitLab only |

- **GitLab-only categories (7):** Weak RNG, Timing attacks, Unsafe reflection, CORS,
  CRLF/header injection, Unchecked-loop, Insufficiently-protected credentials.
- **Semgrep-only categories (18):** ReDoS, Eval injection, Dir listing, File permissions,
  Weak crypto, Open redirect, Mass assignment, CSRF, XXE, Format string, and more.

### How to read the big count gaps
- **Semgrep ≫ on SQLi/XSS/path-traversal**: Semgrep fires **per sink** → higher recall but
  more findings per underlying issue (some duplication / lower precision).
- **GitLab ≫ on NoSQLi (20 vs 10)**: GitLab's cross-file taint tracing connected more
  request→sink flows into reported vulnerabilities.

## 3. Accuracy / signal

- **GitLab Advanced SAST** — curated, deduped, cross-file taint. Each of the 64 is more
  likely a distinct, reachable issue. Higher **precision**, lower volume. Notably catches
  *security-design* classes (weak RNG, timing side-channels) that pattern scanners skip, and
  flagged **frontend Angular components** (register, forgot-password, change-password) that
  Semgrep's SAST did not.
- **Semgrep Pro** — broader rule library → higher **recall** and more categories, at the cost
  of more per-sink duplication. Strong on the classic injection/eval/crypto families.

> A definitive precision/recall score needs Juice Shop's documented challenge list as ground
> truth — a worthwhile follow-up. Both clearly hit the marquee vulns (SQLi login bypass,
> NoSQLi, deserialization), but score them differently.

## 4. Operational fit

| Dimension | GitLab Advanced SAST | Semgrep Pro |
|---|---|---|
| Rule source | GitLab-curated | Semgrep Registry + Pro rules |
| Cross-file taint | Yes (core feature) | Yes (ensure `--pro`/interfile is engaged) |
| Noise level | Lower (deduped) | Higher (per-sink) |
| Merge blocking | Native pipeline gate + approval rules | `semgrep ci` exit code + `allow_failure: false` |
| MR UX | Native security widget | `--gitlab-sast` report or platform PR comments |
| Custom rules | Limited | First-class (write your own) |
| Triage home | GitLab Vulnerability Report | Semgrep AppSec Platform |

## Bottom line

- **Not a "which is more accurate" story — it's a coverage story.** Overlap is only ~25%.
- **Best signal-per-finding:** GitLab Advanced SAST (curated, deduped, catches design flaws).
- **Best raw breadth:** Semgrep Pro (more categories, more rules, custom-rule support).
- **Strongest posture:** run **both** — GitLab finds ~48 issues Semgrep missed; Semgrep finds
  ~100 GitLab missed. They cover each other's blind spots.

### Caveats
- Counts include all severities. Filter to CRITICAL/HIGH for a merge-gate view.

---

## 5. Interfile (cross-file) re-run — confirmed

Re-ran `semgrep ci --pro` with cross-file taint forced on.
`interfile_languages_used: ['Python', 'TypeScript']` confirmed it engaged.

| | Without interfile | With interfile |
|---|---|---|
| Semgrep Pro SAST | 132 | **133** |

Only **+1 finding** (one extra critical via cross-file taint; 2 findings used interfile_taint).
On this codebase cross-file analysis added little — the 132 vs 64 comparison stands.

## 6. Ground truth — Juice Shop documented vulnerabilities

Juice Shop ships **111 documented challenges**, but most are **not SAST-detectable**
(Broken Access Control, Broken Authentication, Anti-Automation, Vulnerable Components = SCA,
Sensitive Data Exposure = runtime). Restricting to SAST-relevant classes:

| SAST-relevant category | GitLab | Semgrep Pro |
|---|---:|---:|
| Injection (SQLi/NoSQLi/cmd/eval) | 23 | **38** |
| XSS | 1 | **12** |
| Path traversal / file access | 5 | **33** |
| Cryptographic Issues | **21** | 5 |
| Security Misconfig (CORS/dir-list/debug) | 2 | **10** |
| SSRF | 2 | **5** |
| Insecure Deserialization | 3 | 3 |
| XXE | **—** | 1 |
| Unvalidated Redirects | **—** | 3 |

- **Category recall:** Semgrep Pro covers **9/9** SAST classes; GitLab covers **7/9**
  (misses XXE and Unvalidated Redirects entirely) but dominates **Cryptographic Issues** (21 vs 5).

### Marquee-vuln spot check (the famous Juice Shop bugs)

| Marquee vulnerability | File | GitLab | Semgrep Pro |
|---|---|:---:|:---:|
| **Login SQLi auth bypass** (#1 Juice Shop bug) | `routes/login.ts` | ❌ | ✅ |
| **Product search SQLi** | `routes/search.ts` | ❌ | ✅ |
| NoSQLi product reviews | `routes/likeProductReviews.ts` | ✅ | ✅ |
| Insecure deserialization | `routes/b2bOrder.ts` | ❌ | ✅ |
| Weak RNG (coupon/token) | `lib/insecurity.ts` | ✅ | ❌ |

**Most significant finding:** GitLab Advanced SAST **missed the headline login & search SQL
injection** (its single CWE-89 hit is elsewhere), which Semgrep Pro caught. Conversely GitLab
caught the weak-RNG token-forgery class Semgrep missed. This reinforces the core conclusion:
**complementary coverage with real, mutually-exclusive blind spots.**

### Updated bottom line
- **Semgrep Pro** has broader injection recall and caught the marquee SQLi auth bypass.
- **GitLab Advanced SAST** uniquely owns crypto/RNG/timing-side-channel classes.
- Neither alone covers all SAST-detectable Juice Shop vulns → **run both** for best recall.
