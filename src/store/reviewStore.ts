import { runSecurityReview } from "@/analyzers/runAnalysis";
import { reviewToMarkdown } from "@/reports/markdown";
import type { ReviewResult } from "@/types";
import { zipToSourceFiles } from "@/utils/zipToFiles";
import { create } from "zustand";

type Status = "idle" | "reading" | "analyzing" | "done" | "error";

type ReviewState = {
  status: Status;
  error: string | null;
  result: ReviewResult | null;
  markdown: string;
  lastFileName: string | null;
  analyzeZip: (file: File) => Promise<void>;
  reset: () => void;
};

export const useReviewStore = create<ReviewState>((set) => ({
  status: "idle",
  error: null,
  result: null,
  markdown: "",
  lastFileName: null,

  reset: () =>
    set({
      status: "idle",
      error: null,
      result: null,
      markdown: "",
      lastFileName: null,
    }),

  analyzeZip: async (file: File) => {
    set({ status: "reading", error: null, lastFileName: file.name });
    try {
      const files = await zipToSourceFiles(file);
      if (files.length === 0) {
        set({
          status: "error",
          error: "ZIP에서 분석 가능한 텍스트 파일을 찾지 못했습니다.",
        });
        return;
      }
      set({ status: "analyzing" });
      const result = runSecurityReview(files);
      const markdown = reviewToMarkdown(result);
      set({ status: "done", result, markdown, error: null });
    } catch (e) {
      const msg = e instanceof Error ? e.message : "알 수 없는 오류";
      set({ status: "error", error: msg });
    }
  },
}));
