export const GRID_COLUMN_COUNT = 12;
export const GRID_BASE_UNIT = 16;
export const GRID_GUTTER_SIZE = 16;
export const GRID_MIN_COLUMN_COUNT = 1;
export const GRID_MIN_ROW_UNITS = 5;

export const COMPONENT_TYPES = {
  DASHBOARD_ROOT: 'DASHBOARD_ROOT',
  DASHBOARD_GRID: 'DASHBOARD_GRID',
  ROW: 'ROW',
  COLUMN: 'COLUMN',
  TABS: 'TABS',
  TAB: 'TAB',
  CHART: 'CHART',
  MARKDOWN: 'MARKDOWN',
  DIVIDER: 'DIVIDER',
  HEADER: 'HEADER',
  NEW_COMPONENT: 'NEW_COMPONENT', // from catalog
} as const;

export type ComponentType = keyof typeof COMPONENT_TYPES;

export const DASHBOARD_ROOT_ID = 'ROOT_ID';
export const DASHBOARD_GRID_ID = 'GRID_ID';
export const NEW_COMPONENTS_SOURCE_ID = 'NEW_COMPONENTS_SOURCE_ID';
