import React from 'react';
import { useLayoutStore } from '../store/layoutStore';
import { DragDroppable } from '../dnd/DragDroppable';
import { EmptyDropTarget } from './grid/EmptyDropTarget';
import { DashboardComponent } from './DashboardComponent';
import { DASHBOARD_GRID_ID } from '../utils/constants';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Cover } from '../layout/cover';

interface MainGridProps {
  editMode: boolean;
  onStartEdit: () => void;
}

export const MainGrid: React.FC<MainGridProps> = ({ editMode, onStartEdit }) => {
  const layout = useLayoutStore(state => state.layout);
  const handleDrop = useLayoutStore(state => state.handleComponentDrop);
  
  const component = layout[DASHBOARD_GRID_ID];
  const parent = layout['ROOT_ID']; // In superset, root is parent of grid
  
  if (!component) return null;

  const childrenIds = component.children || [];

  return (
    <ScrollArea className="w-full h-full bg-transparent">
      <div className="py-6 px-8 min-h-[500px] w-full">
      <DragDroppable
        component={component}
        parentComponent={parent}
        depth={0}
        index={0}
        orientation="column"
        editMode={editMode}
        onDrop={handleDrop}
        className="w-full flex-1 relative flex flex-col gap-4 min-h-[500px]"
      >
        {() => (
           <>
              {childrenIds.length === 0 && !editMode && (
                <div className="w-full h-full relative flex items-center justify-center min-h-[500px]">
                  <Cover onStartEdit={onStartEdit} className="relative z-10" />
                </div>
              )}

              {childrenIds.length === 0 && editMode && (
                <EmptyDropTarget
                    parentComponent={component}
                    index={0}
                    orientation="column"
                    onDrop={handleDrop}
                    className="w-full h-full min-h-[400px] bg-transparent border-2 border-dashed border-slate-300 hover:border-blue-400 rounded-bubble flex items-center justify-center text-slate-400 font-medium"
                />
              )}

              {childrenIds.map((childId, idx) => (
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
                      parentId={DASHBOARD_GRID_ID} 
                      depth={1} 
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
           </>
        )}
      </DragDroppable>
      </div>
    </ScrollArea>
  );
};
