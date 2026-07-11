# react-state-form-provider · 데모

[`react-state-form-provider`](https://www.npmjs.com/package/react-state-form-provider) 라이브러리의 브라우저 실동작 데모입니다.
"계정 설정(수정) 폼"으로, 라이브러리의 핵심 기능을 실제로 만져볼 수 있습니다.

**🔗 라이브 데모:** https://formtest-dusky.vercel.app

**📦 라이브러리 소스:** https://github.com/Joeunji0119/react-state-form-provider · [npm](https://www.npmjs.com/package/react-state-form-provider)

- `validateMap` 한 곳에 모은 폼 정의 (`accountForm.ts`)
- 서버 저장 레코드를 baseline으로 둔 `isDirty` / `dirtyFields` 추적
- async 검증(이메일 중복), touched 게이팅, 서버 에러 주입(`setErrors`)
- 저장 성공 시 자동 재-baseline → `isDirty` false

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

Vercel에 배포되어 있습니다 → https://formtest-dusky.vercel.app

Vite 정적 빌드라 Vercel / Netlify에서 별도 설정 없이 동작합니다.
Build Command `npm run build`, Output Directory `dist`.
