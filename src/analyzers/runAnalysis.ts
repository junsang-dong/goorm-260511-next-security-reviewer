import { runPatternAnalysis } from "@/analyzers/patterns";
import { computeScore } from "@/analyzers/score";
import type { ReviewResult } from "@/types";
import type { SourceFile } from "@/utils/zipToFiles";

export function runSecurityReview(files: SourceFile[]): ReviewResult {
  const findings = runPatternAnalysis(files);
  const { score, riskLevel } = computeScore(findings);

  return {
    score,
    riskLevel,
    findings,
    analyzedAt: new Date().toISOString(),
    fileCount: files.length,
  };
}
