import React, { useState } from 'react';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { MainGrid } from './components/MainGrid';
import { Catalog } from './catalog/Catalog';
import { useLayoutStore } from './store/layoutStore';
import { Actions } from './layout/actions';
import { DASHBOARD_GRID_ID, DASHBOARD_ROOT_ID } from './utils/constants';
import { Modals } from './modals/modals';

export const DashboardApp: React.FC = () => {
  const [editMode, setEditMode] = useState(true);
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [clearBoardDialogOpen, setClearBoardDialogOpen] = useState(false);
  
  const layout = useLayoutStore(state => state.layout);

  return (
    <DndProvider backend={HTML5Backend}>
      <div className="flex flex-col h-screen w-full bg-white font-sans text-slate-900">
        
        {/* Top Navbar */}
        <header className="h-14 bg-white border-b border-slate-200 px-4 flex items-center justify-between shrink-0">
          <h1 className="font-bold text-xl text-slate-800">Dynamic Dashboards Prototype</h1>
          <div className="flex gap-3">
             <Actions
                isEditMode={editMode}
                hasContent={(layout[DASHBOARD_GRID_ID]?.children || []).length > 0}
                onStartEdit={() => setEditMode(true)}
                onSave={() => {
                  console.log(JSON.stringify(layout, null, 2));
                  alert('JSON Exported to console!');
                  setEditMode(false);
                }}
                onCancel={() => setCancelDialogOpen(true)}
                onClearBoard={() => setClearBoardDialogOpen(true)}
             />
          </div>
        </header>

        {/* Modals */}
        <Modals
           cancelDialogOpen={cancelDialogOpen}
           setCancelDialogOpen={setCancelDialogOpen}
           clearBoardDialogOpen={clearBoardDialogOpen}
           setClearBoardDialogOpen={setClearBoardDialogOpen}
           onDiscardConfirm={() => {
              // Simplemente terminamos el modo edición o revertimos si hubiese store histórico
              setEditMode(false);
              setCancelDialogOpen(false);
           }}
           onClearBoardConfirm={() => {
               useLayoutStore.getState().setInitialLayout({
                  [DASHBOARD_ROOT_ID]: { type: 'DASHBOARD_ROOT', id: DASHBOARD_ROOT_ID, children: [DASHBOARD_GRID_ID], parents: [], meta: {} },
                  [DASHBOARD_GRID_ID]: { type: 'DASHBOARD_GRID', id: DASHBOARD_GRID_ID, children: [], parents: [DASHBOARD_ROOT_ID], meta: {} }
               });
               setClearBoardDialogOpen(false);
           }}
        />

        {/* Main Content Area */}
        <div className="flex flex-1 overflow-hidden">
           {/* Grid Container */}
           <div className="flex-1 h-full overflow-hidden relative">
              <MainGrid editMode={editMode} onStartEdit={() => setEditMode(true)} />
           </div>

           {/* Right Sidebar Catalog (rendered only in edit mode) */}
           {editMode && (
              <Catalog />
           )}
        </div>

      </div>
    </DndProvider>
  );
};

export default DashboardApp;
