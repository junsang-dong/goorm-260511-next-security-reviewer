import { buildSolutionSuggestion } from "@/analyzers/solutionSuggestions";
import type { Finding, Severity } from "@/types";

type Rule = {
  id: string;
  title: string;
  severity: Severity;
  owasp: string;
  cwe?: string;
  recommendation: string;
  regex: RegExp;
};

const rules: Rule[] = [
  {
    id: "secret-openai",
    title: "OpenAI API 키 형태 하드코딩",
    severity: "critical",
    owasp: "A02 Cryptographic Failures",
    cwe: "CWE-798",
    recommendation:
      "환경 변수나 비밀 관리자(Vault, Doppler 등)로 옮기고 코드에서 제거하세요.",
    regex: /sk-[a-zA-Z0-9]{20,}/g,
  },
  {
    id: "secret-generic",
    title: "API Key / Secret 패턴 의심",
    severity: "high",
    owasp: "A02 Cryptographic Failures",
    cwe: "CWE-798",
    recommendation:
      "하드코딩된 자격 증명을 제거하고 런타임 시크릿으로 교체하세요.",
    regex:
      /(?:api[_-]?key|apikey|secret[_-]?key|password|passwd|token)\s*[=:]\s*['"][^'"]{8,}['"]/gi,
  },
  {
    id: "sql-concat",
    title: "SQL 문자열 연결 (Injection 위험)",
    severity: "high",
    owasp: "A03 Injection",
    cwe: "CWE-89",
    recommendation: "파라미터 바인딩(Prepared Statement)을 사용하세요.",
    regex: /(?:SELECT|INSERT|UPDATE|DELETE)[^;]*\+\s*(?:req\.|params|body|query|input)/gi,
  },
  {
    id: "dangerously-inner-html",
    title: "dangerouslySetInnerHTML (XSS 위험)",
    severity: "high",
    owasp: "A03 Injection",
    cwe: "CWE-79",
    recommendation:
      "사용자 입력을 HTML에 넣지 말고, DOMPurify 등으로 정제하거나 텍스트 노드만 사용하세요.",
    regex: /dangerouslySetInnerHTML\s*:/g,
  },
  {
    id: "eval-user",
    title: "eval / Function으로 동적 코드 실행",
    severity: "critical",
    owasp: "A03 Injection",
    cwe: "CWE-94",
    recommendation:
      "eval, new Function 사용을 제거하고 안전한 파서나 화이트리스트 기반 처리로 바꾸세요.",
    regex: /\beval\s*\(|new\s+Function\s*\(/g,
  },
  {
    id: "child-process",
    title: "child_process / os.system (Command Injection 위험)",
    severity: "high",
    owasp: "A03 Injection",
    cwe: "CWE-78",
    recommendation:
      "쉘을 거치지 않는 execFile/spawn 옵션을 쓰고, 인자는 화이트리스트 검증하세요.",
    regex:
      /(?:child_process\.(?:exec|execSync)|os\.system|subprocess\.(?:run|call|Popen)|Runtime\.getRuntime\(\)\.exec)/g,
  },
  {
    id: "ssrf-fetch",
    title: "사용자 입력 기반 외부 요청 (SSRF 의심)",
    severity: "medium",
    owasp: "A10 SSRF",
    cwe: "CWE-918",
    recommendation:
      "URL을 허용 목록으로 제한하고, 내부 IP/메타데이터 엔드포인트 접근을 차단하세요.",
    regex:
      /(?:fetch|axios\.(?:get|post)|requests\.(?:get|post)|http\.(?:get|request))\s*\(\s*(?:req\.|params|body|query|input)/gi,
  },
  {
    id: "path-traversal",
    title: "사용자 입력 경로로 파일 접근 (Path Traversal)",
    severity: "high",
    owasp: "A01 Broken Access Control",
    cwe: "CWE-22",
    recommendation:
      "경로를 정규화하고 애플리케이션 루트 밖으로 나가지 않도록 검증하세요.",
    regex:
      /(?:fs\.readFile|fs\.readFileSync|open\s*\(|Path\()\s*\([^)]*(?:req\.|params|body|query|user)/gi,
  },
  {
    id: "jwt-weak",
    title: "JWT secret 기본값/약한 문자열",
    severity: "high",
    owasp: "A07 Identification and Authentication Failures",
    cwe: "CWE-521",
    recommendation: "충분히 긴 무작위 시크릿을 환경 변수로 두고 로테이션 정책을 세우세요.",
    regex:
      /(?:jwt\.sign|JwtModule\.register|secret|JWT_SECRET)\s*[=:(][^)\n]*['"](?:secret|changeme|password|test|dev|12345)['"]/gi,
  },
  {
    id: "cors-wildcard",
    title: "CORS origin 와일드카드",
    severity: "medium",
    owasp: "A05 Security Misconfiguration",
    cwe: "CWE-942",
    recommendation: "특정 출처만 허용하고 credentials와 함께 *를 쓰지 마세요.",
    regex:
      /Access-Control-Allow-Origin['"]\s*:\s*['"]\*['"]|(?<![a-zA-Z])origin\s*:\s*true\b/gi,
  },
  {
    id: "debug-mode",
    title: "디버그/개발 모드가 프로덕션 설정에 노출",
    severity: "low",
    owasp: "A05 Security Misconfiguration",
    recommendation: "프로덕션에서는 debug=false, NODE_ENV=production을 보장하세요.",
    regex: /DEBUG\s*=\s*true|debug:\s*true/gi,
  },
];

function lineNumber(content: string, index: number): number {
  return content.slice(0, index).split(/\r?\n/).length;
}

function lineSnippet(content: string, line: number): string {
  const lines = content.split(/\r?\n/);
  const idx = Math.max(0, line - 1);
  return (lines[idx] ?? "").trim().slice(0, 200);
}

let ruleMatchId = 0;

export function runPatternAnalysis(files: { path: string; content: string }[]): Finding[] {
  ruleMatchId = 0;
  const findings: Finding[] = [];

  for (const file of files) {
    for (const rule of rules) {
      rule.regex.lastIndex = 0;
      let m: RegExpExecArray | null;
      const seen = new Set<string>();
      while ((m = rule.regex.exec(file.content)) !== null) {
        const line = lineNumber(file.content, m.index);
        const key = `${rule.id}:${file.path}:${line}`;
        if (seen.has(key)) break;
        seen.add(key);
        const suggestion = buildSolutionSuggestion(
          rule.id,
          file.path,
          lineSnippet(file.content, line),
          file.content,
          line,
        );
        findings.push({
          id: `pat-${++ruleMatchId}`,
          title: rule.title,
          severity: rule.severity,
          owasp: rule.owasp,
          cwe: rule.cwe,
          file: file.path,
          line,
          snippet: lineSnippet(file.content, line),
          recommendation: rule.recommendation,
          solutionSuggestion: suggestion,
        });
        if (!rule.regex.global) break;
      }
    }
  }

  return dedupeFindings(findings);
}

function dedupeFindings(findings: Finding[]): Finding[] {
  const map = new Map<string, Finding>();
  for (const f of findings) {
    const k = `${f.title}|${f.file}|${f.line}`;
    if (!map.has(k)) map.set(k, f);
  }
  return [...map.values()];
}
