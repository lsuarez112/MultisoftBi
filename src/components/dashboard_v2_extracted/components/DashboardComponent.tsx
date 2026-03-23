import React from 'react';
import { useLayoutStore } from '../store/layoutStore';
import { COMPONENT_TYPES } from '../utils/constants';

import { Row } from './grid/Row';
import { Column } from './grid/Column';
import { Tabs } from './grid/Tabs';
import { Tab } from './grid/Tab';
import { Widget } from './grid/Widget';
import { MainGrid } from './MainGrid';

interface Props {
  id: string;
  parentId: string;
  depth: number;
  index: number;
  editMode: boolean;
  isActiveTab?: boolean;
}

export const DashboardComponent: React.FC<Props> = ({ 
  id, 
  parentId, 
  depth, 
  index, 
  editMode,
  isActiveTab = true 
}) => {
  const component = useLayoutStore(state => state.layout[id]);

  if (!component) return null;

  switch (component.type) {
    case COMPONENT_TYPES.DASHBOARD_GRID:
      return <MainGrid editMode={editMode} />;
    
    case COMPONENT_TYPES.ROW:
      return <Row id={id} parentId={parentId} depth={depth} index={index} editMode={editMode} />;
    
    case COMPONENT_TYPES.COLUMN:
      return <Column id={id} parentId={parentId} depth={depth} index={index} editMode={editMode} />;
    
    case COMPONENT_TYPES.TABS:
      return <Tabs id={id} parentId={parentId} depth={depth} index={index} editMode={editMode} />;

    case COMPONENT_TYPES.TAB:
      return <Tab id={id} parentId={parentId} depth={depth} index={index} editMode={editMode} isActive={isActiveTab} />;

    case COMPONENT_TYPES.CHART:
    case COMPONENT_TYPES.MARKDOWN:
    case COMPONENT_TYPES.HEADER:
    case COMPONENT_TYPES.DIVIDER:
      return <Widget id={id} parentId={parentId} depth={depth} index={index} editMode={editMode} />;
      
    default:
      return <div className="text-red-500 border border-red-500 p-2">Unknown component: {component.type}</div>;
  }
};
