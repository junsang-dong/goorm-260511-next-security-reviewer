# Next Security Reviewer

바이브코딩 등으로 생성된 프로젝트를 **ZIP으로 업로드**하면, 브라우저 안에서 **정적 패턴 기반 보안 스캔**을 수행하고 **점수·위험도·취약점 목록·Markdown 리포트**를 보여주는 웹 앱(MVP)입니다.

## 주요 기능

### 분석·리포트

- **ZIP 업로드**: `react-dropzone` + `JSZip`으로 압축 해제 후 텍스트 소스만 분석 (코드는 서버로 전송하지 않음)
- **정적 보안 패턴 탐지**: 시크릿/API 키 형태, SQL 문자열 연결, `dangerouslySetInnerHTML`, `eval` / `new Function`, 명령 실행·SSRF·경로 조작 의심, 약한 JWT 시크릿, CORS 관련 설정 등
- **OWASP 성격 매핑**: 각 탐지 항목에 OWASP Top 10에 대응하는 설명 라벨
- **위험도·점수**: 심각도 가중치 기반 0~100점 및 LOW / MEDIUM / HIGH / CRITICAL
- **해결 방안 제안**: 규칙별로 파일 경로·주변 코드 맥락을 반영한 요약, 참고 설명, **현재 코드 vs 모범 예시** 코드 블록 (예: Express `cors` 화이트리스트, `vite.config` 프록시와 CORS 구분 등)
- **리포트**: Markdown 생성, 화면 미리보기(`react-markdown`), `.md` 파일 다운로드

### 구현 참고

- CORS 규칙은 `changeOrigin: true`(Vite 프록시)와 혼동되지 않도록 **단어 경계**를 고려한 패턴을 사용합니다.

## 기술 스택

| 영역 | 기술 |
|------|------|
| 프레임워크 | React 18, Vite 5, TypeScript |
| 스타일 | Tailwind CSS |
| 상태 | Zustand |
| 업로드·압축 | react-dropzone, JSZip |
| 리포트 표시 | react-markdown |

## 실행 방법

```bash
npm install
npm run dev
```

개발 서버는 **포트 5153**으로 고정되어 있습니다. 브라우저에서 [http://localhost:5153](http://localhost:5153) 로 접속하세요.

프로덕션 빌드:

```bash
npm run build
npm run preview
```

## 프로젝트 구조 (요약)

```
src/
├── analyzers/
│   ├── patterns.ts           # 규칙·정규식 탐지
│   ├── solutionSuggestions.ts # 취약점별 맞춤 해결 제안
│   ├── score.ts
│   └── runAnalysis.ts
├── components/               # 업로드, 요약, 취약점 목록, 리포트 UI
├── reports/                  # Markdown 리포트 생성
├── store/                    # Zustand
├── utils/                    # ZIP → 소스 파일
├── App.tsx
└── main.tsx
```

## 설계상 한계 (MVP)

- 분석은 **클라이언트(브라우저)에서만** 이루어집니다.
- **LLM 기반 설명·패치**는 포함되지 않았습니다. (향후 API 연동으로 확장 가능)
- 규칙 기반이므로 **오탐·미탐**이 있을 수 있으며, 배포 전에는 수동 검토를 권장합니다.

## 원격 저장소

- [github.com/junsang-dong/goorm-260511-next-security-reviewer](https://github.com/junsang-dong/goorm-260511-next-security-reviewer)

## 라이선스

이 저장소의 라이선스는 별도로 명시되지 않은 경우, 저장소 소유자의 정책을 따릅니다.
