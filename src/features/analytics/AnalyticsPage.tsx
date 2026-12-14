import { EmptyState } from '../../components/common/EmptyState';

export default function AnalyticsPage() {
  return (
    <section className="page" aria-labelledby="analytics-title">
      <div className="page-heading">
        <h1 id="analytics-title">Estadísticas</h1>
        <p>Este espacio está preparado para presentar el seguimiento colectivo.</p>
      </div>
      <EmptyState message="Las estadísticas estarán disponibles próximamente." />
    </section>
  );
}
