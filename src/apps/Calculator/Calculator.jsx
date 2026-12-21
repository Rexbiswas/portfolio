import React, { useState, useEffect, useRef } from 'react';
import { useStore, notify } from '../../store';
import './Calculator.css';

export const Calculator = () => {
  const focusedWindow = useStore((s) => s.focusedWindow);
  const [mode, setMode] = useState('Standard'); // 'Standard' | 'Scientific'
  const [sideTab, setSideTab] = useState('history'); // 'history' | 'memory'

  const [display, setDisplay] = useState('0');
  const [expression, setExpression] = useState('');
  const [prevValue, setPrevValue] = useState(null);
  const [operator, setOperator] = useState(null);
  const [waitingForOperand, setWaitingForOperand] = useState(false);

  const [history, setHistory] = useState([]);
  const [memoryList, setMemoryList] = useState([]);

  const hasMemory = memoryList.length > 0;
  const activeMemory = hasMemory ? memoryList[0] : 0;

  const formatResult = (val) => {
    if (val === null || !Number.isFinite(val)) return 'Error';
    return String(Number(val.toPrecision(12)));
  };

  const opSymbol = (op) => (op === '*' ? '×' : op === '/' ? '÷' : op === '-' ? '−' : op);

  const compute = (a, b, op) => {
    switch (op) {
      case '+':
        return a + b;
      case '-':
        return a - b;
      case '*':
        return a * b;
      case '/':
        return b === 0 ? null : a / b;
      case '^':
        return Math.pow(a, b);
      default:
        return b;
    }
  };

  const inputDigit = (digit) => {
    if (display === 'Error') {
      setDisplay(String(digit));
      setExpression('');
      setWaitingForOperand(false);
      return;
    }
    if (waitingForOperand) {
      setDisplay(String(digit));
      setWaitingForOperand(false);
    } else {
      setDisplay(display === '0' ? String(digit) : display + String(digit));
    }
  };

  const inputDot = () => {
    if (display === 'Error' || waitingForOperand) {
      setDisplay('0.');
      setWaitingForOperand(false);
    } else if (!display.includes('.')) {
      setDisplay(display + '.');
    }
  };

  const clearAll = () => {
    setDisplay('0');
    setExpression('');
    setPrevValue(null);
    setOperator(null);
    setWaitingForOperand(false);
  };

  const clearEntry = () => {
    setDisplay('0');
  };

  const backspace = () => {
    if (waitingForOperand || display === 'Error') return;
    if (display.length <= 1 || (display.length === 2 && display.startsWith('-'))) {
      setDisplay('0');
    } else {
      setDisplay(display.slice(0, -1));
    }
  };

  const handleOperator = (nextOp) => {
    const inputVal = parseFloat(display);
    if (Number.isNaN(inputVal)) return;

    if (prevValue === null) {
      setPrevValue(inputVal);
      setExpression(`${formatResult(inputVal)} ${opSymbol(nextOp)}`);
    } else if (operator && !waitingForOperand) {
      const res = compute(prevValue, inputVal, operator);
      if (res === null) {
        setDisplay('Error');
        setExpression('');
        setPrevValue(null);
        setOperator(null);
        setWaitingForOperand(true);
        return;
      }
      const resStr = formatResult(res);
      setPrevValue(res);
      setDisplay(resStr);
      setExpression(`${resStr} ${opSymbol(nextOp)}`);
    } else {
      setExpression(`${formatResult(prevValue)} ${opSymbol(nextOp)}`);
    }

    setWaitingForOperand(true);
    setOperator(nextOp);
  };

  const handleEquals = () => {
    const inputVal = parseFloat(display);
    if (operator && prevValue !== null && !Number.isNaN(inputVal)) {
      const res = compute(prevValue, inputVal, operator);
      const resStr = formatResult(res);
      const exprText = `${formatResult(prevValue)} ${opSymbol(operator)} ${formatResult(inputVal)} =`;
      setExpression(exprText);
      setDisplay(resStr);
      if (resStr !== 'Error') {
        setHistory((prev) => [{ id: Date.now(), expr: exprText, result: resStr }, ...prev].slice(0, 30));
      }
      setPrevValue(null);
      setOperator(null);
      setWaitingForOperand(true);
    }
  };

  const applyUnary = (label, fn) => {
    const val = parseFloat(display);
    if (Number.isNaN(val)) return;
    const res = fn(val);
    const resStr = formatResult(res);
    const exprText = `${label}(${formatResult(val)}) =`;
    setExpression(exprText);
    setDisplay(resStr);
    if (resStr !== 'Error') {
      setHistory((prev) => [{ id: Date.now(), expr: exprText, result: resStr }, ...prev].slice(0, 30));
    }
    setWaitingForOperand(true);
  };

  const handleNegate = () => {
    if (display === '0' || display === 'Error') return;
    setDisplay(display.startsWith('-') ? display.slice(1) : '-' + display);
  };

  const handlePercent = () => {
    const val = parseFloat(display);
    if (Number.isNaN(val)) return;
    const next = prevValue !== null ? (prevValue * val) / 100 : val / 100;
    setDisplay(formatResult(next));
    setWaitingForOperand(true);
  };

  const handleMemoryStore = () => {
    const v = parseFloat(display);
    if (Number.isNaN(v)) return;
    setMemoryList((prev) => [v, ...prev]);
    setWaitingForOperand(true);
  };

  const handleMemoryAdd = (sign = 1) => {
    const v = parseFloat(display);
    if (Number.isNaN(v)) return;
    if (!hasMemory) {
      setMemoryList([v * sign]);
    } else {
      setMemoryList((prev) => [prev[0] + v * sign, ...prev.slice(1)]);
    }
    setWaitingForOperand(true);
  };

  const actionsRef = useRef({});
  actionsRef.current = {
    inputDigit,
    inputDot,
    handleOperator,
    handlePercent,
    applyUnary,
    handleNegate,
    handleEquals,
    backspace,
    clearEntry,
    clearAll,
    clearMemory: () => setMemoryList([]),
    recallMemory: () => {
      if (hasMemory) {
        setDisplay(formatResult(activeMemory));
        setWaitingForOperand(true);
      }
    },
    handleMemoryStore,
    handleMemoryAdd,
    copyDisplay: () => {
      navigator.clipboard?.writeText(display).catch(() => {});
      notify({ type: 'info', title: 'Calculator', message: `Copied ${display}` });
    },
  };

  useEffect(() => {
    if (focusedWindow !== 'calculator') return;
    const onKeyDown = (e) => {
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (document.querySelector('[data-retro-modal="true"], .retro-dialog-overlay')) return;

      const a = actionsRef.current;
      const key = e.key;
      const isMod = e.ctrlKey || e.metaKey;

      if (isMod) {
        const lower = key.toLowerCase();
        if (lower === 'c') { e.preventDefault(); a.copyDisplay(); }
        else if (lower === 'l') { e.preventDefault(); a.clearMemory(); }
        else if (lower === 'r') { e.preventDefault(); a.recallMemory(); }
        else if (lower === 'm') { e.preventDefault(); a.handleMemoryStore(); }
        else if (lower === 'p') { e.preventDefault(); a.handleMemoryAdd(1); }
        else if (lower === 'q') { e.preventDefault(); a.handleMemoryAdd(-1); }
        return;
      }

      if (/^[0-9]$/.test(key)) { e.preventDefault(); a.inputDigit(key); }
      else if (key === '.') { e.preventDefault(); a.inputDot(); }
      else if (key === '+') { e.preventDefault(); a.handleOperator('+'); }
      else if (key === '-') { e.preventDefault(); a.handleOperator('-'); }
      else if (key === '*') { e.preventDefault(); a.handleOperator('*'); }
      else if (key === '/') { e.preventDefault(); a.handleOperator('/'); }
      else if (key === '%') { e.preventDefault(); a.handlePercent(); }
      else if (key === '^') { e.preventDefault(); a.handleOperator('^'); }
      else if (key.toLowerCase() === 'r') { e.preventDefault(); a.applyUnary('1/', (v) => (v === 0 ? null : 1 / v)); }
      else if (key === '@') { e.preventDefault(); a.applyUnary('sqr', (v) => v * v); }
      else if (key === 'F9') { e.preventDefault(); a.handleNegate(); }
      else if (key === 'Enter' || key === '=') { e.preventDefault(); e.stopPropagation(); a.handleEquals(); }
      else if (key === 'Backspace') { e.preventDefault(); a.backspace(); }
      else if (key === 'Delete') { e.preventDefault(); a.clearEntry(); }
      else if (key === 'Escape') { e.preventDefault(); a.clearAll(); }
    };

    window.addEventListener('keydown', onKeyDown, { capture: true });
    return () => window.removeEventListener('keydown', onKeyDown, { capture: true });
  }, [focusedWindow]);

  return (
    <div className="win98-calc-shell">
      {/* Left: Calculator Keypad */}
      <div className="win98-calc-main">
        <div className="win98-calc-header">
          <button
            type="button"
            className="win-border-outset win98-calc-mode-btn"
            onClick={() => setMode((m) => (m === 'Standard' ? 'Scientific' : 'Standard'))}
            title="Switch between Standard and Scientific mode"
          >
            ☰ {mode}
          </button>
        </div>

        {/* Display */}
        <div className="win98-calc-screen win-border-inset">
          <div className="win98-calc-expr">{expression || '\u00A0'}</div>
          <div className="win98-calc-display" aria-live="polite">{display}</div>
        </div>

        {/* Memory Row */}
        <div className="win98-calc-mem-row">
          <button type="button" className="win-border-outset win98-calc-mem-btn" disabled={!hasMemory} onClick={() => setMemoryList([])}>MC</button>
          <button type="button" className="win-border-outset win98-calc-mem-btn" disabled={!hasMemory} onClick={() => { setDisplay(formatResult(activeMemory)); setWaitingForOperand(true); }}>MR</button>
          <button type="button" className="win-border-outset win98-calc-mem-btn" onClick={() => handleMemoryAdd(1)}>M+</button>
          <button type="button" className="win-border-outset win98-calc-mem-btn" onClick={() => handleMemoryAdd(-1)}>M-</button>
          <button type="button" className="win-border-outset win98-calc-mem-btn" onClick={handleMemoryStore}>MS</button>
        </div>

        {/* Optional Scientific Row */}
        {mode === 'Scientific' && (
          <div className="win98-calc-sci-row">
            <button type="button" className="win-border-outset win98-calc-btn" onClick={() => applyUnary('sin', Math.sin)}>sin</button>
            <button type="button" className="win-border-outset win98-calc-btn" onClick={() => applyUnary('cos', Math.cos)}>cos</button>
            <button type="button" className="win-border-outset win98-calc-btn" onClick={() => applyUnary('log', (v) => (v > 0 ? Math.log10(v) : null))}>log</button>
            <button type="button" className="win-border-outset win98-calc-btn" onClick={() => handleOperator('^')}>x^y</button>
            <button type="button" className="win-border-outset win98-calc-btn" onClick={() => { setDisplay(formatResult(Math.PI)); setWaitingForOperand(true); }}>π</button>
          </div>
        )}

        {/* 4-column Standard Grid */}
        <div className="win98-calc-grid">
          <button type="button" className="win-border-outset win98-calc-btn fn" onClick={handlePercent}>%</button>
          <button type="button" className="win-border-outset win98-calc-btn fn" onClick={clearEntry}>CE</button>
          <button type="button" className="win-border-outset win98-calc-btn fn" onClick={clearAll}>C</button>
          <button type="button" className="win-border-outset win98-calc-btn fn" onClick={backspace} title="Backspace">⌫</button>

          <button type="button" className="win-border-outset win98-calc-btn fn" onClick={() => applyUnary('1/', (v) => (v === 0 ? null : 1 / v))}>1/x</button>
          <button type="button" className="win-border-outset win98-calc-btn fn" onClick={() => applyUnary('sqr', (v) => v * v)}>x²</button>
          <button type="button" className="win-border-outset win98-calc-btn fn" onClick={() => applyUnary('√', (v) => (v < 0 ? null : Math.sqrt(v)))}>²√x</button>
          <button type="button" className="win-border-outset win98-calc-btn op" onClick={() => handleOperator('/')}>÷</button>

          <button type="button" className="win-border-outset win98-calc-btn num" onClick={() => inputDigit('7')}>7</button>
          <button type="button" className="win-border-outset win98-calc-btn num" onClick={() => inputDigit('8')}>8</button>
          <button type="button" className="win-border-outset win98-calc-btn num" onClick={() => inputDigit('9')}>9</button>
          <button type="button" className="win-border-outset win98-calc-btn op" onClick={() => handleOperator('*')}>×</button>

          <button type="button" className="win-border-outset win98-calc-btn num" onClick={() => inputDigit('4')}>4</button>
          <button type="button" className="win-border-outset win98-calc-btn num" onClick={() => inputDigit('5')}>5</button>
          <button type="button" className="win-border-outset win98-calc-btn num" onClick={() => inputDigit('6')}>6</button>
          <button type="button" className="win-border-outset win98-calc-btn op" onClick={() => handleOperator('-')}>−</button>

          <button type="button" className="win-border-outset win98-calc-btn num" onClick={() => inputDigit('1')}>1</button>
          <button type="button" className="win-border-outset win98-calc-btn num" onClick={() => inputDigit('2')}>2</button>
          <button type="button" className="win-border-outset win98-calc-btn num" onClick={() => inputDigit('3')}>3</button>
          <button type="button" className="win-border-outset win98-calc-btn op" onClick={() => handleOperator('+')}>+</button>

          <button type="button" className="win-border-outset win98-calc-btn num" onClick={handleNegate}>+/-</button>
          <button type="button" className="win-border-outset win98-calc-btn num" onClick={() => inputDigit('0')}>0</button>
          <button type="button" className="win-border-outset win98-calc-btn num" onClick={inputDot}>.</button>
          <button type="button" className="win-border-outset win98-calc-btn eq" onClick={handleEquals}>=</button>
        </div>
      </div>

      {/* Right: History & Memory Side Panel */}
      <div className="win98-calc-side win-border-inset">
        <div className="win98-calc-side-tabs">
          <button
            type="button"
            className={`win98-calc-side-tab ${sideTab === 'history' ? 'active' : ''}`}
            onClick={() => setSideTab('history')}
          >
            History
          </button>
          <button
            type="button"
            className={`win98-calc-side-tab ${sideTab === 'memory' ? 'active' : ''}`}
            onClick={() => setSideTab('memory')}
          >
            Memory
          </button>
        </div>

        <div className="win98-calc-side-body">
          {sideTab === 'history' ? (
            history.length === 0 ? (
              <div className="win98-calc-empty">There&apos;s no history yet.</div>
            ) : (
              history.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="win98-calc-hist-item"
                  onClick={() => {
                    setDisplay(item.result);
                    setExpression(item.expr);
                    setWaitingForOperand(true);
                  }}
                >
                  <div className="win98-calc-hist-expr">{item.expr}</div>
                  <div className="win98-calc-hist-res">{item.result}</div>
                </button>
              ))
            )
          ) : memoryList.length === 0 ? (
            <div className="win98-calc-empty">There&apos;s nothing saved in memory.</div>
          ) : (
            memoryList.map((val, idx) => (
              <button
                key={`${val}-${idx}`}
                type="button"
                className="win98-calc-hist-item"
                onClick={() => {
                  setDisplay(formatResult(val));
                  setWaitingForOperand(true);
                }}
              >
                <div className="win98-calc-hist-res">{formatResult(val)}</div>
              </button>
            ))
          )}
        </div>

        {((sideTab === 'history' && history.length > 0) || (sideTab === 'memory' && memoryList.length > 0)) && (
          <button
            type="button"
            className="win-border-outset win98-calc-clear-side"
            onClick={() => (sideTab === 'history' ? setHistory([]) : setMemoryList([]))}
          >
            Clear {sideTab === 'history' ? 'History' : 'Memory'}
          </button>
        )}
      </div>
    </div>
  );
};
