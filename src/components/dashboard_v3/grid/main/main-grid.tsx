import React from 'react';
import { v4 as uuidv4 } from 'uuid';
import { useDashboardStoreV3 } from '@/store/useDashboardStoreV3';
import DashboardGridKit from '@/components/dashboard_v3/dashboard-grid-lib/src/DashboardGridKit';
import { addChildNode } from '@/components/dashboard_v3/dashboard-grid-lib/src/utils';
import { buildWidgetCard } from './buildWidgetCard';
import type { LayoutNodeType } from '@/components/dashboard_v3/dashboard-grid-lib/src/types';
import { cn } from '@/lib/utils';

export function MainGrid() {
  const { layoutTree, setLayoutTree, isEditMode } = useDashboardStoreV3();

  const handleDropNewItem = (parentId: string, index: number, payload: any) => {
    console.log('[MainGrid] Dropped new item', payload);
    const newId = uuidv4();
    
    let actualType: LayoutNodeType = 'CHART';
    if (payload.widgetKind === 'CONTAINER') {
      const wKey = payload.widgetKey.toUpperCase() as LayoutNodeType;
      if (['ROW', 'COLUMN', 'TABS', 'HEADER', 'DIVIDER'].includes(wKey)) {
        actualType = wKey;
      } else {
        actualType = 'CHART';
      }
    } else if (payload.widgetKey === 'text') {
      actualType = 'MARKDOWN';
    }

    setLayoutTree(
      addChildNode(layoutTree, parentId, newId, actualType, payload.widgetKey || 'Widget', {
        widgetKey: payload.widgetKey,
      })
    );
  };

  return (
    <div className={cn("w-full relative py-2", !isEditMode && "pointer-events-none")}>
      <DashboardGridKit
        value={layoutTree}
        onChange={setLayoutTree}
        onDropNewItem={isEditMode ? handleDropNewItem : undefined}
        renderNodeContent={buildWidgetCard}
      />
    </div>
  );
}
