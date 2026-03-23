import React, { useState } from 'react';
import { DashboardGridKit } from '../src';
import type { LayoutTreeState } from '../src';

const initialState: LayoutTreeState = {
  rootId: 'root',
  nodes: {
    root: { id: 'root', type: 'ROOT', title: 'Root', children: ['grid'] },
    grid: {
      id: 'grid',
      type: 'GRID',
      title: 'Grid',
      children: ['row_1', 'row_2'],
    },
    row_1: {
      id: 'row_1',
      type: 'ROW',
      title: 'Fila 1',
      children: ['card_1', 'card_2', 'card_3'],
      width: 12,
      height: 2,
    },
    row_2: {
      id: 'row_2',
      type: 'ROW',
      title: 'Fila 2',
      children: ['card_4'],
      width: 12,
      height: 2,
    },
    card_1: { id: 'card_1', type: 'CHART', title: 'Ventas', children: [], width: 4, height: 2 },
    card_2: {
      id: 'card_2',
      type: 'CHART',
      title: 'Conversion',
      children: [],
      width: 4,
      height: 2,
    },
    card_3: {
      id: 'card_3',
      type: 'CHART',
      title: 'Usuarios',
      children: [],
      width: 4,
      height: 2,
    },
    card_4: {
      id: 'card_4',
      type: 'CHART',
      title: 'Retencion',
      children: [],
      width: 6,
      height: 3,
    },
  },
};

export default function DemoPage() {
  const [layout, setLayout] = useState(initialState);

  return (
    <div style={{ padding: 20 }}>
      <h2>Dashboard Grid Kit Demo</h2>
      <DashboardGridKit value={layout} onChange={setLayout} />
    </div>
  );
}
