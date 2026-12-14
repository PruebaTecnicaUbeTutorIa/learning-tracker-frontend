import { NavLink, Outlet } from 'react-router-dom';
import { appRoutes } from '../../routes/appRoutes';

export function AppLayout() {
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <NavLink className="brand" to="/" aria-label="Learning Tracker, ir al inicio">
          Learning Tracker
        </NavLink>
        <nav aria-label="Navegación principal">
          <ul className="navigation-list">
            {appRoutes.map((route) => (
              <li key={route.path}>
                <NavLink
                  className={({ isActive }) => `navigation-link${isActive ? ' active' : ''}`}
                  end={route.path === '/'}
                  to={route.path}
                >
                  {route.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </aside>
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
