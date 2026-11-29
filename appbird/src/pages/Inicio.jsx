import { useNavigate } from 'react-router-dom'

export default function Inicio() {
  const navigate = useNavigate()

  return (
    <div className="phone-frame inicio-screen">
      <header className="screen-header">
        <h1>Inicio</h1>
      </header>

      <main className="inicio-content">
        <div className="student-box">
          <p className="student-name">Otto Rafael Hernandez Mendia</p>
          <p className="student-id">Carnet: 08001620</p>
          <p className="app-tag">AppBird — Unidad 5</p>
        </div>

        <button
          type="button"
          className="btn-cargar"
          onClick={() => navigate('/aves')}
        >
          Cargar
        </button>
      </main>
    </div>
  )
}
