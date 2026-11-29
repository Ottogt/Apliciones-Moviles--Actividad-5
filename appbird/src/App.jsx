import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import Aves from './pages/Aves'
import Inicio from './pages/Inicio'
import './styles/app.css'

export default function App() {
  return (
    <BrowserRouter>
      <div className="app-shell">
        <Routes>
          <Route path="/" element={<Inicio />} />
          <Route path="/aves" element={<Aves />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </BrowserRouter>
  )
}
