# Resumen de Mejoras para `Datasets.tsx`

Este documento resume los principales puntos donde se puede mejorar la página de **Dataset** (`src/pages/Datasets.tsx`), organizados por arquitectura, rendimiento y experiencia del desarrollador:

### 1. Modularidad y Sobrecarga del Componente (Archivo demasiado grande)
* **El problema:** El archivo tiene casi 1400 líneas de código y un único componente principal (`Datasets`) que hace de todo. Mezcla la obtención de datos, lógica de transformación, definición de layouts (`ResizablePanels`) y el control exhaustivo del estado de múltiples formualarios y modales.
* **La mejora:** Dividir el monolito en subcomponentes por dominio. El diseño en "3 paneles" es ideal para dividirlo en 3 archivos independientes que se comuniquen mediante *props* o el estore global:
    * Un componente `QuerySidebar` (panel izquierdo con SQL, columnas y palabras clave).
    * Un componente `ConfigTabsPanel` (panel central con la configuración del reporte y componentes).
    * Un componente `PreviewPanel` (panel derecho que renderiza la vista de datos o gráfico).

### 2. Gestión de Estado (Exceso de `useState`)
* **El problema:** El componente maneja aproximadamente 30 hooks de estado (`useState` y `useRef`), combinando el control visual de aperturas de menús y modales (ej. `columnConfigModalOpen`, `confirmDeleteOpen`) con objetos de datos muy complejos (ej. `dynamicFilterValues`, `reportRecords`).
* **La mejora:** Extraer la lógica de interfaz en **Custom Hooks** (por ejemplo, `useDatasetModals` para gestionar qué diálogo abrir) y usar `useReducer` en áreas donde varios estados se actualizan en conjunto (como al ejecutar un reporte donde cambia el "loading", llega la "data" y se actualiza el "estado del UI").

### 3. Rendimiento en Listas (Re-renders)
* **El problema:** Dentro de los `Collapsible` de *Columnas* y *Palabras Clave*, así como en los controles de los filtros dinámicos del panel central, se mapean (`.map()`) elementos con funciones anónimas en línea, por ejemplo `onClick={() => setKeywordModalInitialData({...})}`. Cuando cualquier estado global de ese tremendo componente cambia, todas esas listas se vuelven a renderizar.
* **La mejora:** Extraer las filas de configuración a componentes aislados (ej. `ColumnListItem`, `FilterListItem`). De esta manera, cada ítem de la lista gestiona sus interacciones sin forzar el re-render total, y el código principal queda mucho más limpio.

### 4. Abstracción de Código Condicional (Mucho Switch/Case visual)
* **El problema:** Existen bloques muy grandes de código para renderizar una vista basada en tipos. Esto se ve en el renderizado manual vía la función `WidgetByType` o el `switch(t)` inyectado directamente en el JSX para devolver `FilterNumber`, `FilterDate`, `FilterDrop`, etc.
* **La mejora:** Centralizar los filtros y gráficos en componentes dinámicos como `DynamicFilterControl` a los cuales simplemente les pases en la *prop* el "tipo de dato" y este se encargue del renderizado correcto. Esto oculta la complejidad del archivo central.

### 5. Contenedor de Modales Ocultos
* **El problema:** Al final del JSX principal existen casi medio centenar de líneas repletas de etiquetas de Modales y *Dialogs* (ConfirmDelete, ColumnConfig, KeywordModal, etc.) que complican la lectura del flujo general del árbol de componentes.
* **La mejora:** Mover todos esos modales ya sea dentro del subcomponente específico al que pertenecen, o en un solo componente agrupador `<DatasetDialogs />` que reciba el estado para mostrarlos, reduciendo el ruido del DOM en `Datasets.tsx`.

### 6. UX de Paneles en Pantallas Pequeñas
* **El problema:** Utilizar un `ResizablePanelGroup` estricto en tres columnas con un scroll oculto para toda la página (`h-screen overflow-hidden`) asume que el usuario siempre utilizará esta herramienta en pantallas de escritorio anchas.
* **La mejora:** Implementar responsividad (`responsive design`) ocultando paneles (`hidden md:block`) en viewports más angostos y sustituyéndolos por un Drawer lateral (o modo *stack* vertical), asegurando que la aplicación sea usable desde dispositivos más pequeños.
