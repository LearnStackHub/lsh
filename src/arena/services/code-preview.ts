import type { CodeLevel } from '../types';

const WEB_SANDBOX_CSS = `*{box-sizing:border-box}
body{margin:0;min-height:100vh;padding:20px;background:#0b1224;color:#f1f5f9;font-family:system-ui,sans-serif;display:flex;align-items:flex-start;justify-content:center}
.card{max-width:420px;width:100%;padding:20px;border-radius:14px;background:#111827;border:1px solid #334155;display:flex;flex-direction:column;gap:10px}
h1,h2,h3{margin:0}
p{margin:0;line-height:1.5;color:#cbd5e1}
button{padding:10px 16px;border:0;border-radius:10px;background:#2563eb;color:#fff;font-weight:600;cursor:pointer}`;

export function buildPreviewDocument(level: CodeLevel, userCode: string): string {
  if (level.preview === 'web' && level.track === 'html') {
    const css = level.companionCss || WEB_SANDBOX_CSS;
    return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${css}</style></head><body>${userCode}</body></html>`;
  }
  if (level.preview === 'web' && level.track === 'css') {
    const html = level.companionHtml || '<div class="card"><h2>Preview</h2><p>Edit CSS on the left.</p></div>';
    return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${userCode}</style></head><body>${html}</body></html>`;
  }
  if (level.preview === 'web' && (level.track === 'javascript' || level.track === 'react')) {
    const html = level.companionHtml || '<Category></Category>';
    const css = level.companionCss || WEB_SANDBOX_CSS;
    const safe = userCode.replace(/<\/script/gi, '<\\/script');
    const script =
      level.track === 'react'
        ? buildReactSandbox(safe)
        : `<script>try{${safe}}catch(e){document.body.insertAdjacentHTML('beforeend','<pre style=color:#fca5a5>'+e.message+'</pre>')}</script>`;
    return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${css}</style></head><body>${html}${script}</body></html>`;
  }
  return `<!DOCTYPE html><html><body><p>Preview not available.</p></body></html>`;
}

function buildReactSandbox(componentSource: string): string {
  return `<script>
const state=[];
let cursor=0;
function useState(init){const i=cursor++;if(!(i in state))state[i]=typeof init==='function'?init():init;return[state[i],(v)=>{state[i]=typeof v==='function'?v(state[i]):v;render()}];}
function render(){cursor=0;const root=document.getElementById('root');try{
${componentSource}
const names=[...${'`'}${componentSource}${'`'}.matchAll(/function\\s+([A-Z][\\w]*)/g)].map(m=>m[1]);
const fn=names.length?window[names[names.length-1]]:null;
if(typeof fn!=='function')throw new Error('Export a PascalCase component function.');
const el=fn();
root.innerHTML='<div class="card"><h2>'+(el.title||'Preview')+'</h2><p>'+(el.subtitle||'')+'</p></div>';
}catch(err){root.innerHTML='<pre style=color:#fca5a5>'+err.message+'</pre>';}}
render();
</script><div id="root"></div>`;
}

export function webPreviewLooksEmpty(source: string): boolean {
  const stripped = source.replace(/<!--[\s\S]*?-->/g, '');
  return !/<(h1|h2|p|button|a|ul|li|div|span)\b[^>]*>[\s\S]*?\S/i.test(stripped);
}