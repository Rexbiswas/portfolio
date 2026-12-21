import React from 'react';
import { useLongPress } from '../../hooks/useMobileGestures';
import { LumiaTileEditor } from './LumiaTileEditor';
import { MetroAppIcon } from './MetroAppIcon';

export const LumiaTile = ({
  tile,
  index,
  total,
  accentColor,
  flipped,
  liveBackContent,
  isEditing,
  onOpen,
  onLongPress,
  onCycleSize,
  onMove,
  onUnpin,
}) => {
  const { handlers, wasTriggered, resetTriggered } = useLongPress(() => {
    onLongPress(tile.id);
  });

  const bgColor = tile.color || accentColor || '#0050ef';
  const iconSize = tile.size === 'small' ? 22 : tile.size === 'wide' ? 34 : 38;

  const handleClick = () => {
    if (wasTriggered()) {
      resetTriggered();
      return;
    }
    if (isEditing) {
      onLongPress(tile.id);
      return;
    }
    onOpen(tile.appId);
  };

  return (
    <button
      type="button"
      className={`lumia-metro-tile size-${tile.size} ${flipped && !isEditing && liveBackContent ? 'flipped' : ''} ${
        isEditing ? 'editing' : ''
      }`}
      onClick={handleClick}
      onContextMenu={(e) => {
        e.preventDefault();
        onLongPress(tile.id);
      }}
      aria-label={`${tile.title} (${tile.size} tile)`}
      {...handlers}
    >
      <div className="lumia-metro-tile-inner">
        <div
          className="lumia-metro-tile-face"
          style={{
            backgroundColor: bgColor,
            padding: tile.appId === 'aboutMe' ? 0 : undefined,
          }}
        >
          {tile.appId === 'aboutMe' ? (
            <div style={{ position: 'relative', width: '100%', height: '100%' }}>
              <img
                src="https://ik.imagekit.io/c4aufc4vx/rishi_biswas_full_stack.jpg"
                alt="Rishi Biswas"
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  objectPosition: 'center top',
                  display: 'block',
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background: 'linear-gradient(to top, rgba(0,0,0,0.72) 0%, rgba(0,0,0,0.15) 45%, transparent 100%)',
                }}
              />
              <div
                className="lumia-metro-tile-title"
                style={{ position: 'absolute', left: 10, right: 10, bottom: 8 }}
              >
                {tile.title}
              </div>
            </div>
          ) : tile.size === 'wide' || tile.size === 'large' ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, flex: 1 }}>
              <MetroAppIcon appId={tile.appId} size={iconSize} />
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 18, fontWeight: 400 }}>{tile.title}</div>
                {liveBackContent?.subtitle && (
                  <div style={{ fontSize: 12, opacity: 0.85, marginTop: 2 }}>
                    {liveBackContent.subtitle}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <>
              <div className="lumia-metro-tile-icon-center">
                <MetroAppIcon appId={tile.appId} size={iconSize} />
              </div>
              <div className="lumia-metro-tile-title">{tile.title}</div>
            </>
          )}
        </div>

        {liveBackContent && (
          <div
            className="lumia-metro-tile-face lumia-metro-tile-back"
            style={{ backgroundColor: bgColor }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
              <span style={{ fontSize: 11, fontWeight: 600, opacity: 0.85 }}>
                {liveBackContent.kicker}
              </span>
              <span style={{ opacity: 0.9, display: 'inline-flex' }}>
                <MetroAppIcon appId={tile.appId} size={16} />
              </span>
            </div>
            <div style={{ fontSize: 13, fontWeight: 500, lineHeight: 1.25 }}>
              {liveBackContent.headline}
            </div>
            <div className="lumia-metro-tile-title">{tile.title}</div>
          </div>
        )}
      </div>

      {isEditing && (
        <LumiaTileEditor
          tile={tile}
          index={index}
          total={total}
          onCycleSize={onCycleSize}
          onMove={onMove}
          onUnpin={onUnpin}
        />
      )}
    </button>
  );
};
