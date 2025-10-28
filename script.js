// script.js
(function(){
  const exprEl = document.getElementById('expr');
  const valueEl = document.getElementById('value');
  const keys = document.querySelector('.keys');

  let expr = '';
  let current = '0';
  let justEvaluated = false;

  const updateDisplay = () => {
    exprEl.textContent = expr || '\u00A0';
    valueEl.textContent = current || '0';
  };

  const append = (ch) => {
    if(justEvaluated && /[0-9.]/.test(ch)){
      expr = '';
      current = '0';
    }
    justEvaluated = false;

    if(/[0-9]/.test(ch)){
      current = (current === '0') ? ch : current + ch;
    } else if(ch === '.'){
      if(!current.includes('.')) current += '.';
    } else if(/[+\-*/]/.test(ch)){
      if(current.endsWith('.')) current = current.slice(0,-1);
      expr = (expr + ' ' + current + ' ' + ch).trim();
      current = '0';
    }
    updateDisplay();
  };

  const clearAll = () => { expr = ''; current = '0'; justEvaluated=false; updateDisplay(); };
  const negate = () => { if(current !== '0'){ current = current.startsWith('-') ? current.slice(1) : '-' + current; updateDisplay(); } };
  const percent = () => { const n = parseFloat(current||'0'); current = String(n/100); updateDisplay(); };

  const evaluate = () => {
    if(current.endsWith('.')) current = current.slice(0,-1);
    let full = (expr + ' ' + current).trim();
    if(!full) return;
    if(!/^[0-9+\-*/.\s()]+$/.test(full)) return;
    try{
      const res = Function('return (' + full + ')')();
      const out = (Number.isFinite(res)) ? res : 0;
      current = String(Number(out.toFixed(12)).toString());
      expr = '';
      justEvaluated = true;
      updateDisplay();
    }catch(e){
      current = 'Error'; expr=''; justEvaluated=true; updateDisplay();
    }
  };

  const backspace = () => {
    if(justEvaluated){ clearAll(); return; }
    if(current && current !== '0'){
      current = current.slice(0,-1);
      if(current === '' || current === '-') current = '0';
      updateDisplay();
    }
  };

  keys.addEventListener('click', (e)=>{
    const btn = e.target.closest('button.key'); if(!btn) return;
    const val = btn.dataset.value; const act = btn.dataset.action;
    if(val) append(val); else if(act==='clear') clearAll(); else if(act==='negate') negate();
    else if(act==='percent') percent(); else if(act==='equals') evaluate();
  });

  document.addEventListener('keydown', (e)=>{
    const k = e.key;
    if(/[0-9]/.test(k)) append(k);
    else if(k==='.' ) append('.');
    else if(['+','-','*','/'].includes(k)) append(k);
    else if(k==='Enter' || k==='='){ e.preventDefault(); evaluate(); }
    else if(k==='Backspace'){ backspace(); }
    else if(k==='Escape'){ clearAll(); }
  });

  updateDisplay();
})();