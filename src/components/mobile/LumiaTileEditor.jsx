import React from 'react';
import { ArrowLeft, ArrowRight, Maximize2, X } from 'lucide-react';

export const LumiaTileEditor = ({
  tile,
  index,
  total,
  onCycleSize,
  onMove,
  onUnpin,
}) => {
  return (
    <div
      className="lumia-tile-edit-controls"
      onClick={(e) => e.stopPropagation()}
      role="group"
      aria-label={`Edit ${tile.title} tile`}
    >
      <div className="lumia-tile-edit-row">
        <button
          type="button"
          className="lumia-tile-ctrl-btn"
          onClick={() => onCycleSize(tile.id)}
          title={`Resize tile (current: ${tile.size})`}
          aria-label={`Resize ${tile.title} tile`}
        >
          <Maximize2 size={12} />
          <span style={{ marginLeft: 3, textTransform: 'uppercase', fontSize: 9 }}>
            {tile.size[0]}
          </span>
        </button>
        <button
          type="button"
          className="lumia-tile-ctrl-btn danger"
          onClick={() => onUnpin(tile.id)}
          title="Unpin from Start"
          aria-label={`Unpin ${tile.title}`}
        >
          <X size={12} />
        </button>
      </div>

      <div className="lumia-tile-edit-row">
        <button
          type="button"
          className="lumia-tile-ctrl-btn"
          onClick={() => onMove(tile.id, -1)}
          disabled={index === 0}
          title="Move earlier"
          aria-label={`Move ${tile.title} earlier`}
        >
          <ArrowLeft size={12} />
        </button>
        <button
          type="button"
          className="lumia-tile-ctrl-btn"
          onClick={() => onMove(tile.id, 1)}
          disabled={index === total - 1}
          title="Move later"
          aria-label={`Move ${tile.title} later`}
        >
          <ArrowRight size={12} />
        </button>
      </div>
    </div>
  );
};
