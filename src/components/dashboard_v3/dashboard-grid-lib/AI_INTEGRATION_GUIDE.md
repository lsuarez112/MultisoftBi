# Dashboard Grid Kit - AI Integration Guide

This guide is written for another AI assistant that needs to integrate this isolated library into a different React project.

## Goal

Integrate a reusable dashboard builder widget with:

- Drag and drop reorder across heterogeneous containers
- Resizing (width and height)
- 12-column responsive-like grid behavior
- Controlled state (`value` + `onChange`)
- Nested layout types: `ROOT`, `GRID`, `ROW`, `COLUMN`, `TABS`, `TAB`, leaf items
- Engine APIs for create/move/delete/resize and validation rules inspired by Superset

## Library Structure

- `src/index.ts`: public exports
- `src/DashboardGridKit.tsx`: main component
- `src/useDashboardLayout.ts`: state hook + actions
- `src/core.ts`: layout rules, depth validation, move/wrap/delete logic
- `src/types.ts`: data contracts
- `src/utils.ts`: pure update helpers
- `src/styles.css`: base styles

## Required Dependencies in Target Project

- `react >= 18`
- `react-dom >= 18`
- `re-resizable`

No Superset dependencies are required.

## Local Standalone Run

From `external/dashboard-grid-lib`:

```bash
npm install
npm run dev
```

Open the URL shown by Vite (usually `http://localhost:5173`).

## Data Contract

Use this state shape (tree by node id):

```ts
type LayoutNodeType =
  | 'ROOT'
  | 'GRID'
  | 'ROW'
  | 'COLUMN'
  | 'TABS'
  | 'TAB'
  | 'CHART'
  | 'MARKDOWN'
  | 'HEADER'
  | 'DIVIDER';

type LayoutNode = {
  id: string;
  type: LayoutNodeType;
  title: string;
  children: string[];
  width?: number;
  height?: number;
  content?: string;
};

type LayoutTreeState = {
  rootId: string;
  nodes: Record<string, LayoutNode>;
};
```

## Minimal Integration Example

```tsx
import React, { useState } from 'react';
import { DashboardGridKit, LayoutTreeState } from 'dashboard-grid-lib';
import 'dashboard-grid-lib/dist/styles.css';

const initialValue: LayoutTreeState = {
  rootId: 'root',
  nodes: {
    root: { id: 'root', type: 'ROOT', title: 'Root', children: ['grid'] },
    grid: { id: 'grid', type: 'GRID', title: 'Grid', children: ['row_1'] },
    row_1: {
      id: 'row_1',
      type: 'ROW',
      title: 'Row 1',
      children: ['a', 'b'],
      width: 12,
      height: 2,
    },
    a: { id: 'a', type: 'CHART', title: 'A', children: [], width: 4, height: 2 },
    b: { id: 'b', type: 'MARKDOWN', title: 'B', children: [], width: 8, height: 2 },
  },
};

export default function DashboardBuilderPage() {
  const [layout, setLayout] = useState(initialValue);

  return (
    <DashboardGridKit
      value={layout}
      onChange={setLayout}
      columns={12}
      columnWidth={84}
      rowHeightUnit={56}
      gap={12}
      maxItemHeight={6}
    />
  );
}
```

## Integration Steps for the AI

1. Copy the `external/dashboard-grid-lib` folder into the target repository.
2. Install dependency `re-resizable`.
3. Wire build tool (tsup/rollup/vite) to emit `dist`.
4. Export from package entrypoint.
5. Import `DashboardGridKit` in a page and pass controlled state.
6. Persist `value` in your app state or backend.

## Using Built-in State Engine

```tsx
import { DashboardGridKit, useDashboardLayout } from 'dashboard-grid-lib';

export default function Page({ initialLayout }) {
  const dashboard = useDashboardLayout(initialLayout, {
    maxColumns: 12,
    maxItemHeight: 6,
  });

  return (
    <DashboardGridKit value={dashboard.state} onChange={dashboard.setState} />
  );
}
```

## Notes and Constraints

- Drag and drop uses native HTML5 DnD API.
- DnD payload MIME key: `application/x-dashboard-grid-item`.
- Parent/child type validation is enforced (`canAcceptChild`), inspired by Superset rules.
- Depth validation is enforced (`isValidChildByDepth`) with `ROOT/GRID/ROW/COLUMN/TABS/TAB` constraints.
- `moveItemInLayout` applies auto-wrap into `ROW` for drops to `GRID`/`TAB` when needed.
- Width and height are snapped by fixed units:
  - width: `columnWidth`
  - height: `rowHeightUnit`
- Resizing is clamped:
  - width between `1..columns`
  - height between `1..maxItemHeight`

## Customization Ideas

- Add row-level actions (duplicate, delete, collapse)
- Add item-level toolbar (clone, delete, configure)
- Replace card body with custom render callback
- Add collision rules (forbid drops based on item type)
- Add keyboard accessibility for DnD

## Troubleshooting

- If items do not move:
  - Confirm drag events are not blocked by parent overlays.
  - Confirm drop slots receive `onDragOver(event.preventDefault())`.
- If resize does not snap as expected:
  - Verify `grid` prop in `Resizable` matches width/height units.
- If styles are missing:
  - Confirm CSS import path is correct in consuming app.
