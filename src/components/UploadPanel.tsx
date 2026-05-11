import { useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { useReviewStore } from "@/store/reviewStore";

export function UploadPanel() {
  const analyzeZip = useReviewStore((s) => s.analyzeZip);
  const status = useReviewStore((s) => s.status);
  const reset = useReviewStore((s) => s.reset);

  const onDrop = useCallback(
    (accepted: File[]) => {
      const zip = accepted.find((f) => f.name.toLowerCase().endsWith(".zip"));
      if (zip) void analyzeZip(zip);
    },
    [analyzeZip],
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "application/zip": [".zip"] },
    maxFiles: 1,
    disabled: status === "reading" || status === "analyzing",
  });

  const busy = status === "reading" || status === "analyzing";

  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6 shadow-xl backdrop-blur">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-white">프로젝트 업로드</h2>
          <p className="mt-1 text-sm text-slate-400">
            ZIP 파일을 끌어다 놓거나 선택하세요. (로컬에서만 분석됩니다)
          </p>
        </div>
        <button
          type="button"
          onClick={reset}
          className="rounded-lg border border-slate-700 px-3 py-1.5 text-sm text-slate-300 transition hover:border-slate-500 hover:text-white"
        >
          초기화
        </button>
      </div>

      <div
        {...getRootProps()}
        className={`flex min-h-[140px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-10 transition ${
          isDragActive
            ? "border-sky-400 bg-sky-950/30"
            : "border-slate-700 bg-slate-950/40 hover:border-slate-500"
        } ${busy ? "pointer-events-none opacity-60" : ""}`}
      >
        <input {...getInputProps()} />
        {busy ? (
          <p className="text-slate-300">
            {status === "reading" ? "ZIP 읽는 중…" : "보안 분석 중…"}
          </p>
        ) : (
          <>
            <p className="font-medium text-slate-200">ZIP을 여기에 놓으세요</p>
            <p className="mt-2 text-sm text-slate-500">또는 클릭하여 파일 선택</p>
          </>
        )}
      </div>
    </section>
  );
}
