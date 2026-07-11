import { useRef, useState } from 'react'
import { FormProvider } from 'react-state-form-provider'
import { validateMap, INITIAL_SAVED, type Account } from './accountForm'
import CodeViewer from './CodeViewer'
// Vite ?raw — 소스 파일 내용을 문자열로 그대로 가져온다 (표시 코드 = 실제 코드)
import accountFormSrc from './accountForm.ts?raw'
import appSrc from './App.tsx?raw'

export default function App() {
  // ── 서버 DB 흉내 ────────────────────────────────────────────
  // 저장된 레코드가 폼의 baseline(=defaultValues)이라 isDirty가 의미를 가진다.
  const serverDb = useRef<Account>(INITIAL_SAVED)
  const [saved, setSaved] = useState<Account>(INITIAL_SAVED)
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null)
  const toastTimer = useRef<ReturnType<typeof setTimeout>>(undefined)

  const showToast = (type: 'ok' | 'err', msg: string) => {
    clearTimeout(toastTimer.current)
    setToast({ type, msg })
    toastTimer.current = setTimeout(() => setToast(null), 2600)
  }

  return (
    <div className="page">
      <header>
        <h1>react-state-form-provider</h1>
        <p className="sub">
          <code>npm i react-state-form-provider</code> · 계정 설정(수정) 폼 데모
        </p>
      </header>

      <FormProvider<Account>
        // 서버에 저장된 값이 baseline. 저장 성공 시 이 값이 갱신되고 isDirty가 다시 false로.
        defaultValues={saved}
        validateMap={validateMap}
        onSubmit={async (data, setErrors) => {
          await new Promise((r) => setTimeout(r, 500)) // 서버 PATCH 흉내
          if (data.email === 'server@error.com') {
            setErrors({ name: 'email', error: true, message: '서버에서 거부한 이메일이에요' })
            showToast('err', '저장 실패 — 서버 오류')
            return // 실패 시 재-baseline 하지 않는다
          }
          serverDb.current = data
          setSaved(data) // "서버에 저장" → 성공 제출이므로 baseline도 이 값으로, isDirty=false
          showToast('ok', '저장되었습니다 ✓')
        }}
      >
        {({ value, error, touched, isValidating, dirtyFields, isDirty, onChange, onBlur, onReset }) => {
          const hasError = Object.values(error).some((e) => e?.hasError)
          const isChecking = Object.values(isValidating).some(Boolean)

          return (
            <div className="grid">
              <div className="card">
                <div className="card-head">
                  <h2>계정 설정</h2>
                  <span className={`badge ${isDirty ? 'on' : ''}`}>
                    {isDirty ? '● 변경사항 있음' : '저장됨'}
                  </span>
                </div>

                <Field label="이름" changed={dirtyFields.name}>
                  <input
                    name="name"
                    value={value.name}
                    onChange={onChange}
                    onBlur={onBlur}
                    aria-invalid={!!(touched.name && error.name?.hasError)}
                  />
                  <Status error={error.name} touched={touched.name} />
                </Field>

                <Field
                  label="이메일"
                  changed={dirtyFields.email}
                  hint="taken@example.com → 중복 / server@error.com → 서버에러"
                >
                  <input
                    name="email"
                    type="email"
                    value={value.email}
                    onChange={onChange}
                    onBlur={onBlur}
                    aria-invalid={!!(touched.email && error.email?.hasError)}
                  />
                  <Status
                    validating={isValidating.email}
                    error={error.email}
                    touched={touched.email}
                  />
                </Field>

                <Field label="나이" changed={dirtyFields.age}>
                  <input
                    name="age"
                    type="number"
                    value={value.age}
                    onChange={onChange}
                    onBlur={onBlur}
                    aria-invalid={!!(touched.age && error.age?.hasError)}
                  />
                  <Status error={error.age} touched={touched.age} />
                </Field>

                <Field label="소개 (선택)" changed={dirtyFields.bio}>
                  <textarea name="bio" rows={3} value={value.bio} onChange={onChange} onBlur={onBlur} />
                </Field>

                <label className="check">
                  <input
                    name="newsletter"
                    type="checkbox"
                    checked={value.newsletter}
                    onChange={onChange}
                  />
                  <span>뉴스레터 구독</span>
                  {dirtyFields.newsletter && <em className="dot" />}
                </label>

                <div className="actions">
                  {/* 버튼은 열어둠(변경만 있으면 클릭 가능). 에러/검증중이면 눌렀을 때 토스트로 안내.
                      submit 버튼 onClick은 form submit보다 먼저 실행되므로 FormProvider를 유지한 채 잡을 수 있다. */}
                  <button
                    type="submit"
                    disabled={!isDirty}
                    onClick={() => {
                      if (hasError) showToast('err', '입력값을 다시 확인해 주세요')
                      else if (isChecking) showToast('err', '검증이 끝날 때까지 기다려 주세요')
                    }}
                  >
                    저장
                  </button>
                  <button type="button" className="ghost" onClick={onReset} disabled={!isDirty}>
                    되돌리기
                  </button>
                </div>
              </div>

              <aside className="card state">
                <h2>상태</h2>
                <div className="row">
                  <span>isDirty</span>
                  <b className={isDirty ? 'on' : ''}>{String(isDirty)}</b>
                </div>
                <div className="row">
                  <span>hasError</span>
                  <b className={hasError ? 'bad' : ''}>{String(hasError)}</b>
                </div>
                <Block title="🗄️ 서버에 저장된 값 (baseline)" data={saved} />
                <Block title="✏️ 현재 폼 값" data={value} />
                <Block title="dirtyFields (바뀐 것만)" data={dirtyFields} />
              </aside>
            </div>
          )
        }}
      </FormProvider>

      <CodeViewer files={{ 'accountForm.ts': accountFormSrc, 'App.tsx': appSrc }} />

      {toast && <div className={`toast ${toast.type}`}>{toast.msg}</div>}
    </div>
  )
}

function Field({
  label,
  hint,
  changed,
  children,
}: {
  label: string
  hint?: string
  changed?: boolean
  children: React.ReactNode
}) {
  return (
    <div className="field">
      <label>
        {label}
        {changed && <em className="dot" />}
      </label>
      {children}
      {hint && <small className="hint">{hint}</small>}
    </div>
  )
}

function Status({
  validating,
  error,
  touched,
}: {
  validating?: boolean
  error?: { hasError: boolean; message: string }
  touched?: boolean
}) {
  // 검증은 onChange마다, 표시는 touched로 게이팅 — "validate early, complain late"
  if (validating) return <small className="msg validating">확인 중…</small>
  if (touched && error?.hasError) return <small className="msg err">{error.message}</small>
  if (touched && !error?.hasError) return <small className="msg ok">좋아요 ✓</small>
  return null
}

function Block({ title, data }: { title: string; data: unknown }) {
  return (
    <div className="block">
      <div className="block-title">{title}</div>
      <pre>{JSON.stringify(data, null, 2)}</pre>
    </div>
  )
}
