'use strict';

/* ==========================================================
   JavaScript Calculator
   - state object holds everything the calculator "knows"
   - actions (digit, operator, ...) change the state
   - render() is the only function that touches the DOM
   ========================================================== */

const MAX_DIGITS = 15;
const SYMBOLS = { '+': '+', '-': '−', '*': '×', '/': '÷' };

const els = {
  form: document.getElementById('calculator'),
  display: document.getElementById('display'),
  expression: document.getElementById('expression'),
  message: document.getElementById('message'),
  operatorKeys: document.querySelectorAll('[data-action="operator"]')
};

// current  : the number being typed, kept as TEXT so "0." and "5.0" are preserved
// first    : left operand once an operator has been chosen
// operator : pending operator (+ - * /) or null
// awaiting : true right after an operator, so the next digit starts a new entry
// fresh    : true right after "=", so the next digit starts a new calculation
const state = createInitialState();

function createInitialState() {
  return {
    current: '0',
    first: null,
    operator: null,
    awaiting: false,
    fresh: false,
    expression: '',
    message: '',
    error: false
  };
}

/* ---------------- Arithmetic (explicit JavaScript operators) ---------------- */

function calculate(a, operator, b) {
  let result;
  switch (operator) {
    case '+': result = a + b; break;
    case '-': result = a - b; break;
    case '*': result = a * b; break;
    case '/':
      if (b === 0) return { error: 'Cannot divide by zero' };
      result = a / b;
      break;
    default:
      return { error: 'Unknown operation' };
  }
  if (!Number.isFinite(result)) return { error: 'Result is too large' };
  // Remove floating point noise: 0.1 + 0.2 -> 0.3
  return { value: parseFloat(result.toPrecision(12)) };
}

// Turn a number into display text that fits the screen
function format(n) {
  let text = String(n);
  if (text.length > MAX_DIGITS) {
    text = Number(n).toExponential(8).replace(/\.?0+e/, 'e');
  }
  return text;
}

/* ---------------- Actions ---------------- */

function setMessage(text) {
  state.message = text || '';
}

function resetAll() {
  Object.assign(state, createInitialState());
}

// If an error is showing, any new input starts from a clean calculator
function clearErrorIfAny() {
  if (state.error) resetAll();
}

function inputDigit(digit) {
  clearErrorIfAny();
  setMessage('');

  if (state.fresh) {                 // new calculation after "="
    resetAll();
  }
  if (state.awaiting) {              // first digit of the second operand
    state.current = digit;
    state.awaiting = false;
    return;
  }
  if (state.current.replace(/[-.]/g, '').length >= MAX_DIGITS) {
    setMessage('Maximum of ' + MAX_DIGITS + ' digits reached');
    return;
  }
  state.current = state.current === '0' ? digit : state.current + digit;
}

function inputDecimal() {
  clearErrorIfAny();
  setMessage('');

  if (state.fresh) resetAll();
  if (state.awaiting) {
    state.current = '0.';
    state.awaiting = false;
    return;
  }
  if (state.current.includes('.')) {
    setMessage('Only one decimal point is allowed');
    return;
  }
  state.current += '.';
}

function chooseOperator(operator) {
  if (state.error) return;
  setMessage('');

  const entry = parseFloat(state.current);

  if (state.operator && !state.awaiting) {
    // Chained operation, e.g. 2 + 3 + ... : evaluate left to right
    const outcome = calculate(state.first, state.operator, entry);
    if (outcome.error) return showError(outcome.error);
    state.first = outcome.value;
    state.current = format(outcome.value);
  } else if (state.first === null || state.fresh) {
    state.first = entry;
  }

  state.operator = operator;
  state.awaiting = true;
  state.fresh = false;
  state.expression = format(state.first) + ' ' + SYMBOLS[operator];
}

function equals() {
  if (state.error) return;
  setMessage('');

  if (!state.operator) {
    state.expression = format(parseFloat(state.current)) + ' =';
    state.fresh = true;
    return;
  }

  const a = state.first;
  const b = parseFloat(state.current);
  const outcome = calculate(a, state.operator, b);
  if (outcome.error) return showError(outcome.error);

  state.expression = format(a) + ' ' + SYMBOLS[state.operator] + ' ' + format(b) + ' =';
  state.current = format(outcome.value);
  state.first = null;
  state.operator = null;
  state.awaiting = false;
  state.fresh = true;
}

