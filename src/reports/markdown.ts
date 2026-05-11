import type { ReviewResult } from "@/types";

export function reviewToMarkdown(result: ReviewResult): string {
  const bySev = (s: string) => result.findings.filter((f) => f.severity === s).length;

  const lines: string[] = [
    "# Security Review Report",
    "",
    "## Summary",
    "",
    `- **Security Score:** ${result.score} / 100`,
    `- **Risk Level:** ${result.riskLevel}`,
    `- **Files analyzed:** ${result.fileCount}`,
    `- **Total findings:** ${result.findings.length}`,
    `- Critical: ${bySev("critical")} | High: ${bySev("high")} | Medium: ${bySev("medium")} | Low: ${bySev("low")}`,
    "",
    `*Generated at ${result.analyzedAt}*`,
    "",
    "---",
    "",
  ];

  result.findings.forEach((f, i) => {
    lines.push(
      `## Finding #${i + 1}: ${f.title}`,
      "",
      "### Severity",
      "",
      f.severity.toUpperCase(),
      "",
      "### OWASP mapping",
      "",
      f.owasp,
      "",
      "### File",
      "",
      `\`${f.file}:${f.line}\``,
      "",
      "### Evidence",
      "",
      "```",
      f.snippet,
      "```",
      "",
      "### Recommendation",
      "",
      f.recommendation,
      "",
      "---",
      "",
    );
  });

  if (result.findings.length === 0) {
    lines.push("## Findings", "", "패턴 기준 취약점이 탐지되지 않았습니다. (정적 규칙 한계 있음)", "");
  }

  return lines.join("\n");
}
