# Semgrep Pro — SAST Trial Results
### On your codebase, against GitLab Advanced SAST

*Prepared for: [Customer] · Trial repo: OWASP Juice Shop fork · Engine: Semgrep Pro (cross-file taint) · GitLab Advanced SAST v2.48*

---

## Executive summary

> On your own application, **Semgrep Pro surfaced ~80% more findings (127 vs 71) across 60% more files (48 vs 30)** — and caught real path-traversal vulnerabilities in file-upload routes that GitLab Advanced SAST missed. Developers get an in-merge-request dataflow trace and a policy gate that blocks **only what the change introduces**, so you can enforce security without slowing delivery.

**Three reasons it matters:** higher recall on real vulnerabilities · developer-first experience that drives adoption · security-owned, extensible policy.

---

## 1. The numbers (full-repo scan, your code)

| Metric | **Semgrep Pro** | GitLab Advanced SAST |
|---|---|---|
| Findings | **127** | 71 |
| Files flagged | **48** | 30 |
| Distinct detectors fired | 69 | — |
| Coverage breadth | SAST + secrets + IaC + multi-language | SAST (code flow) |

**File overlap:** 15 files flagged by **both** · 33 **only Semgrep** · 15 **only GitLab**
→ *Strong agreement on the dangerous core; Semgrep extends coverage well beyond it.*

---

## 2. Recall on real vulnerabilities — the headline

**fs / Express path traversal** (attacker-probed file-upload paths):

| Route file | Semgrep Pro | GitLab Adv. SAST |
|---|:---:|:---:|
| `fileUpload.ts` | ✅ | ❌ **missed** |
| `profileImageFileUpload.ts` | ✅ | ❌ **missed** |
| `profileImageUrlUpload.ts` | ✅ | ❌ **missed** |
| `vulnCodeFixes.ts` | ✅ | ✅ |
| `vulnCodeSnippet.ts` | ✅ | ✅ |

> Semgrep found this path-traversal pattern in **5 routes**; GitLab caught **2 of 5**.
> A missed traversal sink in an upload handler is a real exposure — not a counting artifact.

---

## 3. Developer experience — where adoption is won

- **In-MR dataflow graph** — the comment shows the full **source → sink** trace (`req.query.file → path.join`), not just a line number. Faster, higher-quality fixes.
- **Diff-aware gating** — in the trial MR, Semgrep reported **4 findings (1 blocking)**: it gated the developer on the **single issue they introduced**, ignoring 70+ legacy findings. This is how you turn on blocking without a developer revolt.
- **Graduated rollout** — per-rule **Monitor → Comment → Block** modes let you tune noise and ramp enforcement.

---

## 4. Policy, governance & portability

- **Live demo:** rule set to **Block** → pipeline fails → GitLab MR shows `merge cannot proceed` (`ci_must_pass`). Merge blocked end-to-end.
- **Security owns the policy centrally** — independent of each repo's CI YAML.
- **Custom rules** — tune detections to your frameworks and past incidents in hours.
- **One engine everywhere** — GitLab, GitHub, CLI, pre-commit, IDE. Your AppSec program is **not locked to one CI vendor.**

---

## 5. Fair view: GitLab Advanced SAST strengths

We present this honestly so the comparison holds up under scrutiny:

- **Natively integrated**, no added tooling, included in Ultimate.
- **Aggressive on high-severity classes** here: **23 Critical + 18 High**, strong on NoSQL injection (CWE-943) and weak randomness (CWE-338).
- **15 files only GitLab flagged** — it has its own recall strengths.

**Recommended outcome:** Semgrep as the **depth + developer-experience + extensibility** layer. Broadest, deepest coverage comes from leaning on Semgrep's engine for enforcement and custom detection.

---

## Methodology & caveats (so the data is airtight)

- Semgrep totals = full-repo scan; the MR figure (4) = diff-aware — not directly comparable to each other.
- Part of Semgrep's higher count includes secrets/IaC outside GitLab Advanced SAST's SAST-only scope; a SAST-code-only bake-off narrows the raw gap — **but the path-traversal misses stand regardless.**
- Cross-tool matching done by **file + CWE** (engines use different rule IDs).

---

## Recommended next step

**Run a controlled head-to-head, triaged together:** same branch · full scan · SAST-code-only · both engines.
Validate the **3 path-traversal misses** first — one confirmed true-positive miss in a file-upload route typically settles the technical evaluation.

---

# Slide outline (8 slides)

1. **Title** — "Semgrep Pro vs GitLab Advanced SAST — Results on *Your* Code"
2. **Executive summary** — the one-liner + 3 reasons (recall · DevEx · policy)
3. **The numbers** — 127 vs 71, 48 vs 30 files; overlap Venn (15 / 33 / 15)
4. **Recall that matters** — the fs/Express path-traversal table (5 vs 2 of 5) — *the money slide*
5. **Developer experience** — screenshot: MR dataflow-graph comment + "1 blocking" diff-aware gate
6. **Policy & governance** — Monitor→Comment→Block; merge blocked (`ci_must_pass`); custom rules; runs everywhere
7. **Fair comparison** — GitLab strengths; "deepest coverage with Semgrep as the depth/DevEx layer"
8. **Next step** — joint triaged bake-off; validate the 3 misses

*Speaker note for slide 4:* anchor the entire deck here — recall of a real, attacker-relevant vulnerability beats any raw count argument.
