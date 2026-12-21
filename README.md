# Frontend de Learning Tracker

Interfaz en español para consultar estudiantes y evaluaciones. Incluye la búsqueda de estudiantes integrada con la API, las estadísticas académicas colectivas y la página base de Recomendaciones.

Para instalar y ejecutar frontend y backend juntos desde cero, seguí la [guía central de inicio local](https://github.com/PruebaTecnicaUbeTutorIa/learning-tracker-docs#learning-tracker--guía-de-inicio-local).

## Puesta en marcha

Desde la raíz de este repositorio independiente:

1. Ejecuta `npm install`.
2. Copia `.env.example` como `.env` y ajusta `VITE_API_URL` si la API usa otra dirección.
3. Inicia el backend desde su propio repositorio y ejecuta `npm run dev`.
4. Abre la dirección que indique Vite, normalmente `http://localhost:5173`.

La URL predeterminada de la API es `http://localhost:3000/api`. El frontend necesita el backend para cargar datos reales; no utiliza datos simulados en los componentes de producción.

## Scripts

Ejecuta estos comandos desde la raíz de este repositorio:

| Comando                | Resultado                                              |
| ---------------------- | ------------------------------------------------------ |
| `npm run dev`          | Inicia el servidor de desarrollo.                      |
| `npm run lint`         | Analiza el código con ESLint.                          |
| `npm run typecheck`    | Comprueba los proyectos TypeScript.                    |
| `npm run test`         | Ejecuta las pruebas con Vitest.                        |
| `npm run build`        | Comprueba tipos y genera la compilación de producción. |
| `npm run format`       | Formatea el proyecto con Prettier.                     |
| `npm run format:check` | Comprueba el formato sin modificar archivos.           |

## Estructura

| Ruta                    | Responsabilidad                                                                         |
| ----------------------- | --------------------------------------------------------------------------------------- |
| `src/components/common` | Estados de carga, error y ausencia de información.                                      |
| `src/components/layout` | Estructura visual, navegación lateral y `Outlet`.                                       |
| `src/features`          | Páginas y servicios de estudiantes, evaluaciones, recomendaciones y estadísticas.       |
| `src/hooks`             | Solicitudes reutilizables con cancelación y protección ante respuestas desactualizadas. |
| `src/services`          | Cliente Fetch y manejo de sobres de respuesta de la API.                                |
| `src/routes`            | Registro de rutas y página de Inicio.                                                   |
| `src/types`             | Contratos TypeScript de la API.                                                         |
| `src/styles`            | Estilos globales y diseño adaptable.                                                    |
| `tests`                 | Pruebas de navegación, datos y estados públicos.                                        |

Las rutas existentes se registran en `src/routes/appRoutes.tsx`; cada módulo mantiene su página y sus llamadas HTTP dentro de su propia carpeta.

## Estados de las páginas

- **Estudiantes:** muestra carga, errores de solicitud, ausencia de datos o una tabla con la respuesta de la API. Incluye un campo de búsqueda accesible que consulta al backend con un retraso breve, cancela solicitudes anteriores, muestra la cantidad de estudiantes encontrados y un mensaje cuando no hay coincidencias; al limpiar el campo se recupera el listado completo.
- **Evaluaciones:** muestran carga, errores de solicitud, ausencia de datos o una tabla con la respuesta de la API.
- **Recomendaciones:** carga estudiantes para el selector y muestra los mismos estados de solicitud. Después de cargar, presenta únicamente el selector y un estado vacío.
- **Estadísticas:** muestra carga, errores de solicitud, ausencia de temas o el resumen colectivo de la API: indicadores generales en tarjetas y una tabla de promedios por tema en el orden recibido. Los filtros por tipo de evaluación y por tema pueden combinarse y vuelven a consultar al backend; los promedios sin evidencia se presentan como "Sin evaluaciones", nunca como cero.
- Las peticiones se cancelan al desmontar una página y se ignoran respuestas que ya no corresponden a la solicitud vigente.

## Búsqueda de estudiantes

La búsqueda se implementa en `src/features/students/` y consume `GET /api/students?search=termino`; el filtrado se delega al backend y no se realiza localmente. El campo se actualiza con un retraso breve y las solicitudes anteriores se cancelan al cambiar el término.

El resto de las funcionalidades reservadas para los candidatos no forma parte de esta tarea. Las páginas y rutas base permiten desarrollar cada asignación de forma independiente.

## Estadísticas

Las estadísticas se implementan en `src/features/analytics/` y consumen `GET /api/analytics/summary`, con los parámetros opcionales `type` y `topicId`. Los promedios, mínimos y temas deficientes los calcula el backend; el frontend sólo los presenta con formato en español. Las opciones de tema se obtienen de `GET /api/topics`, independientemente del resultado filtrado.