function percent() {
  if (state.error) return;
  setMessage('');

  if (state.awaiting) {
    setMessage('Enter a number before using %');
    return;
  }

  const entry = parseFloat(state.current);

  if (state.operator) {
    // 200 + 10%  -> 10% of 200 = 20, so the sum becomes 200 + 20
    // 200 x 10%  -> 10 / 100 = 0.1, so the product becomes 200 x 0.1
    const asPercent = (state.operator === '+' || state.operator === '-')
      ? (state.first * entry) / 100
      : entry / 100;
    state.current = format(parseFloat(asPercent.toPrecision(12)));
    state.expression = format(state.first) + ' ' + SYMBOLS[state.operator] + ' ' + state.current;
  } else {
    // On its own, % divides the entry by 100
    const value = parseFloat((entry / 100).toPrecision(12));
    state.expression = format(entry) + ' %';
    state.current = format(value);
    state.fresh = !state.operator;   // keep typing allowed only when no operator is pending
    state.awaiting = false;
  }
}

// C: clear the current entry only, a pending operation is kept
function clearEntry() {
  if (state.error) return resetAll();
  setMessage('');
  state.current = '0';
  state.awaiting = false;
  if (state.fresh) {
    state.fresh = false;
    state.expression = '';
  }
}

// AC: reset everything
function allClear() {
  resetAll();
}

function backspace() {
  if (state.error || state.awaiting || state.fresh) return;
  setMessage('');
  const text = state.current;
  const tooShort = text.length <= 1 || (text.length === 2 && text[0] === '-');
  state.current = tooShort ? '0' : text.slice(0, -1);
}

function showError(text) {
  state.error = true;
  state.message = text;
  state.current = 'Error';
  state.first = null;
  state.operator = null;
  state.awaiting = false;
  state.fresh = false;
  state.expression = '';
}

/* ---------------- Rendering (all DOM updates live here) ---------------- */

function render() {
  els.display.value = state.current;
  els.expression.textContent = state.expression;
  els.message.textContent = state.message;

  const length = state.current.length;
  els.display.classList.toggle('is-error', state.error);
  els.display.classList.toggle('is-very-long', !state.error && length > 14);
  els.display.classList.toggle('is-long', !state.error && length > 9 && length <= 14);

  // Highlight the operator that is waiting for its second number
  els.operatorKeys.forEach(function (key) {
    const active = state.awaiting && key.dataset.value === state.operator;
    key.classList.toggle('is-active', active);
    key.setAttribute('aria-pressed', String(active));
  });
}

/* ---------------- Events ---------------- */

const actions = {
  'digit':      function (value) { inputDigit(value); },
  'decimal':    inputDecimal,
  'operator':   function (value) { chooseOperator(value); },
  'equals':     equals,
  'percent':    percent,
  'clear':      clearEntry,
  'all-clear':  allClear,
  'backspace':  backspace
};

// One delegated listener handles every button on the keypad
els.form.addEventListener('click', function (event) {
  const button = event.target.closest('button[data-action]');
  if (!button) return;
  actions[button.dataset.action](button.dataset.value);
  render();
});

// The form never submits or reloads the page
els.form.addEventListener('submit', function (event) {
  event.preventDefault();
});

// Keyboard support maps keys to the same actions
document.addEventListener('keydown', function (event) {
  if (event.ctrlKey || event.metaKey || event.altKey) return;

  const key = event.key;
  let handled = true;

  if (/^[0-9]$/.test(key)) inputDigit(key);
  else if (key === '.' || key === ',') inputDecimal();
  else if (key === '+' || key === '-' || key === '*' || key === '/') chooseOperator(key);
  else if (key === 'x' || key === 'X') chooseOperator('*');
  else if (key === '=' || key === 'Enter') equals();
  else if (key === '%') percent();
  else if (key === 'Backspace') backspace();
  else if (key === 'Escape') allClear();
  else if (key === 'c' || key === 'C' || key === 'Delete') clearEntry();
  else handled = false;           // unsupported keys are ignored

  if (handled) {
    event.preventDefault();       // stops "/" quick-find and Enter re-clicking a focused button
    render();
  }
});

render();
