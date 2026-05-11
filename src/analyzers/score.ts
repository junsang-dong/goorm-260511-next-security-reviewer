import type { Finding, RiskLevel } from "@/types";

const SEVERITY_WEIGHT: Record<Finding["severity"], number> = {
  low: 2,
  medium: 4,
  high: 7,
  critical: 10,
};

export function computeScore(findings: Finding[]): { score: number; riskLevel: RiskLevel } {
  if (findings.length === 0) {
    return { score: 100, riskLevel: "LOW" };
  }

  let penalty = 0;
  for (const f of findings) {
    penalty += SEVERITY_WEIGHT[f.severity];
  }

  const raw = 100 - Math.min(100, penalty * 3);
  const score = Math.max(0, Math.round(raw));

  const hasCritical = findings.some((f) => f.severity === "critical");
  const hasHigh = findings.some((f) => f.severity === "high");
  const hasMedium = findings.some((f) => f.severity === "medium");

  let riskLevel: RiskLevel = "LOW";
  if (hasCritical) riskLevel = "CRITICAL";
  else if (hasHigh && score < 50) riskLevel = "HIGH";
  else if (hasHigh || score < 65) riskLevel = "HIGH";
  else if (hasMedium || score < 80) riskLevel = "MEDIUM";

  return { score, riskLevel };
}
