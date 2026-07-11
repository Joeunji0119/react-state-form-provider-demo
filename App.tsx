import { useRef, useState } from 'react'
import { FormProvider } from 'react-state-form-provider'
import { validateMap, INITIAL_SAVED, type Account } from './accountForm'

export default function App() {
  // ── 서버 DB 흉내 ────────────────────────────────────────────
  // 실제 저장된 레코드를 ref에 들고 있고, 화면 표시는 state로 미러링한다.
  // 이 저장된 값이 폼의 baseline(=defaultValues)이라서 isDirty가 의미를 가진다.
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
        // 서버에 저장된 값이 baseline. 저장에 성공하면 이 값이 갱신되고 isDirty가 다시 false로.
        defaultValues={saved}
        validateMap={validateMap}
        onSubmit={async (data, setErrors, onReset) => {
          // 서버 PATCH 흉내
          await new Promise((r) => setTimeout(r, 500))
          if (data.email === 'server@error.com') {
            setErrors({ name: 'email', error: true, message: '서버에서 거부한 이메일이에요' })
            showToast('err', '저장 실패 — 서버 오류')
            return // 실패 시 재-baseline 하지 않는다
          }
          // "서버에 저장" → 저장된 레코드 갱신. 성공 제출이므로 라이브러리가 baseline도 이 값으로 옮겨 isDirty=false.
          serverDb.current = data
          setSaved(data)
          showToast('ok', '저장되었습니다 ✓')
          void onReset // 여기선 재-baseline이 자동이라 별도 reset 불필요
        }}
      >
        {({ value, error, touched, isValidating, dirtyFields, isDirty, onChange, onBlur, onReset }) => (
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
                <Status validating={isValidating.email} error={error.email} touched={touched.email} />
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
                <input name="newsletter" type="checkbox" checked={value.newsletter} onChange={onChange} />
                <span>뉴스레터 구독</span>
                {dirtyFields.newsletter && <em className="dot" />}
              </label>

              <div className="actions">
                {/* 변경이 없으면 저장 버튼 비활성 — isDirty의 실용 예 */}
                <button type="submit" disabled={!isDirty}>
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
              <Block title="🗄️ 서버에 저장된 값 (baseline)" data={saved} />
              <Block title="✏️ 현재 폼 값" data={value} />
              <Block title="dirtyFields (바뀐 것만)" data={dirtyFields} />
            </aside>
          </div>
        )}
      </FormProvider>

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
