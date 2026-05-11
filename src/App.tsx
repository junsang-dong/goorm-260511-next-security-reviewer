import { FindingsList } from "@/components/FindingsList";
import { ReportMarkdown } from "@/components/ReportMarkdown";
import { ReportSummary } from "@/components/ReportSummary";
import { UploadPanel } from "@/components/UploadPanel";
import { useReviewStore } from "@/store/reviewStore";

function downloadText(filename: string, content: string) {
  const blob = new Blob([content], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function App() {
  const status = useReviewStore((s) => s.status);
  const error = useReviewStore((s) => s.error);
  const result = useReviewStore((s) => s.result);
  const markdown = useReviewStore((s) => s.markdown);
  const lastFileName = useReviewStore((s) => s.lastFileName);

  const baseName = lastFileName?.replace(/\.zip$/i, "") ?? "security-review";

  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-800 bg-slate-950/80 backdrop-blur">
        <div className="mx-auto flex max-w-5xl flex-col gap-2 px-4 py-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-widest text-sky-400">
              MVP
            </p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight text-white">
              Next Security Reviewer
            </h1>
            <p className="mt-2 max-w-xl text-slate-400">
              ZIP 업로드 후 정적 패턴으로 시크릿·인젝션·설정 오류 등을 빠르게 스캔합니다.
            </p>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-8 px-4 py-10">
        <UploadPanel />

        {error ? (
          <div
            role="alert"
            className="rounded-xl border border-red-900 bg-red-950/40 px-4 py-3 text-red-200"
          >
            {error}
          </div>
        ) : null}

        {result ? (
          <>
            <ReportSummary
              score={result.score}
              riskLevel={result.riskLevel}
              fileCount={result.fileCount}
              findingCount={result.findings.length}
              fileName={lastFileName}
            />
            <FindingsList findings={result.findings} />
            <ReportMarkdown
              markdown={markdown}
              disabled={status !== "done"}
              onDownload={() => downloadText(`${baseName}-report.md`, markdown)}
            />
          </>
        ) : null}
      </main>

      <footer className="border-t border-slate-900 py-8 text-center text-xs text-slate-600">
        클라이언트 전용 MVP · 민감한 저장소는 오프라인에서 사용하세요
      </footer>
    </div>
  );
}
