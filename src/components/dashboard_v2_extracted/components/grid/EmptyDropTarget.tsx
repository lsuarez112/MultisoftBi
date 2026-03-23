import React from 'react';
import { DragDroppable } from '../../dnd/DragDroppable';
import type { LayoutItem } from '../../types/layout';
import cx from 'classnames';

interface Props {
  parentComponent: LayoutItem;
  index: number;
  orientation?: 'row' | 'column';
  onDrop: (result: any) => void;
  className?: string;
  isEdge?: boolean;
}

export const EmptyDropTarget: React.FC<Props> = ({
  parentComponent,
  index,
  orientation = 'row',
  onDrop,
  className,
  isEdge = false
}) => {
  return (
    <DragDroppable
      parentComponent={parentComponent}
      index={index}
      depth={0}
      orientation={orientation}
      editMode={true}
      disableDrag={true} // cannot drag this, only drop
      onDrop={onDrop}
      className={cx(
        'group empty-droptarget transition-all flex items-center justify-center flex-shrink-0',
        (orientation === 'column' && isEdge) ? 'w-full h-0 relative z-10' : '',
        (orientation === 'row' && isEdge) ? 'h-full w-0 relative z-10' : '',
        className
      )}
    >
      {({ dropIndicatorProps }) => (
        <div
          {...dropIndicatorProps}
          className={cx(
            'border-2 border-dashed border-transparent transition-colors min-h-[16px] min-w-[16px] flex-1',
            isEdge && orientation === 'row' ? 'absolute -left-3 -right-3 top-0 bottom-0' : '',
            isEdge && orientation === 'column' ? 'absolute -top-3 -bottom-3 left-0 right-0' : '',
            !isEdge ? 'w-full h-full' : '',
            dropIndicatorProps ? 'bg-blue-100 border-blue-400 z-20' : 'group-hover:border-gray-300'
          )}
        />
      )}
    </DragDroppable>
  );
};
