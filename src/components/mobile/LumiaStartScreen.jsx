import React, { useState, useEffect, useMemo } from 'react';
import { ArrowRight, RotateCcw, Check, SlidersHorizontal } from 'lucide-react';
import { portfolioData } from '../../data/portfolioData';
import { useLumiaStore } from '../../system/mobile/lumiaStore';
import { DEFAULT_WEATHER_COORDS, readCachedWeather, fetchLiveWeather } from '../../services/weatherService';
import { LumiaTile } from './LumiaTile';

export const LumiaStartScreen = ({
  time,
  accentColor,
  reducedMotion,
  onOpenApp,
  onGoToApps,
}) => {
  const tiles = useLumiaStore((s) => s.tiles);
  const editingTileId = useLumiaStore((s) => s.editingTileId);
  const setEditingTileId = useLumiaStore((s) => s.setEditingTileId);
  const exitEditMode = useLumiaStore((s) => s.exitEditMode);
  const cycleTileSize = useLumiaStore((s) => s.cycleTileSize);
  const moveTile = useLumiaStore((s) => s.moveTile);
  const unpinTile = useLumiaStore((s) => s.unpinTile);
  const resetTiles = useLumiaStore((s) => s.resetTiles);

  const [flippedIds, setFlippedIds] = useState({});
  const [projectCycleIdx, setProjectCycleIdx] = useState(0);
  const [weather, setWeather] = useState(() => readCachedWeather());

  useEffect(() => {
    let active = true;
    fetchLiveWeather(DEFAULT_WEATHER_COORDS, false)
      .then((w) => {
        if (active) setWeather(w);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const allProjects = useMemo(
    () => [...portfolioData.projects, ...portfolioData.additionalProjects],
    []
  );

  // Subtle authentic live tile updates using real CV/portfolio data only
  useEffect(() => {
    if (reducedMotion || editingTileId) return undefined;
    const projectTimer = setInterval(() => {
      setProjectCycleIdx((prev) => (prev + 1) % allProjects.length);
    }, 5500);

    const flipTimer = setInterval(() => {
      if (tiles.length === 0) return;
      const flippable = tiles.filter((t) => t.size !== 'small');
      if (flippable.length === 0) return;
      const pick = flippable[Math.floor(Math.random() * flippable.length)];
      setFlippedIds((prev) => ({ ...prev, [pick.id]: !prev[pick.id] }));
    }, 3600);

    return () => {
      clearInterval(projectTimer);
      clearInterval(flipTimer);
    };
  }, [reducedMotion, editingTileId, tiles, allProjects.length]);

  const totalSkillCount = useMemo(
    () => portfolioData.technicalSkills.reduce((acc, c) => acc + (c.items?.length || 0), 0),
    []
  );

  const getLiveBackContent = (appId) => {
    const activeProj = allProjects[projectCycleIdx];
    switch (appId) {
      case 'aboutMe':
        return {
          kicker: portfolioData.profile.location,
          headline: portfolioData.profile.headline,
          subtitle: portfolioData.profile.name,
        };
      case 'projectShowcase':
        return {
          kicker: 'Featured Project',
          headline: activeProj?.title || 'Projects',
          subtitle: `${allProjects.length} verified portfolio projects`,
        };
      case 'skills':
        return {
          kicker: `${portfolioData.technicalSkills.length} Categories`,
          headline: `${totalSkillCount} CV technologies`,
          subtitle: 'Languages, Frontend, Backend, 3D',
        };
      case 'resume':
        return {
          kicker: 'CV Document',
          headline: portfolioData.profile.role,
          subtitle: 'View & Download PDF',
        };
      case 'experience':
        return {
          kicker: portfolioData.experience[0]?.period || '',
          headline: portfolioData.experience[0]?.company || 'Experience',
          subtitle: portfolioData.experience[0]?.role,
        };
      case 'orianAI':
        return {
          kicker: 'Portfolio Shell',
          headline: 'Ask about projects, skills, or CV',
          subtitle: 'Persona AI Assistant',
        };
      case 'githubExplorer':
        return {
          kicker: 'GitHub',
          headline: `@${portfolioData.profile.githubUsername}`,
          subtitle: 'Repositories & Activity',
        };
      case 'weather':
        return {
          kicker: weather?.labelLocation || 'Delhi, IN',
          headline: weather ? `${weather.temp}°C · ${weather.condition}` : 'Live Weather',
          subtitle: weather?.wind !== null && weather?.wind !== undefined ? `Wind ${weather.wind} km/h` : 'Tap for forecast',
        };
      default:
        return null;
    }
  };

  const formattedDate = time
    ? time.toLocaleDateString([], { weekday: 'long', month: 'short', day: 'numeric' })
    : '';

  return (
    <div className="lumia-start-screen">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 4 }}>
        <div className="lumia-start-meta">
          <span>
            {portfolioData.profile.name} · {portfolioData.profile.role}
          </span>
          <span>{formattedDate}</span>
        </div>

        {editingTileId ? (
          <div className="lumia-edit-banner" role="region" aria-label="Tile editing controls">
            <span>Tile edit mode: resize, reorder, or unpin</span>
            <div className="lumia-edit-banner-actions">
              <button
                type="button"
                className="lumia-metro-btn"
                onClick={resetTiles}
                title="Reset Start layout"
              >
                <RotateCcw size={14} /> Reset
              </button>
              <button
                type="button"
                className="lumia-metro-btn primary"
                onClick={exitEditMode}
              >
                <Check size={14} /> Done
              </button>
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 11, color: 'var(--lumia-text-muted)' }}>
              Long-press any tile to resize or rearrange
            </span>
            <button
              type="button"
              className="lumia-metro-btn"
              style={{ minHeight: 28, padding: '3px 10px', fontSize: 11 }}
              onClick={() => tiles[0] && setEditingTileId(tiles[0].id)}
            >
              <SlidersHorizontal size={12} /> Customize
            </button>
          </div>
        )}
      </div>

      <div className="lumia-metro-grid" role="list" aria-label="Pinned Start tiles">
        {tiles.map((tile, index) => (
          <LumiaTile
            key={tile.id}
            tile={tile}
            index={index}
            total={tiles.length}
            accentColor={accentColor}
            flipped={Boolean(flippedIds[tile.id])}
            liveBackContent={getLiveBackContent(tile.appId)}
            isEditing={Boolean(editingTileId)}
            onOpen={onOpenApp}
            onLongPress={(id) => setEditingTileId(id)}
            onCycleSize={cycleTileSize}
            onMove={moveTile}
            onUnpin={unpinTile}
          />
        ))}
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 6 }}>
        <button
          type="button"
          className="lumia-metro-btn"
          onClick={onGoToApps}
          aria-label="Open all applications list"
        >
          <span>all apps</span>
          <ArrowRight size={15} />
        </button>
      </div>
    </div>
  );
};
