# Arquitectura del frontend

## Decisión general

Este repositorio contiene únicamente la SPA de Learning Tracker. Es autónomo: tiene su propio historial Git, dependencias, lockfile, configuración, pruebas y documentación. La API se desarrolla y publica en `learning-tracker-backend`.

```text
Páginas React → hooks → servicios Fetch → API learning-tracker-backend
```

No hay npm workspaces, biblioteca de componentes, estado global ni abstracciones innecesarias.

## Estructura

```text
learning-tracker-frontend/
├── src/
│   ├── components/common/     # Carga, error y estado vacío
│   ├── components/layout/     # Navegación lateral y Outlet
│   ├── features/
│   │   ├── students/          # Listado y búsqueda con debounce
│   │   ├── assessments/       # Listado; creación reservada
│   │   ├── recommendations/   # Selector y estado vacío
│   │   └── analytics/         # Resumen colectivo y filtros
│   ├── hooks/                 # Consultas con cancelación
│   ├── services/              # Cliente Fetch centralizado
│   ├── routes/                # Registro de rutas e Inicio
│   ├── types/                 # Contratos TypeScript de API
│   └── styles/                # CSS global adaptable
├── tests/                     # Vitest y Testing Library
├── docs/                      # Arquitectura y flujo Git
└── package.json               # Scripts y dependencias autónomas
```

## Contrato con backend

`src/services/http.ts` usa `VITE_API_URL`, con valor local predeterminado `http://localhost:3000/api`. Espera `{ "data": ... }` en respuestas exitosas y `{ "error": { "code", "message" } }` en errores. Los tipos de `src/types/api.ts` reflejan el contrato público de la API. La búsqueda de estudiantes consume `GET /api/students?search=termino` y delega el filtrado al backend. Las estadísticas consumen `GET /api/analytics/summary` con los filtros opcionales `type` y `topicId` y muestran los indicadores tal como los calcula el backend.

Los cambios incompatibles de endpoints, campos o códigos deben coordinarse con el equipo backend. El frontend no accede a PostgreSQL ni contiene credenciales de base de datos.

## Responsabilidades

- Las páginas presentan datos y estados; no incluyen datos simulados.
- Los servicios de cada feature centralizan las llamadas HTTP.
- El hook de consultas cancela solicitudes y evita aplicar respuestas desactualizadas.
- Los componentes comunes muestran carga, error y ausencia de información.
- `appRoutes.tsx` registra las páginas y permite incorporar funcionalidades con cambios mínimos.
- La interfaz y los mensajes visibles están en español; el código está en inglés.

## Independencia de tareas

| Funcionalidad           | Superficie principal            |
| ----------------------- | ------------------------------- |
| Búsqueda de estudiantes | `src/features/students/`        |
| Crear evaluación        | `src/features/assessments/`     |
| Recomendaciones         | `src/features/recommendations/` |
| Estadísticas            | `src/features/analytics/`       |

Los candidatos reutilizan el cliente HTTP, hook, componentes de estado y estilos existentes. Las tareas backend correspondientes se realizan en el otro repositorio y se integran mediante el contrato API, no mediante carpetas compartidas.

## Verificación

Vitest, jsdom y React Testing Library comprueban navegación, renderizado, respuestas y estados públicos sin necesitar PostgreSQL. `npm test`, `npm run lint`, `npm run typecheck` y `npm run build` se ejecutan desde este repositorio. No hay CI, Docker, Husky ni Commitlint.
