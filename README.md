# react-state-form-provider · 문서 사이트

[`react-state-form-provider`](https://www.npmjs.com/package/react-state-form-provider) 라이브러리의 문서 사이트입니다.
소스 코드 기준으로 정리한 문서 안에 **실제로 동작하는 데모**를 임베드했습니다 (한국어/영어 토글).

**🔗 사이트:** https://react-state-form-provider-docs.vercel.app

**📦 라이브러리 소스:** https://github.com/Joeunji0119/react-state-form-provider · [npm](https://www.npmjs.com/package/react-state-form-provider)

## 구성

- **문서** (`index.html`) — 개요·설치·사용 패턴·검증·제출·상태·API 레퍼런스. 사이드바 네비, 코드 하이라이팅, KO/EN 토글.
- **라이브 데모** — 문서 안 `라이브 데모` 섹션에 React 폼을 mount(`#live-demo`). "계정 설정(수정) 폼"으로 다음을 만져볼 수 있습니다.
  - `validateMap` 한 곳에 모은 폼 정의 (`accountForm.ts`)
  - 서버 저장 레코드를 baseline으로 둔 `isDirty` / `dirtyFields` 추적
  - async 검증(이메일 중복), touched 게이팅, 서버 에러 주입(`setErrors`)
  - 저장 성공 시 자동 재-baseline → `isDirty` false
- **코드 뷰어** — 데모가 실제로 쓰는 소스를 Vite `?raw`로 불러와 표시(항상 동기화).

## 파일

| 파일 | 역할 |
|---|---|
| `index.html` | 문서 본문 + 스타일 + 스크립트(하이라이터·언어토글·스크롤스파이) |
| `main.tsx` | 문서 안 `#live-demo`에 데모를 mount |
| `App.tsx` | 데모 폼 (`.demo-embed`로 스코핑) |
| `accountForm.ts` | 폼 정의 (`validateMap`) |
| `CodeViewer.tsx` | 데모 소스 코드 뷰어 |
| `styles.css` | 데모 스타일 (전부 `.demo-embed` 하위로 스코핑) |

## 로컬 실행

> Node 20+ 필요 (`.nvmrc`에 22 고정). 구버전 Node에서는 Vite/Vitest 툴체인이 동작하지 않습니다.

```bash
nvm use          # .nvmrc → Node 22
npm install
npm run dev      # http://localhost:5173
```

## 스크립트

```bash
npm run dev      # 개발 서버
npm run build    # 프로덕션 빌드 → dist/
npm run preview  # 빌드 결과 미리보기
npm test         # vitest
```

## 배포

Vercel에 배포되어 있습니다 → https://react-state-form-provider-docs.vercel.app

Vite 정적 빌드라 Vercel / Netlify에서 별도 설정 없이 동작합니다.
Build Command `npm run build`, Output Directory `dist`.
