import React from 'react';
import { useDrag, useDrop } from 'react-dnd';
import type { DragItem, LayoutItem } from '../types/layout';
import cx from 'classnames';
import { COMPONENT_TYPES } from '../utils/constants';

interface DragDroppableProps {
  component?: LayoutItem;
  parentComponent?: LayoutItem;
  index: number;
  depth: number;
  orientation?: 'row' | 'column';
  className?: string;
  style?: React.CSSProperties;
  disableDrag?: boolean;
  disableDrop?: boolean;
  editMode: boolean;
  dropToChild?: boolean;
  useEmptyDragPreview?: boolean;
  children: (props: {
    dragSourceRef: any;
    dropIndicatorProps: any;
  }) => React.ReactNode;
  onDrop: (dropResult: any) => void;
}

export const DragDroppable: React.FC<DragDroppableProps> = ({
  component,
  parentComponent,
  index,
  className,
  style,
  disableDrag = false,
  disableDrop = false,
  editMode,
  children,
  onDrop,
}) => {
  const ALL_TYPES = Object.values(COMPONENT_TYPES) as string[];

  const [{ isDragging }, dragRef] = useDrag<
    DragItem,
    unknown,
    { isDragging: boolean }
  >(() => ({
    type: component?.type || 'NEW_COMPONENT',
    item: () => {
      console.log(`[DND EVENT] 2) Started dragging element from grid: ${component?.id} (Type: ${component?.type})`);
      return {
        type: component?.type || 'NEW_COMPONENT',
        id: component?.id || '',
        meta: component?.meta,
        index,
        parentId: parentComponent?.id || '',
        parentType: parentComponent?.type || 'DASHBOARD_ROOT',
      } as DragItem;
    },
    canDrag: () => !disableDrag && editMode && !!component,
    collect: (monitor) => ({
      isDragging: !!monitor.isDragging(),
    }),
  }), [component, disableDrag, editMode, index, parentComponent]);

  // Drop Target (React DnD v11 syntax)
  const [{ isOver, canDrop }, dropRef] = useDrop({
    accept: ALL_TYPES,
    canDrop: () => !disableDrop && editMode,
    hover: (item: DragItem, monitor) => {
      if (!monitor.isOver({ shallow: true })) return;

      const targetName = component?.id || parentComponent?.id || 'Main Grid';
      const targetType = component?.type || parentComponent?.type || 'Root';

      console.log(`[DND EVENT] 3/4) Dragging/Hovering item [${item.type}] OVER target [${targetType}: ${targetName}] (index: ${index})`);
    },
    drop: (item: DragItem, monitor) => {
      if (monitor.didDrop()) return; // already handled by child

      const targetName = component?.id || parentComponent?.id || 'Main Grid';
      console.log(`[DND EVENT] Drop Executed! Dropping [${item.type}] INTO target [${targetName}]`);

      onDrop({
        source: item,
        destination: {
          id: parentComponent?.id || '',
          type: parentComponent?.type || '',
          index: index,
        },
        dragging: item,
      });
      return { handled: true };
    },
    collect: (monitor) => ({
      isOver: monitor.isOver({ shallow: true }),
      canDrop: monitor.canDrop(),
    }),
  });

  const dropIndicatorProps = isOver && canDrop ? {
    className: 'absolute bg-blue-500 opacity-30 z-10 block inset-0',
  } : null;

  return (
    <div
      ref={dropRef as any}
      style={style}
      className={cx(
        'relative',
        isDragging && 'opacity-50 z-50',
        className
      )}
    >
      {children({
        dragSourceRef: dragRef,
        dropIndicatorProps
      })}
    </div>
  );
};
