import React from 'react';
import type { LayoutItem } from '../../types/layout';
import { useLayoutStore } from '../../store/layoutStore';
import { DashboardComponent } from '../DashboardComponent';
import { DragDroppable } from '../../dnd/DragDroppable';
import { EmptyDropTarget } from './EmptyDropTarget';
import { GridHandlers } from './handlers/GridHandlers';

interface RowProps {
  id: string;
  parentId: string;
  depth: number;
  index: number;
  editMode: boolean;
}



export const Row: React.FC<RowProps> = ({ id, parentId, depth, index, editMode }) => {
  const layout = useLayoutStore(state => state.layout);
  const handleDrop = useLayoutStore(state => state.handleComponentDrop);
  const deleteComponent = useLayoutStore(state => state.deleteComponent);

  const component = layout[id];
  const parent = layout[parentId];

  if (!component) return null;

  const rowItems = component.children || [];

  return (
    <DragDroppable
      component={component}
      parentComponent={parent}
      depth={depth}
      index={index}
      orientation="row"
      editMode={editMode}
      disableDrop={true}
      onDrop={handleDrop}
      className={`w-full relative group/row bg-transparent border border-dashed border-slate-300 hover:border-gray-400 transition-colors rounded-bubble`}
    >
      {({ dragSourceRef }) => (
        <div className="flex flex-row flex-wrap w-full min-h-[100px] items-stretch p-2 rounded-bubble relative">
          {editMode && (
             <GridHandlers variant="design" dragRef={dragSourceRef} onDelete={() => deleteComponent(id, parentId)} />
          )}

          {editMode && rowItems.length === 0 && (
            <EmptyDropTarget
              parentComponent={component}
              index={0}
              orientation="row"
              onDrop={handleDrop}
              className="flex-1 w-full min-h-[80px]"
            />
          )}

          {rowItems.map((childId, idx) => (
            <React.Fragment key={childId}>
              {editMode && idx === 0 && (
                <EmptyDropTarget
                  parentComponent={component}
                  index={0}
                  orientation="row"
                  onDrop={handleDrop}
                  isEdge
                />
              )}

              <DashboardComponent
                id={childId}
                parentId={id}
                depth={depth + 1}
                index={idx}
                editMode={editMode}
              />

              {editMode && (
                <EmptyDropTarget
                  parentComponent={component}
                  index={idx + 1}
                  orientation="row"
                  onDrop={handleDrop}
                  isEdge
                />
              )}
            </React.Fragment>
          ))}
        </div>
      )}
    </DragDroppable>
  );
};
