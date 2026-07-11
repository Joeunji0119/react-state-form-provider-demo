import { createRoot } from 'react-dom/client'
import App from './App'
import './styles.css'

// 문서(index.html) 안의 '라이브 데모' 섹션 자리에 데모를 mount한다.
const el = document.getElementById('live-demo')
if (el) createRoot(el).render(<App />)
