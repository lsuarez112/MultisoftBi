export const MOCK_DASHBOARD_RESPONSE = {
  id: 'DASH-001',
  name: 'Dashboard de prueba',
  layouts: {
    default: [
      { i: 'wid-1', x: 0, y: 0, w: 6, h: 8 }, // Un Chart
      { i: 'cont-1', x: 6, y: 0, w: 6, h: 10 }, // Un Contenedor
    ],
  },
  widgetsConfig: {
    'wid-1': {
      id: 'wid-1',
      type: 'CHART',
      parentId: null,
      key: 'bar',
      title: 'Ventas por Zona',
    },
    'cont-1': {
      id: 'cont-1',
      type: 'CONTAINER',
      parentId: null,
      key: 'row',
      title: 'Contenedor RGL Test',
    },
  },
  containerChildren: {
    'cont-1': ['wid-2', 'wid-3'], // Estos widgets viven dentro del contenedor
  },
  // Widgets que no están en la grid principal porque son hijos
  nestedWidgetsConfig: {
    'wid-2': {
      id: 'wid-2',
      type: 'CHART',
      parentId: 'cont-1',
      key: 'kpi',
      title: 'Stock Crítico',
    },
    'wid-3': {
      id: 'wid-3',
      type: 'CHART',
      parentId: 'cont-1',
      key: 'pie',
      title: 'Pedidos Pendientes',
    },
  },
}
