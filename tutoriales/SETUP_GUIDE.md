# Guía Completa de Configuración: Dashboard con Vite + React + TypeScript + Tailwind v4 + shadcn-ui

Esta guía documenta todos los pasos necesarios para replicar este proyecto desde cero. Incluye la configuración completa de todas las tecnologías utilizadas.

---

## 📋 Tabla de Contenidos

1. [Inicialización del Proyecto](#1-inicialización-del-proyecto)
2. [Configuración de Tailwind CSS v4](#2-configuración-de-tailwind-css-v4)
3. [Configuración de shadcn-ui](#3-configuración-de-shadcn-ui)
4. [Instalación de Componentes shadcn](#4-instalación-de-componentes-shadcn)
5. [Inyección de Estilos TweakCN](#5-inyección-de-estilos-tweakcn)
6. [Instalación de Librerías Nucleares](#6-instalación-de-librerías-nucleares)
7. [Configuración del Store de Estado](#7-configuración-del-store-de-estado)
8. [Creación de Componentes de Widgets](#8-creación-de-componentes-de-widgets)
9. [Archivos de Configuración Finales](#9-archivos-de-configuración-finales)

---

## 1. Inicialización del Proyecto

### 1.1 Crear el proyecto con Vite

```bash
pnpm create vite@latest dashboard-app --template react-ts
cd dashboard-app
pnpm install
```

### 1.2 Configurar alias de TypeScript y Vite

**`tsconfig.json`** (agregar paths):
```json
{
  "files": [],
  "references": [
    { "path": "./tsconfig.app.json" },
    { "path": "./tsconfig.node.json" }
  ],
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  }
}
```

**`tsconfig.app.json`** (agregar paths):
```json
{
  "compilerOptions": {
    // ... otras opciones ...
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["src"]
}
```

**`vite.config.ts`** (agregar alias):
```typescript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
})
```

---

## 2. Configuración de Tailwind CSS v4

### 2.1 Instalar dependencias

```bash
pnpm add -D tailwindcss @tailwindcss/vite
```

**⚠️ IMPORTANTE**: Con Tailwind v4, NO usamos PostCSS. Usamos el plugin de Vite directamente.

### 2.2 Configurar Vite con el plugin de Tailwind

**`vite.config.ts`** (actualizar):
```typescript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(), // Plugin de Tailwind v4
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
})
```

### 2.3 Crear archivo `tailwind.config.js`

**`tailwind.config.js`**:
```javascript
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}
```

### 2.4 Configurar CSS base

**`src/index.css`** (estructura inicial):
```css
@import "tailwindcss/preflight";
@import "tailwindcss";
```

**⚠️ NOTA**: En Tailwind v4:
- NO uses `@tailwind base/components/utilities` (deprecado en v4)
- Usa `@import "tailwindcss/preflight"` y `@import "tailwindcss"`
- NO uses `@import "tw-animate-css"` (esto causa error)
- Los plugins se configuran en `tailwind.config.js` (ver sección 2.5)
- NO necesitas archivo `postcss.config.js` o `postcss.config.mjs`

### 2.5 Configurar plugins en tailwind.config.js

**`tailwind.config.js`** (actualizar con plugins):
```javascript
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [
    require("tailwindcss-animate"),
  ],
}
```

---

## 3. Configuración de shadcn-ui

### 3.1 Inicializar shadcn-ui

```bash
pnpm dlx shadcn@latest init --defaults
```

Cuando se ejecute interactivamente, usa:
- **Style**: `New York`
- **Base Color**: `Slate`
- **CSS Variables**: `Yes` ⚠️ (CRÍTICO)

### 3.2 Verificar `components.json`

**`components.json`** (debe quedar así):
```json
{
  "$schema": "https://ui.shadcn.com/schema.json",
  "style": "new-york",
  "rsc": false,
  "tsx": true,
  "tailwind": {
    "config": "tailwind.config.js",
    "css": "src/index.css",
    "baseColor": "slate",
    "cssVariables": true,
    "prefix": ""
  },
  "iconLibrary": "lucide",
  "aliases": {
    "components": "@/components",
    "utils": "@/lib/utils",
    "ui": "@/components/ui",
    "lib": "@/lib",
    "hooks": "@/hooks"
  },
  "registries": {}
}
```

---

## 4. Instalación de Componentes shadcn

### 4.1 Instalar componentes base

```bash
pnpm dlx shadcn@latest add button card separator skeleton dropdown-menu switch dialog scroll-area input select label table checkbox
```

Esto creará los componentes en `src/components/ui/` y el archivo `src/lib/utils.ts` con la función `cn()`.

**⚠️ NOTA**: El componente `table` es necesario para los widgets de tabla.

---

## 5. Inyección de Estilos TweakCN

### 5.1 Reemplazar contenido de `src/index.css`

**`src/index.css`** (reemplazar TODO el contenido con):

```css
@import "tailwindcss/preflight";
@import "tailwindcss";

:root {
  --background: oklch(1.0000 0 0);
  --foreground: oklch(0.3211 0 0);
  --card: oklch(1.0000 0 0);
  --card-foreground: oklch(0.3211 0 0);
  --popover: oklch(1.0000 0 0);
  --popover-foreground: oklch(0.3211 0 0);
  --primary: oklch(0.6231 0.1880 259.8145);
  --primary-foreground: oklch(1.0000 0 0);
  --secondary: oklch(0.9670 0.0029 264.5419);
  --secondary-foreground: oklch(0.4461 0.0263 256.8018);
  --muted: oklch(0.9846 0.0017 247.8389);
  --muted-foreground: oklch(0.5510 0.0234 264.3637);
  --accent: oklch(0.9514 0.0250 236.8242);
  --accent-foreground: oklch(0.3791 0.1378 265.5222);
  --destructive: oklch(0.6368 0.2078 25.3313);
  --destructive-foreground: oklch(1.0000 0 0);
  --border: oklch(0.9276 0.0058 264.5313);
  --input: oklch(0.9276 0.0058 264.5313);
  --ring: oklch(0.6231 0.1880 259.8145);
  --chart-1: oklch(0.6231 0.1880 259.8145);
  --chart-2: oklch(0.5461 0.2152 262.8809);
  --chart-3: oklch(0.4882 0.2172 264.3763);
  --chart-4: oklch(0.4244 0.1809 265.6377);
  --chart-5: oklch(0.3791 0.1378 265.5222);
  --sidebar: oklch(0.9846 0.0017 247.8389);
  --sidebar-foreground: oklch(0.3211 0 0);
  --sidebar-primary: oklch(0.6231 0.1880 259.8145);
  --sidebar-primary-foreground: oklch(1.0000 0 0);
  --sidebar-accent: oklch(0.9514 0.0250 236.8242);
  --sidebar-accent-foreground: oklch(0.3791 0.1378 265.5222);
  --sidebar-border: oklch(0.9276 0.0058 264.5313);
  --sidebar-ring: oklch(0.6231 0.1880 259.8145);
  --font-sans: Inter, sans-serif;
  --font-serif: Source Serif 4, serif;
  --font-mono: JetBrains Mono, monospace;
  --radius: 0.3rem;
  --shadow-x: 0;
  --shadow-y: 1px;
  --shadow-blur: 3px;
  --shadow-spread: 0px;
  --shadow-opacity: 0.1;
  --shadow-color: oklch(0 0 0);
  --shadow-2xs: 0 1px 3px 0px hsl(0 0% 0% / 0.05);
  --shadow-xs: 0 1px 3px 0px hsl(0 0% 0% / 0.05);
  --shadow-sm: 0 1px 3px 0px hsl(0 0% 0% / 0.10), 0 1px 2px -1px hsl(0 0% 0% / 0.10);
  --shadow: 0 1px 3px 0px hsl(0 0% 0% / 0.10), 0 1px 2px -1px hsl(0 0% 0% / 0.10);
  --shadow-md: 0 1px 3px 0px hsl(0 0% 0% / 0.10), 0 2px 4px -1px hsl(0 0% 0% / 0.10);
  --shadow-lg: 0 1px 3px 0px hsl(0 0% 0% / 0.10), 0 4px 6px -1px hsl(0 0% 0% / 0.10);
  --shadow-xl: 0 1px 3px 0px hsl(0 0% 0% / 0.10), 0 8px 10px -1px hsl(0 0% 0% / 0.10);
  --shadow-2xl: 0 1px 3px 0px hsl(0 0% 0% / 0.25);
  --tracking-normal: 0em;
  --spacing: 0.25rem;
}

.dark {
  --background: oklch(0.2046 0 0);
  --foreground: oklch(0.9219 0 0);
  --card: oklch(0.2686 0 0);
  --card-foreground: oklch(0.9219 0 0);
  --popover: oklch(0.2686 0 0);
  --popover-foreground: oklch(0.9219 0 0);
  --primary: oklch(0.6231 0.1880 259.8145);
  --primary-foreground: oklch(1.0000 0 0);
  --secondary: oklch(0.2686 0 0);
  --secondary-foreground: oklch(0.9219 0 0);
  --muted: oklch(0.2393 0 0);
  --muted-foreground: oklch(0.7155 0 0);
  --accent: oklch(0.3791 0.1378 265.5222);
  --accent-foreground: oklch(0.8823 0.0571 254.1284);
  --destructive: oklch(0.6368 0.2078 25.3313);
  --destructive-foreground: oklch(1.0000 0 0);
  --border: oklch(0.3715 0 0);
  --input: oklch(0.3715 0 0);
  --ring: oklch(0.6231 0.1880 259.8145);
  --chart-1: oklch(0.7137 0.1434 254.6240);
  --chart-2: oklch(0.6231 0.1880 259.8145);
  --chart-3: oklch(0.5461 0.2152 262.8809);
  --chart-4: oklch(0.4882 0.2172 264.3763);
  --chart-5: oklch(0.4244 0.1809 265.6377);
  --sidebar: oklch(0.2046 0 0);
  --sidebar-foreground: oklch(0.9219 0 0);
  --sidebar-primary: oklch(0.6231 0.1880 259.8145);
  --sidebar-primary-foreground: oklch(1.0000 0 0);
  --sidebar-accent: oklch(0.3791 0.1378 265.5222);
  --sidebar-accent-foreground: oklch(0.8823 0.0571 254.1284);
  --sidebar-border: oklch(0.3715 0 0);
  --sidebar-ring: oklch(0.6231 0.1880 259.8145);
  --font-sans: Inter, sans-serif;
  --font-serif: Source Serif 4, serif;
  --font-mono: JetBrains Mono, monospace;
  --radius: 0.3rem;
  --shadow-x: 0;
  --shadow-y: 1px;
  --shadow-blur: 3px;
  --shadow-spread: 0px;
  --shadow-opacity: 0.1;
  --shadow-color: oklch(0 0 0);
  --shadow-2xs: 0 1px 3px 0px hsl(0 0% 0% / 0.05);
  --shadow-xs: 0 1px 3px 0px hsl(0 0% 0% / 0.05);
  --shadow-sm: 0 1px 3px 0px hsl(0 0% 0% / 0.10), 0 1px 2px -1px hsl(0 0% 0% / 0.10);
  --shadow: 0 1px 3px 0px hsl(0 0% 0% / 0.10), 0 1px 2px -1px hsl(0 0% 0% / 0.10);
  --shadow-md: 0 1px 3px 0px hsl(0 0% 0% / 0.10), 0 2px 4px -1px hsl(0 0% 0% / 0.10);
  --shadow-lg: 0 1px 3px 0px hsl(0 0% 0% / 0.10), 0 4px 6px -1px hsl(0 0% 0% / 0.10);
  --shadow-xl: 0 1px 3px 0px hsl(0 0% 0% / 0.10), 0 8px 10px -1px hsl(0 0% 0% / 0.10);
  --shadow-2xl: 0 1px 3px 0px hsl(0 0% 0% / 0.25);
}

@theme inline {
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --color-card: var(--card);
  --color-card-foreground: var(--card-foreground);
  --color-popover: var(--popover);
  --color-popover-foreground: var(--popover-foreground);
  --color-primary: var(--primary);
  --color-primary-foreground: var(--primary-foreground);
  --color-secondary: var(--secondary);
  --color-secondary-foreground: var(--secondary-foreground);
  --color-muted: var(--muted);
  --color-muted-foreground: var(--muted-foreground);
  --color-accent: var(--accent);
  --color-accent-foreground: var(--accent-foreground);
  --color-destructive: var(--destructive);
  --color-destructive-foreground: var(--destructive-foreground);
  --color-border: var(--border);
  --color-input: var(--input);
  --color-ring: var(--ring);
  --color-chart-1: var(--chart-1);
  --color-chart-2: var(--chart-2);
  --color-chart-3: var(--chart-3);
  --color-chart-4: var(--chart-4);
  --color-chart-5: var(--chart-5);
  --color-sidebar: var(--sidebar);
  --color-sidebar-foreground: var(--sidebar-foreground);
  --color-sidebar-primary: var(--sidebar-primary);
  --color-sidebar-primary-foreground: var(--sidebar-primary-foreground);
  --color-sidebar-accent: var(--sidebar-accent);
  --color-sidebar-accent-foreground: var(--sidebar-accent-foreground);
  --color-sidebar-border: var(--sidebar-border);
  --color-sidebar-ring: var(--sidebar-ring);

  --font-sans: var(--font-sans);
  --font-mono: var(--font-mono);
  --font-serif: var(--font-serif);

  --radius-sm: calc(var(--radius) - 4px);
  --radius-md: calc(var(--radius) - 2px);
  --radius-lg: var(--radius);
  --radius-xl: calc(var(--radius) + 4px);

  --shadow-2xs: var(--shadow-2xs);
  --shadow-xs: var(--shadow-xs);
  --shadow-sm: var(--shadow-sm);
  --shadow: var(--shadow);
  --shadow-md: var(--shadow-md);
  --shadow-lg: var(--shadow-lg);
  --shadow-xl: var(--shadow-xl);
  --shadow-2xl: var(--shadow-2xl);
}

@layer base {
  * {
    @apply border-border outline-ring/50;
  }
  body {
    @apply bg-background text-foreground;
  }
}
```

Este CSS incluye:
- Variables CSS de TweakCN con paleta "Clean Enterprise"
- Modo oscuro configurado
- Fuentes personalizadas (Inter, Source Serif 4, JetBrains Mono)
- Sombras y radios personalizados
- `@theme inline` para mapear variables a Tailwind v4

### 5.2 Añadir tema TweakCN vía shadcn CLI

**Después** de colocar los estilos custom en `index.css`, ejecuta:

```bash
pnpm dlx shadcn@latest add https://tweakcn.com/r/themes/cmkrholsw000804l59m6w76iq
```

Este comando instala/actualiza el tema TweakCN desde la URL del preset y alinea los componentes de shadcn con las variables definidas.

---

## 6. Instalación de Librerías Nucleares

### 6.1 Instalar dependencias de producción

```bash
pnpm add react-grid-layout recharts zustand @tanstack/react-query @tanstack/react-table lucide-react clsx tailwind-merge
```

**⚠️ NOTA**: `@tanstack/react-table` es necesario para los widgets de tabla con funcionalidades avanzadas (ordenamiento, paginación, filtrado).

### 6.2 Instalar tipos TypeScript

```bash
pnpm add -D @types/react-grid-layout
```

**⚠️ NOTA**: Este paquete mostrará un warning de deprecación porque `react-grid-layout` ya incluye sus propios tipos. Está bien dejarlo instalado.

### 6.3 Instalar dependencia para estilos del grid

```bash
pnpm add react-resizable
```

### 6.4 Configurar imports de estilos CSS

**`src/main.tsx`** (agregar al inicio):
```typescript
import 'react-grid-layout/css/styles.css'
import 'react-resizable/css/styles.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

// ... resto del archivo
```

**⚠️ CRÍTICO**: Estos imports son necesarios para que `react-grid-layout` funcione correctamente sin superposiciones visuales.

---

## 7. Configuración del Store de Estado

### 7.1 Crear el store con Zustand

**`src/store/useDashboardStore.ts`**:

```typescript
import { create } from 'zustand'

// Interfaces
export type WidgetType = 'kpi' | 'chart' | 'table' | 'demo'

export interface DashboardWidget {
  id: string
  title: string
  type: WidgetType
  queryId: string
}

export interface LayoutItem {
  i: string
  x: number
  y: number
  w: number
  h: number
}

// Estado y acciones del store
interface DashboardState {
  isEditMode: boolean
  widgets: DashboardWidget[]
  layout: LayoutItem[]

  // Acciones
  toggleEditMode: () => void
  setLayout: (layout: LayoutItem[]) => void
  addWidget: (widget: Omit<DashboardWidget, 'id'>) => void
  removeWidget: (id: string) => void
}

// Datos iniciales: solo CardDemo de prueba
const initialWidgets: DashboardWidget[] = [
  {
    id: 'demo-1',
    title: 'Login',
    type: 'demo',
    queryId: 'demo'
  }
]

const initialLayout: LayoutItem[] = [
  { i: 'demo-1', x: 0, y: 0, w: 4, h: 6 }
]

// Store
export const useDashboardStore = create<DashboardState>((set) => ({
  // Estado inicial
  isEditMode: false,
  widgets: initialWidgets,
  layout: initialLayout,

  // Acciones
  toggleEditMode: () =>
    set((state) => ({
      isEditMode: !state.isEditMode
    })),

  setLayout: (layout) =>
    set(() => ({
      layout
    })),

  addWidget: (widget) => {
    const id = crypto.randomUUID()
    const newWidget: DashboardWidget = {
      id,
      ...widget
    }

    set((state) => {
      // Encuentra la posición Y máxima actual para colocar el nuevo widget al final
      const maxY = state.layout.reduce(
        (max, item) => Math.max(max, item.y + item.h),
        0
      )

      const newLayoutItem: LayoutItem = {
        i: id,
        x: 0,
        y: maxY,
        w: 4,
        h: 2
      }

      return {
        widgets: [...state.widgets, newWidget],
        layout: [...state.layout, newLayoutItem]
      }
    })
  },

  removeWidget: (id) =>
    set((state) => ({
      widgets: state.widgets.filter((widget) => widget.id !== id),
      layout: state.layout.filter((item) => item.i !== id)
    }))
}))
```

---

## 8. Creación de Componentes de Widgets

### 8.1 Instalar @tanstack/react-table

```bash
pnpm add @tanstack/react-table
```

### 8.2 Instalar componente Table de shadcn-ui

```bash
pnpm dlx shadcn@latest add table
```

### 8.3 Crear estructura de componentes de widgets

Crea la carpeta `src/components/widgets/` y los siguientes archivos:

**`src/components/widgets/TableWidget.tsx`** - Widget de tabla con TanStack Table:
- Búsqueda global
- Ordenamiento
- Paginación
- Columnas dinámicas

**`src/components/widgets/ChartWidget.tsx`** - Widget de gráficos con Recharts:
- Soporte para gráficos de barras y líneas
- Responsive
- Tooltips personalizados

**`src/components/widgets/KpiWidget.tsx`** - Widget KPI:
- Número grande destacado
- Indicador de tendencia con iconos
- Colores verde/rojo según tendencia

**`src/components/widgets/CardWidget.tsx`** - Widget de card genérico:
- Card de ejemplo con header, content y footer
- Usa componentes de shadcn/ui

**`src/components/widgets/SmartWidget.tsx`** - Orquestador de widgets:
- Renderiza el widget correcto según el tipo ('kpi', 'chart', 'table')
- Botón de eliminar en modo edición
- Envuelto en Card de shadcn

### 8.4 Crear componente CardDemo (opcional)

**`src/components/CardDemo.tsx`** - Componente de demostración:
- Card de ejemplo para pruebas iniciales
- Similar a CardWidget pero como componente independiente
- Útil para desarrollo y testing

### 8.5 Actualizar DashboardGrid

**`src/components/dashboard/DashboardGrid.tsx`** debe usar `react-grid-layout` con el store de Zustand.

**Importaciones necesarias:**
```typescript
import { Responsive, WidthProvider } from 'react-grid-layout/legacy'
import type { Layout, LayoutItem, ResponsiveLayouts } from 'react-grid-layout/legacy'
import { useDashboardStore } from '@/store/useDashboardStore'
import type { LayoutItem as StoreLayoutItem } from '@/store/useDashboardStore'
```

**Ejemplo de uso con CardDemo (para desarrollo inicial):**
```typescript
import { CardDemo } from '@/components/CardDemo'

const ResponsiveGridLayout = WidthProvider(Responsive)

export function DashboardGrid() {
  const { layout, widgets, isEditMode, setLayout } = useDashboardStore()

  const handleLayoutChange = (
    _layout: Layout,
    allLayouts: ResponsiveLayouts<Breakpoints>
  ) => {
    const lgLayout = allLayouts.lg
    if (lgLayout?.length) {
      const converted: StoreLayoutItem[] = lgLayout.map((item: LayoutItem) => ({
        i: item.i,
        x: item.x,
        y: item.y,
        w: item.w,
        h: item.h
      }))
      setLayout(converted)
    }
  }

  return (
    <ResponsiveGridLayout
      className="layout"
      layouts={{ lg: layout }}
      breakpoints={{ lg: 1200, md: 996, sm: 768, xs: 480, xxs: 0 }}
      cols={{ lg: 12, md: 10, sm: 6, xs: 4, xxs: 2 }}
      rowHeight={60}
      isDraggable={isEditMode}
      isResizable={isEditMode}
      onLayoutChange={handleLayoutChange}
    >
      {widgets.map((widget) => (
        <div key={widget.id} className="w-full h-full">
          <CardDemo />
        </div>
      ))}
    </ResponsiveGridLayout>
  )
}
```

**Para usar SmartWidget en producción:**
```typescript
import { SmartWidget } from '@/components/widgets/SmartWidget'

// ... resto del código ...

{widgets.map((widget) => (
  <div key={widget.id} className="w-full h-full">
    <SmartWidget
      widgetId={widget.id}
      type={widget.type}
      title={widget.title}
      data={getWidgetData(widget.id, widget.type)}
    />
  </div>
))}
```

**Función helper para datos mock:**
```typescript
function getWidgetData(widgetId: string, type: string) {
  switch (widgetId) {
    case '1': // KPI
      return { value: 125000, trend: 12.5, trendLabel: 'vs mes anterior' }
    case '2': // Chart
      return [
        { name: 'Ene', value: 4000 },
        { name: 'Feb', value: 3000 },
        // ... más datos
      ]
    case '3': // Table
      return [
        { id: 1, cliente: 'Juan Pérez', producto: 'Producto A', monto: 1500 },
        // ... más datos
      ]
    default:
      return null
  }
}
```

---

## 9. Crear Componente App Principal

### 9.1 Configurar App.tsx

**`src/App.tsx`** debe incluir el header con el botón de edición y el DashboardGrid:

```typescript
import { DashboardGrid } from '@/components/dashboard/DashboardGrid'
import { Button } from '@/components/ui/button'
import { useDashboardStore } from '@/store/useDashboardStore'

function App() {
  const { isEditMode, toggleEditMode } = useDashboardStore()

  return (
    <div className="min-h-screen bg-background p-8">
      <header className="mb-8 flex justify-between items-center">
        <h1 className="text-3xl font-bold text-foreground">Mi Dashboard</h1>
        <Button
          onClick={toggleEditMode}
          variant={isEditMode ? 'destructive' : 'default'}
        >
          {isEditMode ? 'Guardar Diseño' : 'Editar Tablero'}
        </Button>
      </header>
      <DashboardGrid />
    </div>
  )
}

export default App
```

---

## 10. Archivos de Configuración Finales

### 10.1 `package.json` (dependencias finales)

```json
{
  "dependencies": {
    "@radix-ui/react-checkbox": "^1.1.3",
    "@radix-ui/react-dialog": "^1.1.15",
    "@radix-ui/react-dropdown-menu": "^2.1.16",
    "@radix-ui/react-label": "^2.1.8",
    "@radix-ui/react-scroll-area": "^1.2.10",
    "@radix-ui/react-select": "^2.2.6",
    "@radix-ui/react-separator": "^1.1.8",
    "@radix-ui/react-slot": "^1.2.4",
    "@radix-ui/react-switch": "^1.2.6",
    "@tanstack/react-query": "^5.90.17",
    "@tanstack/react-table": "^8.21.3",
    "class-variance-authority": "^0.7.1",
    "clsx": "^2.1.1",
    "lucide-react": "^0.562.0",
    "react": "^19.2.0",
    "react-dom": "^19.2.0",
    "react-grid-layout": "^2.2.2",
    "react-resizable": "^3.1.3",
    "recharts": "^3.6.0",
    "tailwind-merge": "^3.4.0",
    "tailwindcss-animate": "^1.0.7",
    "zustand": "^5.0.10"
  },
  "devDependencies": {
    "@eslint/js": "^9.39.1",
    "@tailwindcss/postcss": "^4.1.18",
    "@tailwindcss/vite": "^4.1.18",
    "@types/node": "^24.10.1",
    "@types/react": "^19.2.5",
    "@types/react-dom": "^19.2.3",
    "@types/react-grid-layout": "^2.1.0",
    "@vitejs/plugin-react": "^5.1.1",
    "autoprefixer": "^10.4.23",
    "eslint": "^9.39.1",
    "eslint-plugin-react-hooks": "^7.0.1",
    "eslint-plugin-react-refresh": "^0.4.24",
    "globals": "^16.5.0",
    "postcss": "^8.5.6",
    "tailwindcss": "^4.1.18",
    "typescript": "~5.9.3",
    "typescript-eslint": "^8.46.4",
    "vite": "^7.2.4"
  }
}
```

### 10.2 `vite.config.ts` (configuración final)

```typescript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
})
```

### 10.3 `tailwind.config.js` (configuración final)

```javascript
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [
    require("tailwindcss-animate"),
  ],
}
```

**⚠️ NOTA**: El plugin `tailwindcss-animate` debe estar configurado aquí, no en el CSS con `@plugin`.

### 10.4 `components.json` (configuración final)

```json
{
  "$schema": "https://ui.shadcn.com/schema.json",
  "style": "new-york",
  "rsc": false,
  "tsx": true,
  "tailwind": {
    "config": "tailwind.config.js",
    "css": "src/index.css",
    "baseColor": "slate",
    "cssVariables": true,
    "prefix": ""
  },
  "iconLibrary": "lucide",
  "aliases": {
    "components": "@/components",
    "utils": "@/lib/utils",
    "ui": "@/components/ui",
    "lib": "@/lib",
    "hooks": "@/hooks"
  },
  "registries": {}
}
```

---

## 🔧 Comandos Rápidos de Referencia

```bash
# Inicializar proyecto
pnpm create vite@latest dashboard-app --template react-ts
cd dashboard-app
pnpm install

# Instalar Tailwind v4
pnpm add -D tailwindcss @tailwindcss/vite

# Inicializar shadcn-ui
pnpm dlx shadcn@latest init --defaults

# Instalar componentes shadcn
pnpm dlx shadcn@latest add button card separator skeleton dropdown-menu switch dialog scroll-area input select label table checkbox

# Instalar librerías nucleares
pnpm add react-grid-layout recharts zustand @tanstack/react-query @tanstack/react-table lucide-react clsx tailwind-merge react-resizable
pnpm add -D @types/react-grid-layout

# Iniciar servidor de desarrollo
pnpm dev
```

---

## ⚠️ Problemas Comunes y Soluciones

### Error: "Can't resolve 'tailwindcss' directly as a PostCSS plugin"

**Solución**: NO uses PostCSS. Usa `@tailwindcss/vite` como plugin de Vite directamente.

### Error: "Can't resolve 'tw-animate-css'"

**Solución**: Elimina `@import "tw-animate-css";`. En Tailwind v4 usa solo `@plugin "tailwindcss-animate"`.

### Error: "Can't resolve 'react-resizable/css/styles.css'"

**Solución**: Instala `react-resizable` explícitamente: `pnpm add react-resizable`

### Error: "Missing './lib/utils/WidthProvider' specifier in 'react-grid-layout' package"

**Solución**: En react-grid-layout v2.x, importa desde `react-grid-layout/legacy`:
```typescript
import { Responsive, WidthProvider } from 'react-grid-layout/legacy'
```

### Error: "'@tailwind base' is no longer available in v4"

**Solución**: En Tailwind v4, usa:
```css
@import "tailwindcss/preflight";
@import "tailwindcss";
```
En lugar de `@tailwind base/components/utilities`.

### Error: "Unknown at rule @plugin"

**Solución**: Mueve los plugins a `tailwind.config.js`:
```javascript
export default {
  plugins: [
    require("tailwindcss-animate"),
  ],
}
```

### Los widgets se superponen

**Solución**: Asegúrate de importar los estilos CSS en `main.tsx`:
```typescript
import 'react-grid-layout/css/styles.css'
import 'react-resizable/css/styles.css'
```

---

## ✅ Checklist Final

- [ ] Proyecto Vite + React + TypeScript creado
- [ ] Alias `@/*` configurado en TypeScript y Vite
- [ ] Tailwind CSS v4 instalado y configurado con plugin de Vite
- [ ] shadcn-ui inicializado con CSS Variables habilitado
- [ ] Componentes shadcn instalados
- [ ] CSS de TweakCN inyectado en `index.css`
- [ ] Librerías nucleares instaladas
- [ ] Estilos CSS de react-grid-layout importados
- [ ] Store de Zustand creado
- [ ] @tanstack/react-table instalado
- [ ] Componente table de shadcn instalado
- [ ] Componente checkbox de shadcn instalado (si se requiere)
- [ ] Componentes de widgets creados (TableWidget, ChartWidget, KpiWidget, CardWidget, SmartWidget)
- [ ] Componente CardDemo creado (opcional, para desarrollo)
- [ ] DashboardGrid configurado con react-grid-layout
- [ ] Store de Zustand con tipos correctos (incluyendo 'demo')
- [ ] Servidor de desarrollo funcionando sin errores

---

## 📚 Recursos Adicionales

- [Tailwind CSS v4 Docs](https://tailwindcss.com/docs)
- [shadcn/ui Docs](https://ui.shadcn.com)
- [Zustand Docs](https://zustand-demo.pmnd.rs)
- [React Grid Layout Docs](https://github.com/react-grid-layout/react-grid-layout)
- [TanStack Table Docs](https://tanstack.com/table/latest)
- [Recharts Docs](https://recharts.org/)
- [TweakCN](https://tweakcn.com) - Generador de paletas CSS

---

**Última actualización**: 2026-01-23
**Versión del proyecto**: 0.0.0
**Node Version**: 18+ recomendado

---

## 📝 Notas Adicionales

### Importación de react-grid-layout

En `react-grid-layout` v2.2.2, `WidthProvider` se importa desde el módulo legacy:

```typescript
import { Responsive, WidthProvider } from 'react-grid-layout/legacy'
const ResponsiveGridLayout = WidthProvider(Responsive)
```

### Estructura de Componentes Creada

```
src/
├── components/
│   ├── dashboard/
│   │   └── DashboardGrid.tsx
│   ├── ui/          (componentes shadcn)
│   ├── widgets/
│   │   ├── TableWidget.tsx
│   │   ├── ChartWidget.tsx
│   │   ├── KpiWidget.tsx
│   │   ├── CardWidget.tsx
│   │   └── SmartWidget.tsx
│   └── CardDemo.tsx  (componente de demostración)
├── store/
│   └── useDashboardStore.ts
└── lib/
    └── utils.ts
```

### Dependencias Adicionales Instaladas

- `@tanstack/react-table` - Para widgets de tabla avanzados
- Componente `table` de shadcn-ui - Componentes primitivos de tabla
- `@radix-ui/react-checkbox` - Para componentes checkbox (si se usa)

### Importación de react-grid-layout

En `react-grid-layout` v2.2.2, `WidthProvider` se importa desde el módulo legacy:

```typescript
import { Responsive, WidthProvider } from 'react-grid-layout/legacy'
import type { Layout, LayoutItem, ResponsiveLayouts } from 'react-grid-layout/legacy'
const ResponsiveGridLayout = WidthProvider(Responsive)
```

### Tipos de Widgets Soportados

El proyecto soporta los siguientes tipos de widgets:
- `'kpi'` - Widget de indicador clave de rendimiento
- `'chart'` - Widget de gráficos (barras, líneas, etc.)
- `'table'` - Widget de tabla con funcionalidades avanzadas
- `'demo'` - Widget de demostración (CardDemo)
