import React, { useMemo, useState } from 'react';
import DashboardGridKit from './DashboardGridKit';
import type { LayoutNode, LayoutTreeState } from './types';
import { addChildNode } from './utils';

type PresetName = 'executive' | 'marketing' | 'operations';

function node(
  id: string,
  type: LayoutNode['type'],
  title: string,
  children: string[] = [],
  width = 12,
  height = 2,
  content?: string,
): LayoutNode {
  return { id, type, title, children, width, height, content };
}

function buildPresets(): Record<PresetName, LayoutTreeState> {
  return {
    executive: {
      rootId: 'root',
      nodes: {
        root: node('root', 'ROOT', 'Root', ['grid']),
        grid: node('grid', 'GRID', 'Grid', ['row_kpi', 'tabs_main']),
        row_kpi: node(
          'row_kpi',
          'ROW',
          'KPI Row',
          ['rev', 'orders', 'margin', 'churn'],
          12,
          2,
        ),
        rev: node('rev', 'CHART', 'Revenue', [], 3, 2, 'KPI dummy'),
        orders: node('orders', 'CHART', 'Orders', [], 3, 2, 'KPI dummy'),
        margin: node('margin', 'CHART', 'Margin', [], 3, 2, 'KPI dummy'),
        churn: node('churn', 'CHART', 'Churn', [], 3, 2, 'KPI dummy'),
        tabs_main: node('tabs_main', 'TABS', 'Main Tabs', ['tab_sales', 'tab_ops']),
        tab_sales: node(
          'tab_sales',
          'TAB',
          'Sales',
          ['col_sales_left', 'col_sales_right'],
        ),
        col_sales_left: node(
          'col_sales_left',
          'COLUMN',
          'Sales Left',
          ['sales_trend', 'funnel'],
          6,
          4,
        ),
        col_sales_right: node(
          'col_sales_right',
          'COLUMN',
          'Sales Right',
          ['channel_mix', 'cohort'],
          6,
          4,
        ),
        sales_trend: node(
          'sales_trend',
          'CHART',
          'Sales Trend',
          [],
          6,
          3,
          'Line chart dummy',
        ),
        funnel: node('funnel', 'CHART', 'Funnel', [], 6, 3, 'Funnel dummy'),
        channel_mix: node(
          'channel_mix',
          'CHART',
          'Channel Mix',
          [],
          6,
          3,
          'Pie chart dummy',
        ),
        cohort: node('cohort', 'MARKDOWN', 'Cohort Notes', [], 6, 2, 'Markdown dummy'),
        tab_ops: node('tab_ops', 'TAB', 'Operations', ['ops_row']),
        ops_row: node(
          'ops_row',
          'ROW',
          'Ops Row',
          ['tickets', 'sla', 'backlog'],
          12,
          3,
        ),
        tickets: node('tickets', 'CHART', 'Tickets', [], 4, 2, 'Ops KPI'),
        sla: node('sla', 'CHART', 'SLA', [], 4, 2, 'Ops KPI'),
        backlog: node('backlog', 'CHART', 'Backlog', [], 4, 2, 'Ops KPI'),
      },
    },
    marketing: {
      rootId: 'root',
      nodes: {
        root: node('root', 'ROOT', 'Root', ['grid']),
        grid: node('grid', 'GRID', 'Grid', ['tabs_marketing']),
        tabs_marketing: node('tabs_marketing', 'TABS', 'Marketing Tabs', ['tab_acq', 'tab_perf']),
        tab_acq: node('tab_acq', 'TAB', 'Acquisition', ['row_acq']),
        row_acq: node(
          'row_acq',
          'ROW',
          'Acquisition KPIs',
          ['spend', 'cpc', 'leads', 'mql'],
          12,
          2,
        ),
        spend: node('spend', 'CHART', 'Spend', [], 3, 2),
        cpc: node('cpc', 'CHART', 'CPC', [], 3, 2),
        leads: node('leads', 'CHART', 'Leads', [], 3, 2),
        mql: node('mql', 'CHART', 'MQL', [], 3, 2),
        tab_perf: node('tab_perf', 'TAB', 'Performance', ['col_perf_left', 'col_perf_right']),
        col_perf_left: node(
          'col_perf_left',
          'COLUMN',
          'Campaign Column',
          ['campaign_table'],
          7,
          4,
        ),
        col_perf_right: node(
          'col_perf_right',
          'COLUMN',
          'Insights Column',
          ['ctr_by_channel', 'landing_perf'],
          5,
          4,
        ),
        campaign_table: node('campaign_table', 'CHART', 'Campaign Table', [], 7, 4),
        ctr_by_channel: node('ctr_by_channel', 'CHART', 'CTR by Channel', [], 5, 2),
        landing_perf: node('landing_perf', 'MARKDOWN', 'Landing Notes', [], 5, 2),
      },
    },
    operations: {
      rootId: 'root',
      nodes: {
        root: node('root', 'ROOT', 'Root', ['grid']),
        grid: node('grid', 'GRID', 'Grid', ['header_ops', 'row_ops_1', 'row_ops_2', 'tabs_ops']),
        header_ops: node('header_ops', 'HEADER', 'Operations Dashboard', [], 12, 1),
        row_ops_1: node(
          'row_ops_1',
          'ROW',
          'SLA',
          ['tickets', 'response_time', 'resolution_time'],
          12,
          2,
        ),
        tickets: node('tickets', 'CHART', 'Tickets', [], 4, 2),
        response_time: node('response_time', 'CHART', 'Response Time', [], 4, 2),
        resolution_time: node('resolution_time', 'CHART', 'Resolution Time', [], 4, 2),
        row_ops_2: node('row_ops_2', 'ROW', 'Capacity', ['queue_volume', 'agent_load', 'backlog']),
        queue_volume: node('queue_volume', 'CHART', 'Queue Volume', [], 5, 3),
        agent_load: node('agent_load', 'CHART', 'Agent Load', [], 3, 3),
        backlog: node('backlog', 'CHART', 'Backlog', [], 4, 3),
        tabs_ops: node('tabs_ops', 'TABS', 'Ops Detail', ['tab_quality']),
        tab_quality: node('tab_quality', 'TAB', 'Quality', ['row_quality']),
        row_quality: node('row_quality', 'ROW', 'Quality', ['csat', 'qa_score', 'incident_log']),
        csat: node('csat', 'CHART', 'CSAT', [], 3, 2),
        qa_score: node('qa_score', 'CHART', 'QA Score', [], 3, 2),
        incident_log: node('incident_log', 'MARKDOWN', 'Incident Log', [], 6, 3),
      },
    },
  };
}

