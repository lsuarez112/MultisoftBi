# Análisis del Dashboard y Lógica de Carga

## 1. Funcionalidades Principales de la Página
- **Gestión de Layout Interactiva**: Utiliza `react-grid-layout` para proveer una grilla interactiva, redimensionable y arrastrable (Drag & Drop) con soporte responsivo para múltiples resoluciones dictadas por breakpoints personalizados (`desktop`, `tablet`, `mobile`).
- **Modos de Visualización vs Edición**: El estado `isEditMode` aisla la forma en la que los usuarios interactúan. En edición, despliega el catálogo de widgets y bloquea eventos del mouse hacia los gráficos (usando un _cover_) para permitir moverlos fluidamente. En visualización regular, oculta la cuadrícula de configuración y rehabilita la interacción con librerías nativas como Recharts.
- **Arquitectura de Componentes Modulares**: El contenido se divide semánticamente a través de:
  - **Componentes Base Funcionales** (`TableWidget`, `AreaChartWidget`, etc) que resuelven renderizar data real.
  - **Componentes Base de Diseño** (`RowWidget`, `ColumnWidget`, etc) para distribuir el contenido. El **`RowWidget`** ocupa todo el ancho del contenedor por defecto y no puede ser resizeado. El **`ColumnWidget`** ocupa todo el alto de su padre y puede ser resizeado horizontal y verticalmente.
  - El **`WidgetContainer`** que envuelve a cualquier visualización debe ser lo más transparente posible, no agregar bordes, y solo proveer el menú superpuesto con los controles necesarios para borrar o editar el widget en caso de ser necesario.
- **Catálogo Drag & Drop (HTML5)** asignado en el sidebar que inyecta metadatos dentro de `dataTransfer` a la hora de arrastrar.

## 2. Lógica de Carga y Flujo de un Nuevo Widget
Cuando insertamos un elemento pasan estas cosas secuencialmente:
1. **Inicio de Arrastre (Catalog)**: El usuario arrastra un `div`, disparando `onDragStart`. Se envuelve un JSON temporal (`{ type, title }`) persistido como texto.
2. **Disparo en la Grilla base**: La grilla principal acepta únicamente Filas (`Row`). Cuando liberamos el click sobre la malla del `DashboardGrid`, el evento interno dispara la acción `onDrop` y detecta a qué altura de la grilla se soltó para insertar el Row ahí.
3. **Almacenamiento (Zustand Store)**: Disparamos `addWidget`. Dentro de esta función interceptamos el evento para agregar reglas de negocio complejas de la grilla:
   - Si arrastramos a la base de la grilla un widget que no sea un `RowWidget` (ej. un gráfico o un botón), el store le genera dinámicamente un **padre** (`RowWidget`) que lo envuelve para mantener la integridad visual de "lectura horizontal" de la página. El contenedor `Row` permite alojar dentro todos los elementos **a excepción de otro `Row`** para evitar bucles de renderizado y conflictos de grilla.
   - Amarran la relación generando IDs únicos e inyectando `parentId` en el widget secundario.
4. **Ciclo de React (Renderizado)**: Notificada la vista reactiva, `DashboardGrid` filtra los "widgets huérfanos" (sin `parentId`) y renderiza en ellos el `WidgetRenderer` dentro del layout nativo de react-grid. Para un contenedor visual como `RowWidget`, este internamente vuelve a consumir Zustand para obtener a sus hijos y volver a pintarlos interactivamente en su interior.

---

## 3. Análisis del Error "`The result of getSnapshot should be cached to avoid an infinite loop`"

Este es un error de seguridad que provee React (a través de `useSyncExternalStore` que usa Zustand por debajo) cuando detecta que un componente se enganchó en un loop de re-renders perpetuos.

### ¿A qué se debía esto puntualmente?
Miremos cómo consultábamos el store originalmente dentro de `RowWidget.tsx`:

```tsx
const children = useDashboardStore(state => state.widgets.filter(w => w.parentId === widgetId))
```

El principal causante es la función **selectora** que le pasamos al hook. Cada vez que React comprueba esta función contra el estado anterior para ver si hubo modificaciones, devuelve un array de `.filter(...)`. En Javascript, la función `.filter()` **siempre devuelve una nueva referencia en memoria de un arreglo ("un arreglo en una caja de memoria nueva")**.

1. El componente se renderiza por primera vez. Se ejecuta la selectora y devuelve _Array de Memoria X_.
2. Un instante después, Zustand/React llama nuevamente la función para ver si fue consistente. Da de resultado el _Array de Memoria Y_ (porque se invocó `.filter()` construyendo otra copia igual).
3. Zustand le avisa a React _"El estado cambió de X a Y. Tenés que volver a dibujar el RowWidget."_.
4. React lo redibuja perpetuamente, lanzando `Maximum Update depth exceeded - Infinite Loop`.

### ¿Cómo lo solucionamos?

Para arreglarlo evitamos devolver dinámicamente nuevas referencias mapeadas directamente desde el selector de la librería:

```tsx
// Cambio a aplicado: Se aísla el memo por fuera del selector de Zustand
const allWidgets = useDashboardStore(state => state.widgets)
const children = useMemo(() => allWidgets.filter(w => w.parentId === widgetId), [allWidgets, widgetId])
```
