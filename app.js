const $ = s => document.querySelector(s);

const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;'
}[c]));

let events = [];
let alerts = [];
let current = null;
let notes = {};

try {
  notes = JSON.parse(localStorage.getItem('soc-notes')) || {};
} catch {
  notes = {};
}

const saveNotes = () => {
  try {
    localStorage.setItem('soc-notes', JSON.stringify(notes));
    return true;
  } catch {
    $('#status').textContent = 'Could not save investigation notes.';
    return false;
  }
};

const saveEvents = () => {
  try {
    localStorage.setItem('soc-events', JSON.stringify(events));
    return true;
  } catch {
    $('#status').textContent = 'Could not save events in browser storage.';
    return false;
  }
};

const info = e =>
  decode(e.commandLine) ||
  e.commandLine ||
  e.path ||
  (e.dstPort && 'port ' + e.dstPort) ||
  e.target ||
  '';

function load(list) {
  if (
    !Array.isArray(list) ||
    !list.every(e => e && e.action && !isNaN(Date.parse(e.ts)))
  ) {
    $('#status').textContent =
      'Use a JSON array where every event has "ts" and "action".';
    return;
  }

  events = list;
  alerts = detect(list);
  current = null;

  saveEvents();

  $('#status').textContent = `Loaded ${list.length} events.`;

  $('#detail').innerHTML =
    '<h2>Triage</h2><p>Select an alert to see its evidence.</p>';

  render();
}

function render() {
  const open = alerts.filter(
    a => !(notes[a.id]?.status || '').startsWith('Closed')
  );

  $('#stats').innerHTML = [
    ['events', events.length],
    ['alerts', alerts.length],
    ['high severity', alerts.filter(a => a.level === 'high').length],
    ['open', open.length]
  ]
    .map(([k, v]) => `<p><b>${v}</b>${k}</p>`)
    .join('');

  $('#alerts').innerHTML = alerts.map((a, i) => `
    <button class="alert ${a.level} ${a === current ? 'on' : ''}"
      data-i="${i}">
      <b>${esc(a.title)}</b><br>
      ${esc(a.level)}, ${esc(a.mitre)},
      ${esc(a.evidence[0].host)},
      ${esc(notes[a.id]?.status || 'New')}
    </button>
  `).join('') || '<p>No alerts yet. Load some logs.</p>';

  const q = $('#search').value.toLowerCase();

  $('#rows').innerHTML = events
    .filter(e =>
      (JSON.stringify(e) + info(e)).toLowerCase().includes(q)
    )
    .map(e => `
      <tr>
        <td>${esc(e.ts.slice(11, 19))}</td>
        <td>${esc(e.host)}</td>
        <td>${esc(e.eventId || e.action)}</td>
        <td>${esc(e.user)}</td>
        <td>${esc(e.srcIp)}</td>
        <td>${esc(info(e))}</td>
      </tr>
    `).join('') || '<tr><td colspan="6">No matching events.</td></tr>';
}

function show(a) {
  current = a;

  const n = notes[a.id] || {};

  $('#detail').innerHTML = `
    <h2>${esc(a.title)}</h2>

    <p>
      <b>Possible benign cause:</b> ${esc(a.benign)}<br>
      <b>First containment step:</b> ${esc(a.action)}
    </p>

    <pre>${esc(a.evidence.map(e =>
      [e.ts, e.host, e.action, e.user, e.srcIp, info(e)]
        .filter(Boolean)
        .join('  ')
    ).join('\n'))}</pre>

    <p>
      <label>Status
        <select id="state">
          ${[
            'New',
            'Investigating',
            'Escalated',
            'Closed: true positive',
            'Closed: false positive'
          ].map(s =>
            `<option ${s === (n.status || 'New') ? 'selected' : ''}>${s}</option>`
          ).join('')}
        </select>
      </label>
    </p>

    <textarea id="note" rows="4"
      placeholder="What did you check, and what did you conclude?">${esc(n.text || '')}</textarea>

    <p class="save-message" id="save-message">
      ✓ Investigation changes are saved automatically.
    </p>
  `;

  const state = $('#state');
  const note = $('#note');

  // Save status when it changes.
  state.onchange = () => {
    notes[a.id] = {
      status: state.value,
      text: note.value
    };

    saveNotes();
    render();
  };

  // Save notes without rebuilding the textarea.
  note.oninput = () => {
    notes[a.id] = {
      status: state.value,
      text: note.value
    };

    saveNotes();
  };

  render();
}

$('#alerts').onclick = e => {
  const b = e.target.closest('[data-i]');
  if (b) show(alerts[b.dataset.i]);
};

$('#sample').onclick = () => load(SAMPLE);

$('#search').oninput = render;

$('#upload').onchange = async e => {
  const file = e.target.files[0];
  if (!file) return;

  try {
    load(JSON.parse(await file.text()));
  } catch {
    $('#status').textContent = 'That file is not valid JSON.';
  }

  e.target.value = '';
};

$('#export').onclick = () => {
  if (!alerts.length) {
    $('#status').textContent = 'Load logs before exporting.';
    return;
  }

  const md = '# Incident report\n\n' +
    alerts.map(a => `## ${a.title} (${a.level}, ${a.mitre})
- Host: ${a.evidence[0].host}
- First seen: ${a.evidence[0].ts}
- Events: ${a.evidence.length}
- Status: ${notes[a.id]?.status || 'New'}
- Notes: ${notes[a.id]?.text || 'None'}
- Containment: ${a.action}
`).join('\n');

  const link = document.createElement('a');
  const url = URL.createObjectURL(
    new Blob([md], { type: 'text/markdown' })
  );

  link.href = url;
  link.download = 'incident-report.md';
  link.click();

  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

// Restore events and investigation records after refresh.
function restore() {
  try {
    const savedNotes = localStorage.getItem('soc-notes');
    notes = savedNotes ? JSON.parse(savedNotes) : {};

    const saved = localStorage.getItem('soc-events');

    if (saved) {
      const list = JSON.parse(saved);

      if (
        Array.isArray(list) &&
        list.every(e => e && e.action && !isNaN(Date.parse(e.ts)))
      ) {
        events = list;
        alerts = detect(events);

        $('#status').textContent =
          `Restored ${events.length} saved events.`;
      }
    }
  } catch {
    $('#status').textContent = 'Could not restore saved data.';
  }

  render();

  if (current) show(current);
}

restore();
