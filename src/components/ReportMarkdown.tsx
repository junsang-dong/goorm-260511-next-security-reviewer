import ReactMarkdown from "react-markdown";

type Props = {
  markdown: string;
  onDownload: () => void;
  disabled: boolean;
};

export function ReportMarkdown({ markdown, onDownload, disabled }: Props) {
  if (!markdown) {
    return null;
  }

  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900/30">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 px-6 py-4">
        <div>
          <h2 className="text-lg font-semibold text-white">리포트 (Markdown)</h2>
          <p className="mt-1 text-sm text-slate-500">다운로드하여 공유하거나 이슈에 붙여넣기</p>
        </div>
        <button
          type="button"
          disabled={disabled}
          onClick={onDownload}
          className="rounded-lg bg-sky-600 px-4 py-2 text-sm font-medium text-white shadow hover:bg-sky-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          .md 다운로드
        </button>
      </div>
      <div className="max-h-[480px] overflow-auto px-6 py-4 text-sm leading-relaxed text-slate-300 [&_code]:rounded [&_code]:bg-slate-950 [&_code]:px-1 [&_code]:text-sky-300 [&_h1]:mb-4 [&_h1]:text-xl [&_h1]:font-bold [&_h1]:text-white [&_h2]:mb-3 [&_h2]:mt-6 [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:text-slate-100 [&_li]:ml-4 [&_li]:list-disc [&_p]:mb-2 [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:bg-slate-950 [&_pre]:p-3 [&_pre]:text-xs">
        <ReactMarkdown>{markdown}</ReactMarkdown>
      </div>
    </section>
  );
}
