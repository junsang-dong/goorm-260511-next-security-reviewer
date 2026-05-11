export type SolutionSuggestion = {
  /** 한 줄 요약 (모범 대응 방향) */
  summary: string;
  /** 현재 코드 스타일·파일 종류에 대한 보조 설명 */
  contextNote?: string;
  before?: string;
  after?: string;
};

function nearLines(content: string, line: number, radius: number): string {
  const lines = content.split(/\r?\n/);
  const start = Math.max(0, line - 1 - radius);
  const end = Math.min(lines.length, line + radius);
  return lines.slice(start, end).join("\n").trimEnd();
}

function isViteConfig(path: string): boolean {
  return /vite\.config\.(t|j)s$/i.test(path);
}

export function buildSolutionSuggestion(
  ruleId: string,
  filePath: string,
  snippet: string,
  content: string,
  line: number,
): SolutionSuggestion | undefined {
  const lowerPath = filePath.toLowerCase();
  const ctx = nearLines(content, line, 4);

  switch (ruleId) {
    case "secret-openai":
      return {
        summary:
          "API 키를 저장소에서 제거하고, 빌드·런타임에만 주입되는 환경 변수로 교체합니다.",
        contextNote: "OpenAI 클라이언트는 기본적으로 `OPENAI_API_KEY` 환경 변수를 읽습니다.",
        before: snippet,
        after: `// .env (Git에 커밋하지 마세요)\nOPENAI_API_KEY=sk-...\n\n// 코드\nimport OpenAI from "openai";\nconst client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });`,
      };

    case "secret-generic":
      return {
        summary: "비밀값은 코드 대신 환경 변수·비밀 관리 서비스에서만 읽도록 바꿉니다.",
        before: snippet,
        after: `const apiKey = process.env.MY_API_KEY;\nif (!apiKey) throw new Error("MY_API_KEY is not set");`,
      };

    case "sql-concat":
      return {
        summary: "문자열 연결 대신 DB 드라이버의 파라미터 바인딩(플레이스홀더)을 사용합니다.",
        before: snippet,
        after: `const query = "SELECT * FROM users WHERE id = ?";\nawait db.query(query, [userId]);`,
      };

    case "dangerously-inner-html":
      return {
        summary:
          "HTML 문자열 삽입을 피하거나, DOMPurify 등으로 허용 태그만 남기고 정제합니다.",
        before: snippet,
        after: `import DOMPurify from "dompurify";\n\n<div\n  dangerouslySetInnerHTML={{\n    __html: DOMPurify.sanitize(untrustedHtml),\n  }}\n/>`,
      };

    case "eval-user":
      return {
        summary: "`eval`/`Function` 대신 JSON 파서·제한된 DSL·서버 측 검증 등 안전한 대안을 씁니다.",
        before: snippet,
        after: `const data = JSON.parse(userInput);`,
      };

    case "child-process":
      return {
        summary:
          "가능하면 `execFile`/`spawn`에 인자 배열을 넘기고, 쉘 해석을 끕니다. 사용자 입력은 화이트리스트 검증.",
        before: snippet,
        after: `import { execFile } from "node:child_process";\nawait new Promise<void>((resolve, reject) => {\n  execFile("/usr/bin/safe-binary", [arg1], { shell: false }, (err) =>\n    err ? reject(err) : resolve()\n  );\n});`,
      };

    case "ssrf-fetch":
      return {
        summary:
          "요청 URL을 허용 목록(스킴·호스트·경로)과 비교하고, 사설 IP·메타데이터 주소는 차단합니다.",
        before: snippet,
        after: `const allowed = new Set(["api.example.com"]);\nconst u = new URL(userProvided);\nif (u.protocol !== "https:" || !allowed.has(u.hostname)) {\n  throw new Error("URL not allowed");\n}\nawait fetch(u);`,
      };

    case "path-traversal":
      return {
        summary:
          "`path.join` 후 `path.resolve`로 기준 디렉터리 안에만 있는지 검증한 뒤 파일을 엽니다.",
        before: snippet,
        after: `import path from "node:path";\nconst base = path.resolve("safe-root");\nconst resolved = path.resolve(base, userSegment);\nif (!resolved.startsWith(base + path.sep)) {\n  throw new Error("Invalid path");\n}\nawait fs.promises.readFile(resolved, "utf8");`,
      };

    case "jwt-weak":
      return {
        summary: "짧거나 추측 가능한 시크릿 대신 256bit 이상 무작위 값을 환경 변수로 두세요.",
        before: snippet,
        after: `const secret = process.env.JWT_SECRET;\nif (!secret || secret.length < 32) {\n  throw new Error("JWT_SECRET must be set (>= 32 chars)");\n}`,
      };

    case "cors-wildcard": {
      if (/Access-Control-Allow-Origin\s*:\s*\*/i.test(ctx)) {
        return {
          summary:
            "응답 헤더에서 `*`를 제거하고, 신뢰하는 웹 앱 출처만 반영합니다. 쿠키를 쓰면 단일 Origin과 `Credentials` 설정이 필요합니다.",
          contextNote: "HTTP 헤더 수준 CORS 설정입니다.",
          before: `Access-Control-Allow-Origin: *`,
          after: `Access-Control-Allow-Origin: https://app.example.com\nAccess-Control-Allow-Credentials: true`,
        };
      }

      if (isViteConfig(filePath)) {
        return {
          summary:
            "`vite` 개발 서버 프록시는 브라우저 CORS와 별개입니다. API 서버에서 허용 Origin을 명시하고, 프록시에는 필요한 `target`만 지정합니다.",
          contextNote:
            "`origin: true`는 `cors` 패키지 등에서 흔합니다. `vite.config`의 `changeOrigin`은 프록시 Host 헤더용이라 CORS 완화와 다릅니다.",
          before: snippet,
          after: `// vite.config.ts — 예: 프록시만 사용\nexport default defineConfig({\n  server: {\n    proxy: {\n      "/api": {\n        target: process.env.VITE_API_ORIGIN ?? "http://127.0.0.1:8080",\n        changeOrigin: true,\n      },\n    },\n  },\n});\n\n// 실제 CORS는 백엔드에서:\n// Access-Control-Allow-Origin: https://localhost:5173`,
        };
      }

      if (
        lowerPath.includes("next.config") ||
        snippet.includes("headers") ||
        snippet.includes("async headers")
      ) {
        return {
          summary:
            "Next.js에서는 `next.config`의 헤더 또는 API 라우트에서 허용 Origin을 명시합니다.",
          before: snippet,
          after: `// next.config.mjs\nasync headers() {\n  return [\n    {\n      source: "/api/:path*",\n      headers: [\n        { key: "Access-Control-Allow-Origin", value: "https://your-app.example.com" },\n      ],\n    },\n  ];\n}`,
        };
      }

      return {
        summary:
          "`cors` 미들웨어 등에서 `origin: true`(모든 출처) 대신 허용 목록 배열을 넘깁니다.",
        contextNote: "Express·Fastify 등에서 동일한 패턴을 적용합니다.",
        before: `app.use(cors({ origin: true }));`,
        after: `const allowed = ["https://app.example.com", "http://localhost:5173"];\napp.use(\n  cors({\n    origin: (origin, cb) => {\n      if (!origin || allowed.includes(origin)) return cb(null, true);\n      return cb(new Error("Not allowed by CORS"));\n    },\n    credentials: true,\n  })\n);`,
      };
    }

    case "debug-mode":
      return {
        summary: "프로덕션 빌드에서는 디버그 플래그를 끄고, 민감 로그가 노출되지 않게 합니다.",
        before: snippet,
        after: `const debug = process.env.NODE_ENV !== "production";`,
      };

    default:
      return undefined;
  }
}
