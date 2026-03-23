import React, { useState, useCallback } from 'react';
import { Resizable } from 're-resizable';
import type { ResizeCallback, ResizeStartCallback } from 're-resizable';
import cx from 'classnames';
import { GRID_BASE_UNIT, GRID_GUTTER_SIZE, GRID_COLUMN_COUNT } from '../utils/constants';

interface ResizableContainerProps {
  id: string;
  children: React.ReactNode;
  adjustableWidth?: boolean;
  adjustableHeight?: boolean;
  gutterWidth?: number;
  widthStep?: number;
  heightStep?: number;
  widthMultiple?: number;
  heightMultiple?: number;
  minWidthMultiple?: number;
  maxWidthMultiple?: number;
  minHeightMultiple?: number;
  maxHeightMultiple?: number;
  onResizeStop?: (info: { id: string; widthMultiple: number | null; heightMultiple: number | null }) => void;
  editMode: boolean;
  className?: string;
}

const proxyToInfinity = Number.MAX_VALUE;

export const ResizableContainer: React.FC<ResizableContainerProps> = ({
  id,
  children,
  adjustableWidth = true,
  adjustableHeight = true,
  gutterWidth = GRID_GUTTER_SIZE,
  widthStep = Math.max(window.innerWidth / GRID_COLUMN_COUNT, 50),
  heightStep = GRID_BASE_UNIT,
  widthMultiple = 3,
  heightMultiple = 10,
  minWidthMultiple = 1,
  maxWidthMultiple = proxyToInfinity,
  minHeightMultiple = 1,
  maxHeightMultiple = proxyToInfinity,
  onResizeStop,
  editMode,
  className,
}) => {
  const [isResizing, setIsResizing] = useState(false);

  const handleResizeStart: ResizeStartCallback = useCallback(() => {
    setIsResizing(true);
  }, []);

  const handleResizeStop: ResizeCallback = useCallback(
    (_, __, ___, delta) => {
      if (onResizeStop) {
        const nextWidthMultiple =
          widthMultiple + Math.round(delta.width / Math.max(widthStep, 1));
        const nextHeightMultiple =
          heightMultiple + Math.round(delta.height / heightStep);

        onResizeStop({
          id,
          widthMultiple: adjustableWidth ? Math.max(minWidthMultiple, nextWidthMultiple) : null,
          heightMultiple: adjustableHeight ? Math.max(minHeightMultiple, nextHeightMultiple) : null,
        });

        setIsResizing(false);
      }
    },
    [
      id,
      onResizeStop,
      widthMultiple,
      widthStep,
      heightMultiple,
      heightStep,
      adjustableWidth,
      adjustableHeight,
      minWidthMultiple,
      minHeightMultiple,
    ]
  );

  const size = {
    width: adjustableWidth
      ? `${(widthMultiple / GRID_COLUMN_COUNT) * 100}%`
      : '100%',
    height: adjustableHeight
      ? heightStep * heightMultiple
      : '100%',
  };

  const adjustableConfig = {
    top: false,
    right: adjustableWidth,
    bottom: adjustableHeight,
    left: false,
    topRight: false,
    bottomRight: adjustableWidth && adjustableHeight,
    bottomLeft: false,
    topLeft: false,
  };

  const disabledConfig = {
    top: false,
    right: false,
    bottom: false,
    left: false,
    topRight: false,
    bottomRight: false,
    bottomLeft: false,
    topLeft: false,
  };

  const enableConfig = editMode ? adjustableConfig : disabledConfig;

  // Custom transparent handle components that change cursor
  const handleComponents = {
    right: (
      <div className="absolute top-0 -right-2 w-4 h-full cursor-col-resize hover:bg-blue-400 opacity-0 hover:opacity-50 transition-opacity z-20" />
    ),
    bottom: (
      <div className="absolute left-0 -bottom-2 w-full h-4 cursor-row-resize hover:bg-blue-400 opacity-0 hover:opacity-50 transition-opacity z-20" />
    ),
    bottomRight: (
      <div className="absolute -right-2 -bottom-2 w-4 h-4 cursor-nwse-resize hover:bg-blue-400 opacity-0 hover:opacity-50 transition-opacity z-20" />
    ),
  };

  return (
    <Resizable
      enable={enableConfig}
      grid={[GRID_BASE_UNIT, GRID_BASE_UNIT]}
      minWidth={
        adjustableWidth
          ? minWidthMultiple * (widthStep + gutterWidth) - gutterWidth
          : undefined
      }
      minHeight={
        adjustableHeight ? minHeightMultiple * heightStep : undefined
      }
      maxWidth={
        adjustableWidth
          ? Math.max(
              typeof size.width === 'number' ? size.width : 0,
              Math.min(
                proxyToInfinity,
                maxWidthMultiple * (widthStep + gutterWidth) - gutterWidth
              )
            )
          : undefined
      }
      maxHeight={
        adjustableHeight
          ? Math.max(
              typeof size.height === 'number' ? size.height : 0,
              Math.min(proxyToInfinity, maxHeightMultiple * heightStep)
            )
          : undefined
      }
      size={size as any}
      onResizeStart={handleResizeStart}
      onResizeStop={handleResizeStop}
      handleComponent={handleComponents}
      className={cx(
        'relative',
        isResizing && 'outline outline-2 outline-blue-500 z-10',
        className
      )}
    >
      {children}
    </Resizable>
  );
};
