# Arquitectura y Mejoras para el Dashboard

El objetivo es crear un dashboard dinámico, resizable y basado en "contenedores" y "displays" (por ahora con datos falseados/hardcodeados). Basado en el código actual (`Dashboard.tsx`, `DashboardGrid.tsx` y `useDashboardStore.ts`), aquí tienes los tips para encararlo y separar las responsabilidades.

## 1. Separación de Componentes (Arquitectura Recomendada)

Actualmente, el `DashboardGrid` tiene un gran `switch` para determinar qué componente renderizar. A medida que agregues más widgets, este archivo se volverá inmanejable.

**Estructura sugerida:**

*   `Dashboard` (Página Root): Maneja el layout principal (Header, Sidebar de herramientas si lo hay, y el Grid central).
*   `DashboardGrid`: Únicamente debe importar y orquestar `react-grid-layout`. Le pasas el arreglo de widgets y el layout iterándolo, pero no debe saber cómo se dibuja cada uno por dentro.
*   `WidgetContainer` / `DashboardCard`: Un componente envoltorio (*Wrapper*) para todos los widgets. Debe encargarse de:
    *   Dibujar el recuadro blanco, sombras, esquinas redondeadas (Card de UI).
    *   Mostrar el título del widget y los botones de acción en la cabecera (Editar, Eliminar, Arrastrar).
    *   Recibir un `children` para renderizar el display interno (el gráfico en sí).
*   `WidgetRenderer`: Un componente puro que recibe el objeto `widget` (su `type` y configuración) y devuelve el componente de visualización correspondiente (`<BarChartWidget>`, `<TableWidget>`, etc.). Reemplaza el `switch` que tenías en el grid.
*   `WidgetCatalogSidebar` o `AddWidgetModal`: Una herramienta desde la cual el usuario puede arrastrar (drag & drop externo) o seleccionar un nuevo display para agregar al dashboard.

## 2. Tipos de Componentes ("Displays" vs "Contenedores")

*   **Contenedor (`WidgetContainer`)**: Es agnóstico a la información. Sabe redimensionarse, tiene una cabecera con un botón "X" para borrarse a sí mismo, y sabe que puede ser arrastrado desde el ícono de las flechitas (drag handle).
*   **Displays (Gráficos, KPIs, Tablas)**: Deben ser componentes "tontos" (Dumb Components). Deben enfocarse al 100% en estirarse (`width: 100%, height: 100%`) para llenar el `WidgetContainer` padre. No deben preocuparse por márgenes externos.

## 3. Estado (Zustand)

El store actual que tienes está muy bien orientado. Tienes `widgets` (la data) y `layout` (las coordenadas visuales). 
*   **Tip:** Mantenlos separados o crúzalos en tiempo de render. 
*   Cuando agregues un widget, genera la entrada en la lista `widgets` y al mismo tiempo colócalo al final del layout generando una nueva entrada en `layout`.
*   Asegúrate de configurar la propiedad `isDraggable` en `react-grid-layout` con un selector específico (ej. `draggableHandle=".drag-handle"`). Así evitas que interactuar con un gráfico de líneas accidentalmente mueva todo el panel.

---

## Preguntas Básicas (Contexto)

Para poder definir el código exacto y los módulos, necesito que me aclares estos puntos:

1.  **UX / Flujo de Creación:** ¿Te imaginas un panel lateral (Sidebar) visible en todo momento con la lista de gráficos disponibles para arrastrar ("Drag from outside"), o prefieres un clásico botón "Agregar Widget" en la barra superior que abra un Modal selector?
2.  **Tamaños y Límites:** ¿Quieres que algunos widgets tengan un tamaño mínimo obligatorio (ej. un Gráfico necesita mínimo 2x2 en layout) o dejamos que el usuario los encoja a voluntad hasta 1x1?
3.  **Configuración del Widget:** Al agregar algo genérico como "Gráfico de Barras", ¿debería abrirse un formulario preguntando datos hardcodeados o "dummy dataset", o simplemente lo agregamos directamente y muestra datos falsos estándar?
4.  **Reutilización:** ¿Los displays (gráficos y tablas) van a ser exactamente los mismos componentes que ya tienes armados en la sección de `Datasets` pero alimentados con los JSON hardcodeados?
