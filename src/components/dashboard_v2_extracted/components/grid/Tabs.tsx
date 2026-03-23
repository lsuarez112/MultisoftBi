import React, { useState } from 'react';
import { useLayoutStore } from '../../store/layoutStore';
import { DashboardComponent } from '../DashboardComponent';
import { DragDroppable } from '../../dnd/DragDroppable';
import { GridHandlers } from './handlers/GridHandlers';

interface TabsProps {
  id: string;
  parentId: string;
  depth: number;
  index: number;
  editMode: boolean;
}

export const Tabs: React.FC<TabsProps> = ({ id, parentId, depth, index, editMode }) => {
  const layout = useLayoutStore(state => state.layout);
  const handleDrop = useLayoutStore(state => state.handleComponentDrop);
  const deleteComponent = useLayoutStore(state => state.deleteComponent);
  const updateMeta = useLayoutStore(state => state.updateComponentMeta);
  
  const component = layout[id];
  const parent = layout[parentId];
  
  const [activeTabId, setActiveTabId] = useState<string | null>(null);

  if (!component) return null;

  const tabIds = component.children || [];
  const currentActive = activeTabId && tabIds.includes(activeTabId) ? activeTabId : tabIds[0];

  return (
    <DragDroppable
      component={component}
      parentComponent={parent}
      depth={depth}
      index={index}
      editMode={editMode}
      disableDrop={true}
      onDrop={handleDrop}
      className="relative group/tabs bg-white border border-gray-100 hover:border-purple-200 flex flex-col w-full h-full"
    >
      {({ dragSourceRef }) => (
        <div className="w-full flex flex-col h-full min-h-[250px]">
           {editMode && (
             <GridHandlers variant="design" dragRef={dragSourceRef} onDelete={() => deleteComponent(id, parentId)} />
          )}

          {/* Header */}
          <div className="flex bg-slate-100 px-2 pt-2 gap-1 border-b border-slate-300">
             {tabIds.map((tabId) => {
                 const tabMetadata = layout[tabId]?.meta;
                 const isActive = tabId === currentActive;
                 return (
                    <div 
                      key={tabId}
                      onClick={() => setActiveTabId(tabId)}
                      className={`px-4 py-2 cursor-pointer text-sm font-medium rounded-t-md border-b-0
                        ${isActive ? 'bg-white border text-blue-600 border-slate-300 border-b-white relative top-[1px]' : 'bg-transparent text-slate-500 hover:text-slate-700'}`}
                    >
                       {editMode && isActive ? (
                          <input 
                            className="bg-transparent outline-none w-24" 
                            value={tabMetadata?.tabTitle || 'Nav Tab'} 
                            onChange={(e) => updateMeta(tabId, { tabTitle: e.target.value })}
                          />
                       ) : (
                          tabMetadata?.tabTitle || 'Nav Tab'
                       )}
                    </div>
                 )
             })}
          </div>

          {/* Content */}
          <div className="flex-1 w-full bg-white relative">
             {tabIds.map((tabId, idx) => (
                <DashboardComponent
                   key={tabId}
                   id={tabId}
                   parentId={id}
                   depth={depth + 1}
                   index={idx}
                   editMode={editMode}
                   isActiveTab={tabId === currentActive}
                />
             ))}
          </div>

        </div>
      )}
    </DragDroppable>
  );
}
