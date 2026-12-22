import React, { useState, useRef, useEffect } from 'react';

export const Win98Select = ({
  value,
  onChange,
  children,
  className = '',
  style = {},
  id,
  disabled = false,
  'aria-label': ariaLabel,
}) => {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);

  const options = React.Children.toArray(children)
    .filter((child) => React.isValidElement(child) && child.type === 'option')
    .map((child) => ({
      value: child.props.value !== undefined ? String(child.props.value) : String(child.props.children ?? ''),
      label: child.props.children,
      disabled: Boolean(child.props.disabled),
    }));

  const currentStr = value !== undefined && value !== null ? String(value) : '';
  const selectedOption = options.find((o) => o.value === currentStr) || options[0];

  useEffect(() => {
    if (!open) return undefined;
    const handleOutside = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleKey);
    return () => {
      window.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  const handleSelect = (opt) => {
    if (opt.disabled) return;
    setOpen(false);
    if (onChange) {
      onChange({ target: { value: opt.value } });
    }
  };

  const handleKeyDown = (e) => {
    if (disabled) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      setOpen((p) => !p);
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const idx = options.findIndex((o) => o.value === currentStr);
      const dir = e.key === 'ArrowDown' ? 1 : -1;
      const nextIdx = (idx + dir + options.length) % options.length;
      if (options[nextIdx]) {
        handleSelect(options[nextIdx]);
      }
    }
  };

  return (
    <div
      ref={rootRef}
      className={`win98-select ${disabled ? 'disabled' : ''} ${className}`}
      style={style}
    >
      <button
        type="button"
        id={id}
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
        className="win98-select-trigger"
        onClick={(e) => {
          e.stopPropagation();
          if (!disabled) setOpen((p) => !p);
        }}
        onKeyDown={handleKeyDown}
      >
        <span className="win98-select-value">{selectedOption?.label ?? ''}</span>
        <span className="win98-select-arrow" aria-hidden="true">▼</span>
      </button>

      {open && (
        <div className="win98-select-popup" role="listbox" onClick={(e) => e.stopPropagation()}>
          {options.map((opt) => {
            const isSelected = opt.value === currentStr;
            return (
              <button
                key={opt.value}
                type="button"
                role="option"
                aria-selected={isSelected}
                disabled={opt.disabled}
                className={`win98-select-option ${isSelected ? 'selected' : ''}`}
                onClick={() => handleSelect(opt)}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
