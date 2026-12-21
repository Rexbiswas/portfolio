import React, { useState, useEffect } from 'react';
import { useStore, retroConfirm } from '../store';
import { 
  RecycleBinIcon, 
  NotepadIcon, 
  FolderIcon, 
  FileTextIcon, 
  ExecutableIcon 
} from './Icons';

export const RecycleBin = () => {
  const { 
    recycleBin, 
    emptyRecycleBin, 
    restoreFromRecycleBin, 
    restoreAllRecycleBin, 
    deletePermanentlyFromRecycleBin,
    focusedWindow
  } = useStore();

  const [selectedId, setSelectedId] = useState(null);
  const [contextMenu, setContextMenu] = useState({ visible: false, x: 0, y: 0, itemId: null });
  const [propertiesModal, setPropertiesModal] = useState({ visible: false, item: null });

  const selectedItem = recycleBin.find(x => x.id === selectedId);

  const getItemIcon = (item) => {
    if (item.type === 'File Folder' || item.type === 'Folder') {
      return <FolderIcon size={16} />;
    }
    if (item.name.endsWith('.txt') || item.type === 'Text Document') {
      return <NotepadIcon size={16} />;
    }
    if (item.name.endsWith('.exe')) {
      return <ExecutableIcon size={16} />;
    }
    return <FileTextIcon size={16} />;
  };

  const handleEmptyBin = () => {
    if (recycleBin.length === 0) return;
    retroConfirm({
      title: 'Confirm Multiple File Delete',
      message: `Are you sure you want to permanently delete all ${recycleBin.length} items in the Recycle Bin?`,
      iconType: 'warning',
      confirmText: 'Yes',
      cancelText: 'No',
      onConfirm: () => {
        emptyRecycleBin();
        setSelectedId(null);
      }
    });
  };

  const handleRestoreAll = () => {
    if (recycleBin.length === 0) return;
    retroConfirm({
      title: 'Confirm Restore',
      message: `Restore all ${recycleBin.length} item(s) to their original locations?`,
      iconType: 'question',
      confirmText: 'Yes',
      cancelText: 'No',
      onConfirm: () => {
        restoreAllRecycleBin();
        setSelectedId(null);
      }
    });
  };

  const handleRestoreSelected = () => {
    if (!selectedId) return;
    restoreFromRecycleBin(selectedId);
    setSelectedId(null);
  };

  const handleDeleteSelected = () => {
    if (!selectedId) return;
    const item = recycleBin.find(x => x.id === selectedId);
    retroConfirm({
      title: 'Confirm File Delete',
      message: item ? `Are you sure you want to permanently delete '${item.name}'?` : 'Are you sure you want to permanently delete this item?',
      iconType: 'warning',
      confirmText: 'Yes',
      cancelText: 'No',
      onConfirm: () => {
        deletePermanentlyFromRecycleBin(selectedId);
        setSelectedId(null);
      }
    });
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || document.activeElement?.isContentEditable) return;
      if (focusedWindow !== 'recycleBin') return;

      if (e.key === 'Delete' || e.key === 'Del') {
        if (!selectedId) return;
        e.preventDefault();
        handleDeleteSelected();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [focusedWindow, selectedId]);

  const handleItemContextMenu = (id, e) => {
    e.preventDefault();
    e.stopPropagation();
    setSelectedId(id);
    setContextMenu({
      visible: true,
      x: e.clientX,
      y: e.clientY,
      itemId: id,
    });
  };

  const closeContextMenu = () => {
    if (contextMenu.visible) {
      setContextMenu({ visible: false, x: 0, y: 0, itemId: null });
    }
  };

  return (
    <div 
      className="recycle-bin-window" 
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        backgroundColor: '#d4d0c8',
        fontFamily: '"MS Sans Serif", Tahoma, sans-serif',
        fontSize: '11px',
        color: '#000000',
        userSelect: 'none',
      }}
      onClick={closeContextMenu}
    >
      {/* Ribbon / Action Toolbar */}
      <div 
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '4px',
          padding: '4px 6px',
          backgroundColor: '#ebe8e0',
          borderBottom: '1px solid #808080',
          boxShadow: 'inset 0 -1px 0 #ffffff',
        }}
      >
        <button
          onClick={handleEmptyBin}
          disabled={recycleBin.length === 0}
          className="win-border-outset"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '3px 8px',
            backgroundColor: '#d4d0c8',
            cursor: recycleBin.length === 0 ? 'default' : 'pointer',
            opacity: recycleBin.length === 0 ? 0.5 : 1,
            fontSize: '11px',
            outline: 'none',
          }}
          title="Permanently remove all items in the Recycle Bin"
        >
          <span style={{ fontSize: '13px' }}>🗑️</span>
          <span>Empty Recycle Bin</span>
        </button>

        <button
          onClick={handleRestoreAll}
          disabled={recycleBin.length === 0}
          className="win-border-outset"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '3px 8px',
            backgroundColor: '#d4d0c8',
            cursor: recycleBin.length === 0 ? 'default' : 'pointer',
            opacity: recycleBin.length === 0 ? 0.5 : 1,
            fontSize: '11px',
            outline: 'none',
          }}
          title="Restore all items to their original folders"
        >
          <span style={{ fontSize: '13px' }}>↺</span>
          <span>Restore all items</span>
        </button>

        {selectedId && (
          <>
            <div style={{ width: '1px', height: '18px', backgroundColor: '#808080', margin: '0 4px' }} />
            <button
              onClick={handleRestoreSelected}
              className="win-border-outset"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '3px 8px',
                backgroundColor: '#d4d0c8',
                cursor: 'pointer',
                fontSize: '11px',
                outline: 'none',
              }}
              title="Restore this selected item to its original location"
            >
              <span style={{ fontSize: '13px' }}>↶</span>
              <span>Restore this item</span>
            </button>
            <button
              onClick={handleDeleteSelected}
              className="win-border-outset"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '3px 8px',
                backgroundColor: '#d4d0c8',
                cursor: 'pointer',
                fontSize: '11px',
                outline: 'none',
              }}
              title="Delete permanently"
            >
              <span style={{ color: '#cc0000', fontWeight: 'bold' }}>✕</span>
              <span>Delete</span>
            </button>
          </>
        )}
      </div>

      {/* Address Bar */}
      <div 
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          padding: '3px 8px',
          backgroundColor: '#f0ede6',
          borderBottom: '1px solid #808080',
        }}
      >
        <span style={{ color: '#555' }}>Address:</span>
        <div 
          className="win-border-inset"
          style={{
            flexGrow: 1,
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            backgroundColor: '#ffffff',
            padding: '2px 6px',
            height: '22px',
          }}
        >
          <RecycleBinIcon size={14} isFull={recycleBin.length > 0} />
          <span style={{ fontWeight: 'normal', color: '#000000' }}>Recycle Bin</span>
        </div>
      </div>

      {/* Main File Table / Empty View */}
      <div 
        className="win-border-inset"
        style={{
          flexGrow: 1,
          backgroundColor: '#ffffff',
          overflow: 'auto',
          margin: '2px',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {recycleBin.length === 0 ? (
          <div 
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              height: '100%',
              color: '#808080',
              gap: '12px',
            }}
          >
            <RecycleBinIcon size={64} isFull={false} />
            <div style={{ fontSize: '13px', fontWeight: 'bold', color: '#666666' }}>
              The Recycle Bin is empty.
            </div>
            <div style={{ fontSize: '11px', color: '#999999' }}>
              Items deleted from File Explorer will appear here.
            </div>
          </div>
        ) : (
          <table 
            style={{ 
              width: '100%', 
              borderCollapse: 'collapse', 
              fontSize: '11px',
              tableLayout: 'fixed',
            }}
          >
            <thead>
              <tr style={{ backgroundColor: '#ebe8e0', textAlign: 'left', position: 'sticky', top: 0, zIndex: 10 }}>
                <th style={{ padding: '4px 6px', borderBottom: '1px solid #808080', borderRight: '1px solid #ccc', width: '35%' }}>Name</th>
                <th style={{ padding: '4px 6px', borderBottom: '1px solid #808080', borderRight: '1px solid #ccc', width: '25%' }}>Original Location</th>
                <th style={{ padding: '4px 6px', borderBottom: '1px solid #808080', borderRight: '1px solid #ccc', width: '22%' }}>Date Deleted</th>
                <th style={{ padding: '4px 6px', borderBottom: '1px solid #808080', borderRight: '1px solid #ccc', width: '10%' }}>Size</th>
                <th style={{ padding: '4px 6px', borderBottom: '1px solid #808080', width: '18%' }}>Item type</th>
              </tr>
            </thead>
            <tbody>
              {recycleBin.map((item) => {
                const isSelected = selectedId === item.id;
                return (
                  <tr
                    key={item.id}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedId(item.id);
                    }}
                    onDoubleClick={() => {
                      retroConfirm({
                        title: 'Confirm Restore',
                        message: `Restore "${item.name}" to its original location (${item.originalLocation})?`,
                        iconType: 'question',
                        confirmText: 'Yes',
                        cancelText: 'No',
                        onConfirm: () => {
                          restoreFromRecycleBin(item.id);
                          setSelectedId(null);
                        }
                      });
                    }}
                    onContextMenu={(e) => handleItemContextMenu(item.id, e)}
                    style={{
                      backgroundColor: isSelected ? '#0a246a' : 'transparent',
                      color: isSelected ? '#ffffff' : '#000000',
                      cursor: 'default',
                    }}
                  >
                    <td style={{ padding: '3px 6px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                        {getItemIcon(item)}
                        <span>{item.name}</span>
                      </span>
                    </td>
                    <td style={{ padding: '3px 6px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {item.originalLocation}
                    </td>
                    <td style={{ padding: '3px 6px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {item.dateDeleted}
                    </td>
                    <td style={{ padding: '3px 6px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {item.size}
                    </td>
                    <td style={{ padding: '3px 6px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {item.type}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Status Bar */}
      <div 
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '2px 6px',
          backgroundColor: '#d4d0c8',
          borderTop: '1px solid #808080',
          fontSize: '11px',
          color: '#000000',
        }}
      >
        <div>{recycleBin.length} item(s)</div>
        <div>{selectedItem ? `Selected: ${selectedItem.name} (${selectedItem.size})` : ''}</div>
      </div>

      {/* Item Context Menu */}
      {contextMenu.visible && (
        <div 
          className="win-border-outset"
          style={{
            position: 'fixed',
            top: contextMenu.y,
            left: contextMenu.x,
            backgroundColor: '#d4d0c8',
            padding: '2px',
            zIndex: 100000,
            minWidth: '150px',
            boxShadow: '2px 2px 5px rgba(0,0,0,0.3)',
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <div 
            className="start-menu-item"
            onClick={() => {
              restoreFromRecycleBin(contextMenu.itemId);
              setSelectedId(null);
              setContextMenu({ visible: false, x: 0, y: 0, itemId: null });
            }}
            style={{ fontWeight: 'bold' }}
          >
            <span>Restore</span>
          </div>
          <div 
            className="start-menu-item"
            onClick={() => {
              const item = recycleBin.find(x => x.id === contextMenu.itemId);
              setContextMenu({ visible: false, x: 0, y: 0, itemId: null });
              retroConfirm({
                title: 'Confirm File Delete',
                message: item ? `Are you sure you want to permanently delete '${item.name}'?` : 'Are you sure you want to permanently delete this item?',
                iconType: 'warning',
                confirmText: 'Yes',
                cancelText: 'No',
                onConfirm: () => {
                  deletePermanentlyFromRecycleBin(contextMenu.itemId);
                  setSelectedId(null);
                }
              });
            }}
          >
            <span>Delete Permanently</span>
          </div>
          <div style={{ height: '1px', backgroundColor: '#808080', margin: '2px 0' }} />
          <div 
            className="start-menu-item"
            onClick={() => {
              const it = recycleBin.find(x => x.id === contextMenu.itemId);
              setPropertiesModal({ visible: true, item: it });
              setContextMenu({ visible: false, x: 0, y: 0, itemId: null });
            }}
          >
            <span>Properties</span>
          </div>
        </div>
      )}

      {/* Properties Modal */}
      {propertiesModal.visible && propertiesModal.item && (
        <div 
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100vw',
            height: '100vh',
            backgroundColor: 'rgba(0,0,0,0.2)',
            zIndex: 100001,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
          onClick={() => setPropertiesModal({ visible: false, item: null })}
        >
          <div 
            className="win-border-outset"
            style={{
              width: '320px',
              backgroundColor: '#d4d0c8',
              padding: '3px',
              boxShadow: '3px 3px 10px rgba(0,0,0,0.5)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Title Bar */}
            <div 
              style={{
                background: 'linear-gradient(90deg, #0a246a, #a6caf0)',
                color: '#ffffff',
                padding: '3px 6px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                fontWeight: 'bold',
              }}
            >
              <span>{propertiesModal.item.name} Properties</span>
              <button 
                onClick={() => setPropertiesModal({ visible: false, item: null })}
                style={{
                  width: '16px',
                  height: '14px',
                  backgroundColor: '#d4d0c8',
                  border: '1px solid #ffffff',
                  fontSize: '9px',
                  lineHeight: '1',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                ✕
              </button>
            </div>
            {/* Body */}
            <div style={{ padding: '12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                {getItemIcon(propertiesModal.item)}
                <strong>{propertiesModal.item.name}</strong>
              </div>
              <div style={{ height: '1px', backgroundColor: '#808080' }} />
              <div><strong>Type:</strong> {propertiesModal.item.type}</div>
              <div><strong>Origin:</strong> {propertiesModal.item.originalLocation}</div>
              <div><strong>Deleted on:</strong> {propertiesModal.item.dateDeleted}</div>
              <div><strong>Size:</strong> {propertiesModal.item.size}</div>
              <div style={{ height: '1px', backgroundColor: '#808080' }} />
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '6px' }}>
                <button
                  onClick={() => setPropertiesModal({ visible: false, item: null })}
                  className="win-border-outset"
                  style={{ padding: '3px 14px', backgroundColor: '#d4d0c8', cursor: 'pointer' }}
                >
                  OK
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

