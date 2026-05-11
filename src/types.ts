import type { SolutionSuggestion } from "@/analyzers/solutionSuggestions";

export type Severity = "low" | "medium" | "high" | "critical";

export type Finding = {
  id: string;
  title: string;
  severity: Severity;
  owasp: string;
  cwe?: string;
  file: string;
  line: number;
  snippet: string;
  recommendation: string;
  solutionSuggestion?: SolutionSuggestion;
};

export type RiskLevel = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

export type ReviewResult = {
  score: number;
  riskLevel: RiskLevel;
  findings: Finding[];
  analyzedAt: string;
  fileCount: number;
};
