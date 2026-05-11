import type { Finding, Severity } from "@/types";

const sevBadge: Record<Severity, string> = {
  low: "bg-slate-700 text-slate-200",
  medium: "bg-amber-900/60 text-amber-200",
  high: "bg-orange-900/60 text-orange-200",
  critical: "bg-red-900/60 text-red-200",
};

type Props = {
  findings: Finding[];
};

export function FindingsList({ findings }: Props) {
  if (findings.length === 0) {
    return (
      <section className="rounded-2xl border border-slate-800 bg-slate-900/30 p-8 text-center text-slate-500">
        탐지된 이슈가 없습니다. (규칙 기반 한계가 있으니 중요 코드는 수동 검토하세요.)
      </section>
    );
  }

  const sorted = [...findings].sort((a, b) => {
    const order: Severity[] = ["critical", "high", "medium", "low"];
    return order.indexOf(a.severity) - order.indexOf(b.severity);
  });

  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900/30">
      <div className="border-b border-slate-800 px-6 py-4">
        <h2 className="text-lg font-semibold text-white">취약점 목록</h2>
        <p className="mt-1 text-sm text-slate-500">
          OWASP 매핑 · 파일 위치 · 권장 조치 · 해결 방안 제안
        </p>
      </div>
      <ul className="divide-y divide-slate-800">
        {sorted.map((f) => (
          <li key={f.id} className="px-6 py-4 hover:bg-slate-900/50">
            <div className="flex flex-wrap items-start gap-2">
              <span
                className={`rounded-md px-2 py-0.5 text-xs font-semibold uppercase ${sevBadge[f.severity]}`}
              >
                {f.severity}
              </span>
              <h3 className="flex-1 font-medium text-slate-100">{f.title}</h3>
            </div>
            <p className="mt-2 font-mono text-xs text-sky-300/90">
              {f.file}:{f.line}
            </p>
            <p className="mt-1 text-sm text-slate-400">{f.owasp}</p>
            {f.snippet ? (
              <pre className="mt-3 max-h-24 overflow-auto rounded-lg bg-slate-950 p-3 font-mono text-xs text-slate-300">
                {f.snippet}
              </pre>
            ) : null}
            <p className="mt-3 text-sm text-slate-300">
              <span className="text-slate-500">권장: </span>
              {f.recommendation}
            </p>
            {f.solutionSuggestion ? (
              <div className="mt-4 rounded-xl border border-emerald-900/40 bg-emerald-950/20 p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-emerald-400/90">
                  해결 방안 제안
                </p>
                <p className="mt-2 text-sm leading-relaxed text-emerald-50/95">
                  {f.solutionSuggestion.summary}
                </p>
                {f.solutionSuggestion.contextNote ? (
                  <p className="mt-2 text-xs leading-relaxed text-slate-400">
                    {f.solutionSuggestion.contextNote}
                  </p>
                ) : null}
                {(f.solutionSuggestion.before || f.solutionSuggestion.after) && (
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    {f.solutionSuggestion.before ? (
                      <div>
                        <p className="mb-1 text-xs font-medium text-slate-500">현재 (참고)</p>
                        <pre className="max-h-40 overflow-auto rounded-lg bg-slate-950 p-3 font-mono text-xs text-rose-200/90">
                          {f.solutionSuggestion.before}
                        </pre>
                      </div>
                    ) : null}
                    {f.solutionSuggestion.after ? (
                      <div>
                        <p className="mb-1 text-xs font-medium text-slate-500">모범 예시</p>
                        <pre className="max-h-40 overflow-auto rounded-lg bg-slate-950 p-3 font-mono text-xs text-emerald-200/90">
                          {f.solutionSuggestion.after}
                        </pre>
                      </div>
                    ) : null}
                  </div>
                )}
              </div>
            ) : null}
          </li>
        ))}
      </ul>
    </section>
  );
}
