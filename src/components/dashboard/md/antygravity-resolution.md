# Resolución y Próximos Pasos (Antigravity Resolution)

Basado en la revisión del estado actual del proyecto (archivos históricos en `src/components/dashboard/md/`, la demo paralela en `demo/` y el código fuente central en `src/pages/Dashboard.tsx`), esta es la síntesis de lo que ya se logró y las recomendaciones técnicas para avanzar.

## 1. Estado Actual (Lo que ya está construido)

✅ **Estructura Arquitectónica Madura**: Se ha logrado separar las responsabilidades en `catalog/`, `layout/` y `grid-structure/`, rompiendo el acoplamiento monolítico.
✅ **Store Gestor (`useGridStore`)**: Existe un estado sólido en Zustand que gestiona independientemente la estructura (`gridRowOrder`, `gridItems`) de la configuración individual (`gridNodeProps`).
✅ **Integración del Catálogo DnD Fija**: El componente `Dashboard.tsx` orquesta un `WidgetCatalog` que filtra visualmente los elementos que ya no se pueden agregar (`placedChartTypes`).
✅ **Motor Recursivo de Layout**: La lectura de estado a través de `GridContent` y `renderNode` soporta contenedores infinitos (Rows con Columns y Widgets).
✅ **Demostración Next-Gen DND Funcional**: En la charla técnica más reciente, se configuró una base limpia y mínima en `AdvancedDashboardDemo.tsx` utilizando la API experimental `@dnd-kit/react`. Demostró que componentes como `Row` e `Item` con `CollisionPriority.Low` funcionan perfectamente para layouts de filas y columnas sin tener el _overhead_ de cálculo manual que tenía `@dnd-kit/core`.

---

## 2. Recomendación Técnica Principal

**Migrar la Grilla Principal a la API `@dnd-kit/react`:**
Actualmente la carpeta `grid-structure` acarrea el peso de calculos de colisión viejos (con _sensors_, _sortableContexts_ fijos y matematicas complejas en `handleDragEnd`). Se recomienda descartar el acercamiento *legacy* que planteaba parte de la fase vieja, y refactorizar `MainGrid` y `renderNode` para adoptar el patrón que validamos recién en el Demo. Usar el `DragDropProvider` simplifica la captura de inserciones en cross-containers infinitamente.

---

## 3. Próximos Pasos Prioritarios (El Plan de Acción)

### Fase A: Update del Motor Drag & Drop
- [ ] Reemplazar `DndContext` por `DragDropProvider` en `Dashboard.tsx` (o dentro de `MainGrid`). Abarcar toda el área (Catálogo + Grilla).
- [ ] Actualizar los `EmptyItemSlot`, `Row` y `Column` de `grid-structure/design` para que usen la interfaz `useSortable({ accept, group })` de `@dnd-kit/react`.
- [ ] Reemplazar las mecánicas complejas de `handleDragEnd` del viejo store por el simplificado `move(items, event)` que vimos en la demo.

### Fase B: Experiencia de Usuario de Edición (UX)
- [ ] Implementar los **"Grip Handles"**. Actualmente se arrastra desde cualquier parte del área del widget azul. Eso romperá la experiencia cuando haya un gráfico interactivo dentro. Añadir un icono "≡" en la cabecera del `WidgetContainer` que sea el único `ref` asociable al `useDraggable`.
- [ ] Sumar botón "Eliminar (X)" en la esquina superior de cada contenedor, el cual llamará a la acción borrar del store pasándole su ID.
- [ ] Bloqueo del Pointer: Asegurar que, si `isEditMode === true`, los componentes internos del gráfico tengan `pointer-events-none` para que el evento del mouse no sea interceptado por Recharts.

### Fase C: Implementación del Sistema de Resize (Redimensionamiento)
- [ ] Efectuar lo propuesto en el documento `ANALISIS_RESIZE_GRILLA.md`. Envolver la vista interior de los widgets en el motor de render con un componente `ResizableNode` que consuma `react-resizable`.
- [ ] Configurar los saltos del redimensionamiento en grillas horizontales (width de la pantalla / 24 steps).
- [ ] Mostrar los bordes de resize únicamente bajo la validación de estado `isEditMode`.

### Fase D: Restricciones de Dominio
- [ ] **Validación Row/Column**: Confirmar que, en el flujo del nuevo DND, no sea posible meter una Row dentro de otra Row o de una Columna. (Se soluciona declarando sabiamente las propiedades `accept` de `@dnd-kit/react`).
- [ ] **API & Backend**: Armar los conectores que reconstruirán vía red el store (`setGridStructure` e hidratación inicial) para cuando queramos recuperar un tablero persistido en BD.