const pageStyles: React.CSSProperties = {
  fontFamily:
    'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  background: '#f0f2f7',
  minHeight: '100vh',
  padding: '24px',
};

const cardStyles: React.CSSProperties = {
  maxWidth: '1280px',
  margin: '0 auto',
  background: '#fff',
  border: '1px solid #dfe3eb',
  borderRadius: 12,
  padding: 16,
};

const toolbarStyles: React.CSSProperties = {
  display: 'flex',
  gap: 8,
  alignItems: 'center',
  flexWrap: 'wrap',
  marginBottom: 12,
};

const buttonStyles: React.CSSProperties = {
  border: '1px solid #d2d8e3',
  borderRadius: 8,
  background: '#fff',
  padding: '6px 10px',
  cursor: 'pointer',
};

const primaryButtonStyles: React.CSSProperties = {
  ...buttonStyles,
  background: '#2f7cf6',
  color: '#fff',
  borderColor: '#2f7cf6',
};

export default function App() {
  const presets = useMemo(buildPresets, []);
  const [presetName, setPresetName] = useState<PresetName>('executive');
  const [layout, setLayout] = useState<LayoutTreeState>(presets.executive);
  const [showJson, setShowJson] = useState(false);

  const nodes = Object.values(layout.nodes);
  const rowCount = nodes.filter(n => n.type === 'ROW').length;
  const tabsCount = nodes.filter(n => n.type === 'TABS').length;
  const tabCount = nodes.filter(n => n.type === 'TAB').length;
  const itemCount = nodes.filter(
    n => n.type === 'CHART' || n.type === 'MARKDOWN' || n.type === 'HEADER' || n.type === 'DIVIDER',
  ).length;

  const switchPreset = (nextPreset: PresetName) => {
    setPresetName(nextPreset);
    setLayout(presets[nextPreset]);
  };

  const addRowToGrid = () => {
    const id = `row_custom_${Date.now()}`;
    setLayout(prev => addChildNode(prev, 'grid', id, 'ROW', `Custom Row ${rowCount + 1}`));
  };

  const addDummyChartToFirstRow = () => {
    const firstRow = nodes.find(n => n.type === 'ROW');
    if (!firstRow) return;
    const id = `chart_custom_${Date.now()}`;
    setLayout(prev => addChildNode(prev, firstRow.id, id, 'CHART', `Dummy Chart`));
  };

  const copyJson = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(layout, null, 2));
      window.alert('JSON copiado al portapapeles');
    } catch {
      window.alert('No se pudo copiar. Copia manual desde el bloque JSON.');
    }
  };

  return (
    <div style={pageStyles}>
      <div style={cardStyles}>
        <h2 style={{ marginTop: 0 }}>Dashboard Grid Kit - Demo Externa</h2>
        <p style={{ marginTop: 0, color: '#41506b' }}>
          Demo completa con presets de layout y widgets dummy. Podes arrastrar
          items entre filas, reordenar y redimensionar.
        </p>
        <div style={toolbarStyles}>
          <label htmlFor="preset-select" style={{ fontWeight: 600 }}>
            Preset:
          </label>
          <select
            id="preset-select"
            value={presetName}
            onChange={event => switchPreset(event.target.value as PresetName)}
            style={{ ...buttonStyles, minWidth: 180 }}
          >
            <option value="executive">Executive Overview</option>
            <option value="marketing">Marketing Suite</option>
            <option value="operations">Operations Room</option>
          </select>
          <button type="button" style={buttonStyles} onClick={addRowToGrid}>
            Add Row
          </button>
          <button type="button" style={buttonStyles} onClick={addDummyChartToFirstRow}>
            Add Dummy Chart
          </button>
          <button
            type="button"
            style={buttonStyles}
            onClick={() => setShowJson(prev => !prev)}
          >
            {showJson ? 'Hide JSON' : 'Show JSON'}
          </button>
          <button type="button" style={buttonStyles} onClick={copyJson}>
            Copy JSON
          </button>
          <button
            type="button"
            style={primaryButtonStyles}
            onClick={() => switchPreset(presetName)}
          >
            Reset Preset
          </button>
        </div>
        <div style={{ marginBottom: 12, color: '#41506b', fontSize: 13 }}>
          Rows: <strong>{rowCount}</strong> | Tabs: <strong>{tabsCount}</strong> |
          Tab panes: <strong>{tabCount}</strong> | Leaf items:{' '}
          <strong>{itemCount}</strong>
        </div>
        <DashboardGridKit value={layout} onChange={setLayout} />
        {showJson && (
          <pre
            style={{
              marginTop: 16,
              maxHeight: 280,
              overflow: 'auto',
              border: '1px solid #dfe3eb',
              borderRadius: 8,
              background: '#0f172a',
              color: '#d6e2ff',
              padding: 12,
              fontSize: 12,
            }}
          >
            {JSON.stringify(layout, null, 2)}
          </pre>
        )}
      </div>
    </div>
  );
}
