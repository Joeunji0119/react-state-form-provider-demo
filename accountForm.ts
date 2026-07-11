import { regex, validator, type TValidatorMap } from 'react-state-form-provider'

// ─────────────────────────────────────────────────────────────
// 폼 정의는 한 곳에. 값·정규식·메시지·검증기를 key로 조립한다.
// (README의 권장 구조 — "the part of the library I most want to push")
//
// "계정 설정" 편집 폼: 서버에 저장된 레코드를 seed로 받아 수정한다.
// 그래서 isDirty / dirtyFields 가 실제로 의미를 가진다.
// ─────────────────────────────────────────────────────────────

export type Account = {
  name: string
  email: string
  age: string
  bio: string
  newsletter: boolean
}

// 서버 DB에 "이미 저장돼 있는" 레코드 (mock). App에서 이걸 서버 상태의 seed로 쓴다.
export const INITIAL_SAVED: Account = {
  name: '테스트',
  email: 'test@example.com',
  age: '27',
  bio: '폼 라이브러리 만드는 사람',
  newsletter: true,
}

// 어떤 정규식을 쓸지(패턴 사전)는 라이브러리가 아니라 내 프로젝트의 몫.
const patterns = {
  email: /^[\w.-]+@[\w.-]+\.\w+$/,
}

// 카피는 한 군데 모아두면 수정·번역이 쉽다.
const messages = {
  nameRequired: '이름을 입력해 주세요',
  email: '올바른 이메일 형식이 아니에요',
  emailTaken: '다른 사용자가 이미 쓰는 이메일이에요 (taken@example.com)',
  ageRequired: '나이를 입력해 주세요',
  ageMin: '만 14세 이상만 가능해요',
}

// 서버 중복 확인 흉내 (0.6초 지연). 실제로는 fetch. 비었으면 required 규칙이 먼저 잡는다.
const checkEmailUnique = validator<string, Account>(async (v) => {
  if (!v) return true
  await new Promise((r) => setTimeout(r, 600))
  return v.toLowerCase() !== 'taken@example.com'
}, messages.emailTaken)

// 빈값 방어의 핵심: 필수 필드는 반드시 required 규칙을 먼저 둔다.
// 배열 순서 = 우선순위. sync(required/regex) 먼저 통과해야 async 네트워크 호출로 넘어간다.
export const validateMap: TValidatorMap<Account> = {
  name: [validator<string, Account>((v) => v.trim().length > 0, messages.nameRequired)],
  email: [regex(patterns.email, messages.email), checkEmailUnique],
  age: [
    validator<string, Account>((v) => v.trim().length > 0, messages.ageRequired),
    validator<string, Account>((v) => Number(v) >= 14, messages.ageMin),
  ],
  // bio: 선택 필드 — 검증 없음
  // newsletter: 토글 — 검증 없음
}
