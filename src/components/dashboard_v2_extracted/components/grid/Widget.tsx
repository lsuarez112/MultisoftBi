import React from 'react';
import { useLayoutStore } from '../../store/layoutStore';
import { DragDroppable } from '../../dnd/DragDroppable';
import { ResizableContainer } from '../../resizable/ResizableContainer';
import { GridHandlers } from './handlers/GridHandlers';

interface WidgetProps {
  id: string;
  parentId: string;
  depth: number;
  index: number;
  editMode: boolean;
}

const WIDGET_COLORS = [
  'bg-red-100', 'bg-orange-100', 'bg-amber-100', 'bg-green-100', 
  'bg-emerald-100', 'bg-teal-100', 'bg-cyan-100', 'bg-sky-100', 
  'bg-blue-100', 'bg-indigo-100', 'bg-violet-100', 'bg-purple-100', 
  'bg-fuchsia-100', 'bg-pink-100', 'bg-rose-100'
];

export const Widget: React.FC<WidgetProps> = ({ id, parentId, depth, index, editMode }) => {
  const layout = useLayoutStore(state => state.layout);
  const handleDrop = useLayoutStore(state => state.handleComponentDrop);
  const deleteComponent = useLayoutStore(state => state.deleteComponent);
  const updateMeta = useLayoutStore(state => state.updateComponentMeta);
  
  const component = layout[id];
  const parent = layout[parentId];
  
  if (!component) return null;

  const heightMeta = component.meta?.height || 8;
  const widthMeta = component.meta?.width || 4; // Default span 4 / 12

  // Generate consistent color from ID
  const hash = id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const bgColor = WIDGET_COLORS[hash % WIDGET_COLORS.length];

  return (
    <DragDroppable
      component={component}
      parentComponent={parent}
      depth={depth}
      index={index}
      editMode={editMode}
      disableDrop={true}
      onDrop={handleDrop}
      className={widthMeta ? '' : "relative group/widget w-full"}
    >
      {({ dragSourceRef }) => (
        <ResizableContainer
          id={id}
          adjustableWidth={true}
          adjustableHeight={true}
          widthMultiple={widthMeta}
          heightMultiple={heightMeta}
          onResizeStop={({ widthMultiple, heightMultiple }) => {
            const updates: any = {};
            if (widthMultiple !== null) updates.width = widthMultiple;
            if (heightMultiple !== null) updates.height = heightMultiple;
            if (Object.keys(updates).length > 0) {
              updateMeta(id, updates);
            }
          }}
          editMode={editMode}
          className="flex-shrink-0 relative group/widget"
        >
          <div className={`w-full h-full ${bgColor} border border-slate-300 shadow-sm rounded flex items-center justify-center transition-colors hover:brightness-95`}>
              {editMode && (
                 <GridHandlers variant="component" dragRef={dragSourceRef} onDelete={() => deleteComponent(id, parentId)} />
              )}
              
              <span className="font-semibold text-slate-500">
                 {component.meta?.text || component.type} ({id.split('-').pop()})
              </span>
          </div>
        </ResizableContainer>
      )}
    </DragDroppable>
  );
};
