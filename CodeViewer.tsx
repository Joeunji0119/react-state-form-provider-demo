import { useState } from 'react'

// 가벼운 TS/TSX 하이라이터 — 주석·문자열·키워드·타입·숫자만 색칠. 의존성 없음.
const TOKEN =
  /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|(`(?:[^`\\]|\\.)*`|'(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*")|(\b(?:const|let|var|function|return|import|from|export|default|async|await|if|else|for|while|type|interface|extends|implements|new|typeof|instanceof|of|in|as|void|true|false|null|undefined|this)\b)|(\b\d[\d_.]*\b)|(\b[A-Z][A-Za-z0-9_]*\b)/g

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

const highlight = (code: string) =>
  escapeHtml(code).replace(TOKEN, (m, c, s, k, n, t) => {
    if (c) return `<span class="tk-c">${c}</span>`
    if (s) return `<span class="tk-s">${s}</span>`
    if (k) return `<span class="tk-k">${k}</span>`
    if (n) return `<span class="tk-n">${n}</span>`
    if (t) return `<span class="tk-t">${t}</span>`
    return m
  })

type Props = { files: Record<string, string> }

export default function CodeViewer({ files }: Props) {
  const names = Object.keys(files)
  const [active, setActive] = useState(names[0])

  return (
    <section className="codeviewer">
      <div className="cv-head">
        <h2>이 데모의 코드</h2>
        <div className="cv-tabs">
          {names.map((n) => (
            <button
              key={n}
              type="button"
              className={`cv-tab ${n === active ? 'on' : ''}`}
              onClick={() => setActive(n)}
            >
              {n}
            </button>
          ))}
        </div>
      </div>
      <p className="cv-note">
        아래 코드는 지금 이 데모가 실제로 쓰는 파일입니다 (<code>?raw</code>로 불러와 항상 동기화).
      </p>
      <div className="cv-frame">
        <pre className="cv-pre">
          <code dangerouslySetInnerHTML={{ __html: highlight(files[active].replace(/\s+$/, '')) }} />
        </pre>
      </div>
    </section>
  )
}
