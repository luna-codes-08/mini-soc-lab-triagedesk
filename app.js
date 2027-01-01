const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let events = [], alerts = [], current = null, notes = {};
try { notes = JSON.parse(localStorage.getItem('soc-notes')) || {}; } catch {}
const save = () => { try { localStorage.setItem('soc-notes', JSON.stringify(notes)); } catch {} };
const info = e => decode(e.commandLine) || e.commandLine || e.path || (e.dstPort && 'port '+e.dstPort) || e.target || '';

function load(list) {
  if (!Array.isArray(list) || !list.every(e => e && e.action && !isNaN(Date.parse(e.ts))))
    return void ($('#status').textContent = 'Use a JSON array where every event has "ts" and "action".');
  events = list; alerts = detect(list); current = null;
  $('#status').textContent = `Loaded ${list.length} events.`;
  $('#detail').innerHTML = '<h2>Triage</h2><p>Select an alert to see its evidence.</p>';
  render();
}
function render() {
  const open = alerts.filter(a => !(notes[a.id]?.status||'').startsWith('Closed'));
  $('#stats').innerHTML = [['events',events.length],['alerts',alerts.length],['high severity',alerts.filter(a=>a.level==='high').length],['open',open.length]]
    .map(([k,v]) => `<p><b>${v}</b>${k}</p>`).join('');
  $('#alerts').innerHTML = alerts.map((a,i) => `<button class="alert ${a.level} ${a===current?'on':''}" data-i="${i}">
    <b>${esc(a.title)}</b><br>${a.level}, ${a.mitre}, ${esc(a.evidence[0].host)}, ${esc(notes[a.id]?.status||'New')}</button>`).join('') || '<p>No alerts yet. Load some logs.</p>';
  const q = $('#search').value.toLowerCase();
  $('#rows').innerHTML = events.filter(e => (JSON.stringify(e)+info(e)).toLowerCase().includes(q)).map(e =>
    `<tr><td>${esc(e.ts.slice(11,19))}</td><td>${esc(e.host)}</td><td>${esc(e.eventId||e.action)}</td><td>${esc(e.user)}</td><td>${esc(e.srcIp)}</td><td>${esc(info(e))}</td></tr>`).join('');
}
function show(a) {
  current = a;
  const n = notes[a.id] || {};
  $('#detail').innerHTML = `<h2>${esc(a.title)}</h2>
    <p><b>Possible benign cause:</b> ${esc(a.benign)}<br><b>First containment step:</b> ${esc(a.action)}</p>
    <pre>${esc(a.evidence.map(e => [e.ts,e.host,e.action,e.user,e.srcIp,info(e)].filter(Boolean).join('  ')).join('\n'))}</pre>
    <p><label>Status <select id="state">${['New','Investigating','Escalated','Closed: true positive','Closed: false positive']
      .map(s => `<option ${s===n.status?'selected':''}>${s}</option>`).join('')}</select></label></p>
    <textarea id="note" rows="4" placeholder="What did you check, and what did you conclude?">${esc(n.text)}</textarea>`;
  const update = () => { notes[a.id] = { status: $('#state').value, text: $('#note').value }; save(); render(); };
  $('#state').onchange = update; $('#note').oninput = update;
  render();
}
$('#alerts').onclick = e => { const b = e.target.closest('[data-i]'); if (b) show(alerts[b.dataset.i]); };
$('#sample').onclick = () => load(SAMPLE);
$('#search').oninput = render;
$('#upload').onchange = async e => {
  const file = e.target.files[0]; if (!file) return;
  try { load(JSON.parse(await file.text())); } catch { $('#status').textContent = 'That file is not valid JSON.'; }
};
$('#export').onclick = () => {
  if (!alerts.length) return void ($('#status').textContent = 'Load logs before exporting.');
  const md = '# Incident report\n\n' + alerts.map(a => `## ${a.title} (${a.level}, ${a.mitre})
- Host: ${a.evidence[0].host}
- First seen: ${a.evidence[0].ts}
- Events: ${a.evidence.length}
- Status: ${notes[a.id]?.status || 'New'}
- Notes: ${notes[a.id]?.text || 'None'}
- Containment: ${a.action}
`).join('\n');
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([md], {type:'text/markdown'}));
  link.download = 'incident-report.md'; link.click();
};
render();
