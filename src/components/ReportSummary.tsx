import type { RiskLevel } from "@/types";

const riskColors: Record<RiskLevel, string> = {
  LOW: "text-emerald-400 bg-emerald-950/50 border-emerald-800",
  MEDIUM: "text-amber-400 bg-amber-950/50 border-amber-800",
  HIGH: "text-orange-400 bg-orange-950/50 border-orange-800",
  CRITICAL: "text-red-400 bg-red-950/50 border-red-900",
};

type Props = {
  score: number;
  riskLevel: RiskLevel;
  fileCount: number;
  findingCount: number;
  fileName: string | null;
};

export function ReportSummary({
  score,
  riskLevel,
  fileCount,
  findingCount,
  fileName,
}: Props) {
  const scoreColor =
    score >= 80 ? "text-emerald-400" : score >= 60 ? "text-amber-400" : "text-red-400";

  return (
    <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-4">
        <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
          Security Score
        </p>
        <p className={`mt-2 text-3xl font-bold tabular-nums ${scoreColor}`}>{score}</p>
        <p className="mt-1 text-xs text-slate-500">100에 가까울수록 양호</p>
      </div>
      <div
        className={`rounded-xl border p-4 ${riskColors[riskLevel] ?? riskColors.LOW}`}
      >
        <p className="text-xs font-medium uppercase tracking-wide opacity-80">
          Risk Level
        </p>
        <p className="mt-2 text-2xl font-bold">{riskLevel}</p>
      </div>
      <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-4">
        <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
          분석 파일
        </p>
        <p className="mt-2 text-2xl font-bold text-white tabular-nums">{fileCount}</p>
        {fileName ? (
          <p className="mt-1 truncate text-xs text-slate-500" title={fileName}>
            {fileName}
          </p>
        ) : null}
      </div>
      <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-4">
        <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
          탐지 건수
        </p>
        <p className="mt-2 text-2xl font-bold text-white tabular-nums">{findingCount}</p>
        <p className="mt-1 text-xs text-slate-500">정적 패턴 기준</p>
      </div>
    </section>
  );
}
