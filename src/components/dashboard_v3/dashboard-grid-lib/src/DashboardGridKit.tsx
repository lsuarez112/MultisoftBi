import React, { useMemo, useState } from 'react';
import { Resizable } from 're-resizable';
import { DashboardGridKitProps } from './types';
import {
  canAcceptChild,
  deleteNode,
  moveItemInLayout,
  resizeItemInLayout,
} from './utils';
import './styles.css';

type DragPayload = {
  nodeId?: string;
  sourceParentId?: string;
  isNew?: boolean;
  widgetKind?: string;
  widgetKey?: string;
};

const DEFAULT_COLUMNS = 12;
const DEFAULT_COLUMN_WIDTH = 84;
const DEFAULT_ROW_HEIGHT = 56;
const DEFAULT_GAP = 12;
const DEFAULT_MAX_ITEM_HEIGHT = 6;

function readDragPayload(event: React.DragEvent): DragPayload | null {
  const raw = event.dataTransfer.getData('application/x-dashboard-grid-item');
  if (!raw) return null;
  try {
    return JSON.parse(raw) as DragPayload;
  } catch {
    return null;
  }
}

export default function DashboardGridKit({
  value,
  onChange,
  columns = DEFAULT_COLUMNS,
  columnWidth = DEFAULT_COLUMN_WIDTH,
  rowHeightUnit = DEFAULT_ROW_HEIGHT,
  gap = DEFAULT_GAP,
  maxItemHeight = DEFAULT_MAX_ITEM_HEIGHT,
  onDropNewItem,
  renderNodeContent,
}: DashboardGridKitProps) {
  const [activeTabByTabsId, setActiveTabByTabsId] = useState<Record<string, string>>(
    {},
  );

  const tabsChildrenLookup = useMemo(() => {
    const next: Record<string, string[]> = {};
    Object.values(value.nodes).forEach(node => {
      if (node.type === 'TABS') next[node.id] = node.children;
    });
    return next;
  }, [value.nodes]);

  const getActiveTab = (tabsId: string) => {
    const children = tabsChildrenLookup[tabsId] || [];
    if (!children.length) return '';
    return activeTabByTabsId[tabsId] || children[0];
  };

  const onDropToSlot = (
    event: React.DragEvent,
    parentId: string,
    index: number,
  ) => {
    event.preventDefault();
    const payload = readDragPayload(event);
    if (!payload) return;

    if (payload.isNew && onDropNewItem) {
      onDropNewItem(parentId, index, payload);
      return;
    }

    if (!payload.nodeId || !payload.sourceParentId) return;

    if (!canAcceptChild(value, parentId, payload.nodeId)) return;

    const next = moveItemInLayout(value, {
      nodeId: payload.nodeId,
      sourceParentId: payload.sourceParentId,
      destinationParentId: parentId,
      destinationIndex: index,
    });
    onChange(next);
  };

  const renderNode = (nodeId: string, parentId: string, depth: number) => {
    const node = value.nodes[nodeId];
    if (!node) return null;

    const isLeaf = node.children.length === 0;
    const width = node.width || 12;
    const height = node.height || 2;
    const pixelWidth = width * columnWidth + (width - 1) * gap;
    const pixelHeight = height * rowHeightUnit;

    const handleDragStart = (event: React.DragEvent) => {
      const payload: DragPayload = {
        nodeId: node.id,
        sourceParentId: parentId,
      };
      event.dataTransfer.effectAllowed = 'move';
      event.dataTransfer.setData(
        'application/x-dashboard-grid-item',
        JSON.stringify(payload),
      );
    };

    const parentType = value.nodes[parentId]?.type;
    const shouldUseNodeWidth =
      parentType === 'ROW' ||
      // Columns should keep their own width even when parent is TAB/GRID.
      (node.type === 'COLUMN' &&
        (parentType === 'TAB' || parentType === 'GRID' || parentType === 'COLUMN'));

    const wrapperStyle: React.CSSProperties = {
      gridColumn: shouldUseNodeWidth
        ? `span ${Math.min(width, columns)}`
        : 'span 12',
      marginLeft: depth > 0 ? 4 : 0,
    };

    const isResizable = node.type === 'CHART' || node.type === 'MARKDOWN' || node.type === 'COLUMN';
    const nodeClass = `dgk-card dgk-node-${node.type.toLowerCase()}`;
    const canDelete = node.type !== 'GRID' && node.type !== 'ROOT';
    const isRow = node.type === 'ROW';
    const childrenContainerClass = isRow
      ? 'dgk-children dgk-children-row'
      : 'dgk-children dgk-children-column';
    const rowCapacity = node.width || 12;
    const rowUsed = isRow
      ? node.children.reduce((acc, id) => acc + (value.nodes[id]?.width || 3), 0)
      : 0;
    const rowRemaining = isRow ? Math.max(0, rowCapacity - rowUsed) : 0;
    const rowChildren = node.children;
    const rowBoundaries = isRow
      ? rowChildren.reduce<number[]>(
          (acc, childId) => {
            const prev = acc[acc.length - 1] || 0;
            const widthUsed = value.nodes[childId]?.width || 3;
            acc.push(Math.min(12, prev + widthUsed));
            return acc;
          },
          [0],
        )
      : [];

    const body = (
      <div className={nodeClass}>
        <div className="dgk-card-header" draggable onDragStart={handleDragStart}>
          <span>
            {node.title} <small>({node.type})</small>
          </span>
          <div className="dgk-header-actions">
            <span>
              {width}x{height}
            </span>
            {canDelete && (
              <button
                type="button"
                className="dgk-delete-btn"
                onClick={event => {
                  event.preventDefault();
                  event.stopPropagation();
                  onChange(deleteNode(value, node.id));
                }}
                title="Delete node"
              >
                x
              </button>
            )}
          </div>
        </div>
        <div className="dgk-card-body">
          {renderNodeContent ? renderNodeContent(node) : (node.content || `${node.type} dummy`)}
          {node.type === 'TABS' && (
            <div className="dgk-tabs-nav">
              {node.children.map(tabId => (
                <button
                  key={tabId}
                  type="button"
                  className={`dgk-tab-btn ${
                    getActiveTab(node.id) === tabId ? 'dgk-tab-btn-active' : ''
                  }`}
                  onClick={() =>
                    setActiveTabByTabsId(prev => ({ ...prev, [node.id]: tabId }))
                  }
                >
                  {value.nodes[tabId]?.title || tabId}
                </button>
              ))}
            </div>
          )}
          {!isLeaf && (
            <div className={childrenContainerClass}>
              {rowChildren.map(childId => (
                <React.Fragment key={childId}>
                  {(node.type !== 'TABS' || childId === getActiveTab(node.id)) &&
                    renderNode(childId, node.id, depth + 1)}
                </React.Fragment>
              ))}
              {!isRow &&
                node.children.map((_, index) => (
                  <div
                    key={`slot-${node.id}-${index}`}
                    className="dgk-slot dgk-slot-column"
                    onDragOver={event => event.preventDefault()}
                    onDrop={event => onDropToSlot(event, node.id, index)}
                  />
                ))}
              {!isRow && (
                <div
                  className="dgk-slot dgk-slot-column"
                  onDragOver={event => event.preventDefault()}
                  onDrop={event => onDropToSlot(event, node.id, node.children.length)}
                />
              )}
              {isRow && (
                <div className="dgk-row-slot-overlay">
                  {rowBoundaries.map((boundary, index) => (
                    <div
                      key={`row-slot-${node.id}-${index}`}
                      className="dgk-slot dgk-slot-row-overlay"
                      style={{ left: `${(boundary / 12) * 100}%` }}
                      onDragOver={event => event.preventDefault()}
                      onDrop={event => onDropToSlot(event, node.id, index)}
                    />
                  ))}
                </div>
              )}
              {isRow && rowRemaining > 0 && (
                <div
                  className="dgk-row-remaining"
                  style={{ gridColumn: `span ${Math.min(rowRemaining, columns)}` }}
                  title={`Espacio libre: ${rowRemaining}/${rowCapacity}`}
                />
              )}
            </div>
          )}
        </div>
      </div>
    );

    if (!isResizable) return <div style={wrapperStyle}>{body}</div>;

    return (
      <div style={wrapperStyle}>
        <Resizable
          size={{ width: pixelWidth, height: pixelHeight }}
          minWidth={columnWidth}
          maxWidth={columns * columnWidth + (columns - 1) * gap}
          minHeight={rowHeightUnit}
          maxHeight={maxItemHeight * rowHeightUnit}
          // Horizontal step must include gutter to match width formula:
          // width = n * columnWidth + (n - 1) * gap
          grid={[columnWidth + gap, rowHeightUnit]}
          enable={{
            top: false,
            right: true,
            bottom: true,
            left: false,
            topRight: false,
            bottomRight: true,
            bottomLeft: false,
            topLeft: false,
          }}
          onResizeStop={(_, __, ___, delta) => {
            const nextWidth = width + Math.round(delta.width / (columnWidth + gap));
            const nextHeight = height + Math.round(delta.height / rowHeightUnit);
            onChange(
              resizeItemInLayout(
                value,
                { nodeId: node.id, width: nextWidth, height: nextHeight },
                columns,
                maxItemHeight,
              ),
            );
          }}
        >
          {body}
        </Resizable>
      </div>
    );
  };

  const root = value.nodes[value.rootId];
  if (!root) return null;

  return (
    <div className="dgk-wrapper">
      <div
        className="dgk-grid"
        style={{
          gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
          gap: `${gap}px`,
        }}
      >
        {root.children.map((nodeId, index) => (
          <React.Fragment key={nodeId}>
            <div
              className="dgk-slot"
              onDragOver={event => event.preventDefault()}
              onDrop={event => onDropToSlot(event, root.id, index)}
            />
            {renderNode(nodeId, root.id, 0)}
          </React.Fragment>
        ))}
        <div
          className="dgk-slot"
          onDragOver={event => event.preventDefault()}
          onDrop={event => onDropToSlot(event, root.id, root.children.length)}
        />
      </div>
    </div>
  );
}
