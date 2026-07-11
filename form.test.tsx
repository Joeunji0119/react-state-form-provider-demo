import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { FormProvider, useForm, validator, regex, formErrorTempl } from 'react-state-form-provider'

type Values = { email: string; password: string }

const emailRule = regex(/^[^@\s]+@[^@\s]+\.[^@\s]+$/, '이메일 형식이 아닙니다')
const pwRule = validator<string, Values>((v) => v.length >= 6, '6자 이상')

describe('react-state-form-provider', () => {
  it('render-props로 폼을 렌더하고, 입력/검증/제출이 동작한다', async () => {
    const onSubmit = vi.fn<(data: Values) => Promise<void>>(async () => {})
    render(
      // FormProvider가 내부에서 <form>을 렌더하므로 여기선 <form>도 handleSubmit도 쓰지 않는다.
      <FormProvider<Values>
        defaultValues={{ email: '', password: '' }}
        validateMap={{ email: [emailRule], password: [pwRule] }}
        onSubmit={onSubmit}
      >
        {({ value, error, onChange, onBlur, isDirty }) => (
          <>
            <input aria-label="email" name="email" value={value.email} onChange={onChange} onBlur={onBlur} />
            <input aria-label="password" name="password" value={value.password} onChange={onChange} onBlur={onBlur} />
            <span data-testid="email-err">{error.email?.message ?? ''}</span>
            <span data-testid="dirty">{String(isDirty)}</span>
            <button type="submit">submit</button>
          </>
        )}
      </FormProvider>,
    )

    // 잘못된 이메일 입력 후 blur → 에러 메시지
    fireEvent.change(screen.getByLabelText('email'), { target: { value: 'nope', name: 'email' } })
    fireEvent.blur(screen.getByLabelText('email'))
    await waitFor(() => expect(screen.getByTestId('email-err')).toHaveTextContent('이메일 형식이 아닙니다'))
    expect(screen.getByTestId('dirty')).toHaveTextContent('true')

    // 잘못된 값이면 submit이 막혀야 한다
    fireEvent.click(screen.getByText('submit'))
    await waitFor(() => {})
    expect(onSubmit).not.toHaveBeenCalled()

    // 올바르게 고치면 에러 해제 + submit 통과
    fireEvent.change(screen.getByLabelText('email'), { target: { value: 'a@b.com', name: 'email' } })
    fireEvent.change(screen.getByLabelText('password'), { target: { value: 'secret', name: 'password' } })
    fireEvent.click(screen.getByText('submit'))
    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1))
    expect(onSubmit.mock.calls[0][0]).toEqual({ email: 'a@b.com', password: 'secret' })
  })

  it('useForm 훅 단독으로도 동작한다', async () => {
    const onSubmit = vi.fn(async () => {})
    function Comp() {
      const f = useForm<Values>({ defaultValues: { email: '', password: '' }, onSubmit })
      return (
        <div>
          <button onClick={() => f.setValue({ name: 'email', value: 'x@y.com' })}>set</button>
          <span data-testid="v">{f.value.email}</span>
          <button onClick={() => f.handleSubmit()}>go</button>
        </div>
      )
    }
    render(<Comp />)
    fireEvent.click(screen.getByText('set'))
    await waitFor(() => expect(screen.getByTestId('v')).toHaveTextContent('x@y.com'))
    fireEvent.click(screen.getByText('go'))
    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1))
  })

  it('빈값/필수 미충족이면 onSubmit이 호출되지 않는다 (빈값 성공 방지)', async () => {
    const onSubmit = vi.fn<(data: Values) => Promise<void>>(async () => {})
    const required = validator<string, Values>((v) => v.trim().length > 0, '필수')
    function Comp() {
      const f = useForm<Values>({
        defaultValues: { email: '', password: '' },
        validateMap: { email: [required], password: [required] },
        onSubmit,
      })
      return <button onClick={() => f.handleSubmit()}>go</button>
    }
    render(<Comp />)
    fireEvent.click(screen.getByText('go'))
    // 검증 통과를 기다릴 시간을 줘도 onSubmit은 끝내 호출되지 않아야 한다
    await new Promise((r) => setTimeout(r, 50))
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('유틸(formErrorTempl)이 export 된다', () => {
    expect(formErrorTempl(true, 'msg')).toEqual({ hasError: true, message: 'msg' })
  })
})
