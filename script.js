(function(){
  const displayEl = document.getElementById('display');
  const historyEl = document.getElementById('history');
  const screenEl = document.getElementById('screen');

  let current = '0';
  let previous = null;
  let operator = null;
  let justEvaluated = false;

  const opSymbols = { add:'+', subtract:'−', multiply:'×', divide:'÷' };

  function formatNumber(n){
    if (!isFinite(n)) return 'Error';
    let s = n.toString();
    if (s.length > 12) {
      s = parseFloat(n.toPrecision(10)).toString();
    }
    return s.replace('.', ',');
  }

  function render(mode){
    displayEl.textContent = current;

    displayEl.classList.remove('pop', 'result', 'error');
    void displayEl.offsetWidth; // reset animasi
    if (current === 'Error'){
      displayEl.classList.add('error');
    } else if (mode === 'result'){
      displayEl.classList.add('result');
      screenEl.classList.remove('flash');
      void screenEl.offsetWidth;
      screenEl.classList.add('flash');
    } else if (mode === 'pop'){
      displayEl.classList.add('pop');
    }

    if (operator && previous !== null){
      historyEl.textContent = `${formatNumber(previous)} ${opSymbols[operator]}`;
    } else if (justEvaluated && previous !== null){
      historyEl.textContent = '';
    } else {
      historyEl.textContent = '';
    }
  }

  function spawnRipple(btn, x, y){
    const rect = btn.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height) * 1.4;
    const ripple = document.createElement('span');
    ripple.className = 'ripple';
    ripple.style.width = ripple.style.height = size + 'px';
    ripple.style.left = (x - rect.left - size / 2) + 'px';
    ripple.style.top = (y - rect.top - size / 2) + 'px';
    btn.appendChild(ripple);
    ripple.addEventListener('animationend', () => ripple.remove());
  }

  function inputDigit(d){
    if (justEvaluated){
      current = d;
      justEvaluated = false;
      return;
    }
    if (current === '0') current = d;
    else current += d;
  }

  function inputDecimal(){
    if (justEvaluated){
      current = '0,';
      justEvaluated = false;
      return;
    }
    if (!current.includes(',')) current += ',';
  }

  function toNumber(s){
    return parseFloat(s.replace(',', '.'));
  }

  function compute(a, op, b){
    switch(op){
      case 'add': return a + b;
      case 'subtract': return a - b;
      case 'multiply': return a * b;
      case 'divide': return b === 0 ? NaN : a / b;
      default: return b;
    }
  }

  function chooseOperator(op){
    const value = toNumber(current);
    if (operator && previous !== null && !justEvaluated){
      const result = compute(previous, operator, value);
      previous = result;
      current = formatNumber(result);
    } else {
      previous = value;
    }
    operator = op;
    justEvaluated = false;
  }

  function equals(){
    if (operator === null || previous === null) return;
    const value = toNumber(current);
    const result = compute(previous, operator, value);
    current = formatNumber(result);
    historyEl.textContent = `${formatNumber(previous)} ${opSymbols[operator]} ${formatNumber(value)} =`;
    previous = null;
    operator = null;
    justEvaluated = true;
    return;
  }

  function clearAll(){
    current = '0';
    previous = null;
    operator = null;
    justEvaluated = false;
  }

  function negate(){
    if (current === '0') return;
    current = current.startsWith('-') ? current.slice(1) : '-' + current;
  }

  function percent(){
    const value = toNumber(current) / 100;
    current = formatNumber(value);
  }

  function pressVisual(btn){
    btn.classList.add('pressed');
    setTimeout(() => btn.classList.remove('pressed'), 90);
  }

  document.querySelectorAll('.keys button').forEach(btn => {
    btn.addEventListener('click', (e) => {
      pressVisual(btn);
      spawnRipple(btn, e.clientX || (btn.getBoundingClientRect().left + btn.offsetWidth/2), e.clientY || (btn.getBoundingClientRect().top + btn.offsetHeight/2));
      const action = btn.dataset.action;
      switch(action){
        case 'num': inputDigit(btn.dataset.value); break;
        case 'decimal': inputDecimal(); break;
        case 'clear': clearAll(); break;
        case 'negate': negate(); break;
        case 'percent': percent(); break;
        case 'add': case 'subtract': case 'multiply': case 'divide':
          chooseOperator(action); break;
        case 'equals': equals(); break;
      }
      render(action === 'equals' ? 'result' : 'pop');
    });
  });

  window.addEventListener('keydown', (e) => {
    const key = e.key;
    let btn = null;
    if (/^[0-9]$/.test(key)){
      inputDigit(key);
      btn = [...document.querySelectorAll('[data-action="num"]')].find(b => b.dataset.value === key);
    } else if (key === '.' || key === ','){
      inputDecimal();
      btn = document.querySelector('[data-action="decimal"]');
    } else if (key === '+'){
      chooseOperator('add'); btn = document.querySelector('[data-action="add"]');
    } else if (key === '-'){
      chooseOperator('subtract'); btn = document.querySelector('[data-action="subtract"]');
    } else if (key === '*'){
      chooseOperator('multiply'); btn = document.querySelector('[data-action="multiply"]');
    } else if (key === '/'){
      e.preventDefault();
      chooseOperator('divide'); btn = document.querySelector('[data-action="divide"]');
    } else if (key === 'Enter' || key === '='){
      equals(); btn = document.querySelector('[data-action="equals"]');
    } else if (key === 'Escape'){
      clearAll(); btn = document.querySelector('[data-action="clear"]');
    } else if (key === 'Backspace'){
      current = current.length > 1 ? current.slice(0, -1) : '0';
    } else if (key === '%'){
      percent(); btn = document.querySelector('[data-action="percent"]');
    } else {
      return;
    }
    if (btn) {
      pressVisual(btn);
      const r = btn.getBoundingClientRect();
      spawnRipple(btn, r.left + r.width/2, r.top + r.height/2);
    }
    render(key === 'Enter' || key === '=' ? 'result' : 'pop');
  });

  render(null);
})();