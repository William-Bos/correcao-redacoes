import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App'
import { criarExemplos } from './dados/exemplos'

criarExemplos().finally(() =>
  createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>),
)
