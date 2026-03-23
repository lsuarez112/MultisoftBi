import React from 'react';
import { useLayoutStore } from '../../store/layoutStore';
import { DashboardComponent } from '../DashboardComponent';
import { DragDroppable } from '../../dnd/DragDroppable';
import { EmptyDropTarget } from './EmptyDropTarget';
import { GridHandlers } from './handlers/GridHandlers';
import { GRID_COLUMN_COUNT } from '../../utils/constants';
import { ResizableContainer } from '../../resizable/ResizableContainer';

interface ColumnProps {
  id: string;
  parentId: string;
  depth: number;
  index: number;
  editMode: boolean;
}

export const Column: React.FC<ColumnProps> = ({ id, parentId, depth, index, editMode }) => {
  const layout = useLayoutStore(state => state.layout);
  const handleDrop = useLayoutStore(state => state.handleComponentDrop);
  const deleteComponent = useLayoutStore(state => state.deleteComponent);
  const updateMeta = useLayoutStore(state => state.updateComponentMeta);
  
  const component = layout[id];
  const parent = layout[parentId];
  
  if (!component) return null;

  const columnItems = component.children || [];
  const widthMeta = component.meta?.width || 3;
  
  const innerContent = (
    <DragDroppable
      component={component}
      parentComponent={parent}
      depth={depth}
      index={index}
      orientation="column"
      editMode={editMode}
      disableDrop={true}
      onDrop={handleDrop}
      className="relative group/col border border-dashed border-gray-200 hover:border-blue-200 bg-transparent h-full rounded-bubble"
    >
      {({ dragSourceRef }) => (
        <div className="flex flex-col h-full min-h-[50px] p-2 gap-2 relative rounded-bubble">
          {editMode && (
             <GridHandlers variant="design" dragRef={dragSourceRef} onDelete={() => deleteComponent(id, parentId)} />
          )}

           {editMode && columnItems.length === 0 && (
             <EmptyDropTarget
                parentComponent={component}
                index={0}
                orientation="column"
                onDrop={handleDrop}
                className="flex-1 w-full min-h-[50px] m-0"
             />
          )}

          {columnItems.map((childId, idx) => (
            <React.Fragment key={childId}>
               {editMode && idx === 0 && (
                 <EmptyDropTarget
                    parentComponent={component}
                    index={0}
                    orientation="column"
                    onDrop={handleDrop}
                    isEdge
                 />
              )}
              
              <div className="w-full">
                <DashboardComponent 
                  id={childId} 
                  parentId={id} 
                  depth={depth + 1} 
                  index={idx} 
                  editMode={editMode} 
                />
              </div>

              {editMode && (
                 <EmptyDropTarget
                    parentComponent={component}
                    index={idx + 1}
                    orientation="column"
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

  return (
    <ResizableContainer
      id={id}
      adjustableWidth
      adjustableHeight={false}
      widthStep={Math.max(window.innerWidth / GRID_COLUMN_COUNT, 50)} // Simple responsive step
      widthMultiple={widthMeta}
      minWidthMultiple={1}
      maxWidthMultiple={GRID_COLUMN_COUNT}
      onResizeStop={({ widthMultiple }) => {
        if (widthMultiple !== null) {
          updateMeta(id, { width: widthMultiple });
        }
      }}
      editMode={editMode}
      className="flex-shrink-0"
    >
      {innerContent}
    </ResizableContainer>
  );
};
