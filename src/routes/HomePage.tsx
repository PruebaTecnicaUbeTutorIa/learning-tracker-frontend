import { Link } from 'react-router-dom';

const modules = [
  {
    path: '/estudiantes',
    title: 'Estudiantes',
    description: 'Consulta los datos de registro de cada estudiante.',
  },
  {
    path: '/evaluaciones',
    title: 'Evaluaciones',
    description: 'Revisa temas, calificaciones y tipos de evaluación.',
  },
  {
    path: '/recomendaciones',
    title: 'Recomendaciones',
    description: 'Accede a la sección de orientación académica.',
  },
  {
    path: '/estadisticas',
    title: 'Estadísticas',
    description: 'Consulta el espacio reservado para el seguimiento colectivo.',
  },
];

export default function HomePage() {
  return (
    <section className="page" aria-labelledby="home-title">
      <div className="page-heading">
        <p className="eyebrow">Learning Tracker</p>
        <h1 id="home-title">Seguimiento académico en un solo lugar</h1>
        <p>
          Una base sencilla para consultar estudiantes y evaluaciones, y organizar el acompañamiento
          académico.
        </p>
      </div>
      <nav className="module-links" aria-label="Módulos del sistema">
        {modules.map((module) => (
          <Link className="module-card" key={module.path} to={module.path}>
            <h2>{module.title}</h2>
            <p>{module.description}</p>
          </Link>
        ))}
      </nav>
    </section>
  );
}
