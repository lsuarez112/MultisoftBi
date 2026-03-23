import React from 'react';
import { useLayoutStore } from '../../store/layoutStore';
import { DragDroppable } from '../../dnd/DragDroppable';
import { EmptyDropTarget } from './EmptyDropTarget';
import { DashboardComponent } from '../DashboardComponent';

interface TabProps {
  id: string;
  parentId: string;
  depth: number;
  index: number;
  editMode: boolean;
  isActive: boolean;
}

export const Tab: React.FC<TabProps> = ({ id, parentId, depth, index, editMode, isActive }) => {
  const layout = useLayoutStore(state => state.layout);
  const handleDrop = useLayoutStore(state => state.handleComponentDrop);
  
  const component = layout[id];
  const parent = layout[parentId];
  
  if (!component) return null;
  if (!isActive) return null; // Only render active tab content

  const tabItems = component.children || [];

  return (
    <DragDroppable
      component={component}
      parentComponent={parent}
      depth={depth}
      index={index}
      orientation="column"
      editMode={editMode}
      onDrop={handleDrop}
      className="w-full flex-1 relative bg-white min-h-[200px]"
    >
      {() => (
        <div className="flex flex-col h-full w-full gap-2 p-2 relative">
           {editMode && tabItems.length === 0 && (
             <EmptyDropTarget
                parentComponent={component}
                index={0}
                orientation="column"
                onDrop={handleDrop}
                className="w-full h-full absolute inset-0 bg-blue-50/30"
             />
          )}

          {tabItems.map((childId, idx) => (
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
};
