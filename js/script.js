
const ALL_COURTS = ['T1-7v7', 'T2-7v7', 'T1-5v5', 'T2-5v5', 'T3-5v5'];
 
const COURT_META = {
  'T1-7v7': { label: 'T1', format: '7v7', size: 'large' },
  'T2-7v7': { label: 'T2', format: '7v7', size: 'large' },
  'T1-5v5': { label: 'T1', format: '5v5', size: 'small' },
  'T2-5v5': { label: 'T2', format: '5v5', size: 'small' },
  'T3-5v5': { label: 'T3', format: '5v5', size: 'small' },
};
 
const OVERLAP_MAP = {
  'T1-7v7': ['T1-5v5', 'T2-5v5'],
  'T2-7v7': ['T2-5v5', 'T3-5v5'],
  'T1-5v5': ['T1-7v7'],
  'T2-5v5': ['T1-7v7', 'T2-7v7'],
  'T3-5v5': ['T2-7v7'],
};
 
// Pure availability engine.

function getAvailability(bookedCourts) {
  const bookedSet  = new Set(bookedCourts);
  const blockedSet = new Set();
 
  for (const court of bookedCourts) {
    for (const overlapping of (OVERLAP_MAP[court] || [])) {
      if (!bookedSet.has(overlapping)) blockedSet.add(overlapping);
    }
  }
 
  const statusMap = {};
  for (const c of ALL_COURTS) {
    statusMap[c] = bookedSet.has(c) ? 'booked' : blockedSet.has(c) ? 'blocked' : 'available';
  }
 
  return {
    booked:    ALL_COURTS.filter(c => bookedSet.has(c)),
    blocked:   ALL_COURTS.filter(c => blockedSet.has(c)),
    available: ALL_COURTS.filter(c => !bookedSet.has(c) && !blockedSet.has(c)),
    statusMap,
  };
}
 
//  Returns the courts responsible for blocking a given court.

function getBlockCauses(courtId, bookedCourts) {
  return bookedCourts.filter(b => (OVERLAP_MAP[b] || []).includes(courtId));
}
 

// TEST SUITE
 
const TEST_CASES = [
  { id:'SPEC-01', cat:'spec', desc:'[T1-5v5] → T1-7v7 blocked; T2-7v7, T2-5v5, T3-5v5 available',
    booked:['T1-5v5'], expect:{ blocked:['T1-7v7'], available:['T2-7v7','T2-5v5','T3-5v5'] } },
  { id:'SPEC-02', cat:'spec', desc:'[T1-7v7] → T1-5v5 & T2-5v5 blocked; T2-7v7, T3-5v5 available',
    booked:['T1-7v7'], expect:{ blocked:['T1-5v5','T2-5v5'], available:['T2-7v7','T3-5v5'] } },
  { id:'SPEC-03', cat:'spec', desc:'[T1-5v5, T3-5v5] → both 7v7 blocked; T2-5v5 available',
    booked:['T1-5v5','T3-5v5'], expect:{ blocked:['T1-7v7','T2-7v7'], available:['T2-5v5'] } },
  { id:'SPEC-04', cat:'spec', desc:'[T1-7v7, T2-7v7] → all 5v5 blocked; none available',
    booked:['T1-7v7','T2-7v7'], expect:{ blocked:['T1-5v5','T2-5v5','T3-5v5'], available:[] } },
  { id:'EDGE-01', cat:'edge', desc:'Empty state → all 5 courts available',
    booked:[], expect:{ blocked:[], available:['T1-7v7','T2-7v7','T1-5v5','T2-5v5','T3-5v5'] } },
  { id:'EDGE-02', cat:'edge', desc:'[T2-5v5] middle court → BOTH 7v7 blocked',
    booked:['T2-5v5'], expect:{ blocked:['T1-7v7','T2-7v7'], available:['T1-5v5','T3-5v5'] } },
  { id:'EDGE-03', cat:'edge', desc:'[T1-5v5, T2-5v5, T3-5v5] all small → both 7v7 blocked',
    booked:['T1-5v5','T2-5v5','T3-5v5'], expect:{ blocked:['T1-7v7','T2-7v7'], available:[] } },
  { id:'EDGE-04', cat:'edge', desc:'[T1-7v7, T3-5v5] cross-type → nothing available',
    booked:['T1-7v7','T3-5v5'], expect:{ blocked:['T1-5v5','T2-5v5','T2-7v7'], available:[] } },
  { id:'EDGE-05', cat:'edge', desc:'[T2-7v7] → T2-5v5, T3-5v5 blocked; T1 side unaffected',
    booked:['T2-7v7'], expect:{ blocked:['T2-5v5','T3-5v5'], available:['T1-7v7','T1-5v5'] } },
  { id:'EDGE-06', cat:'edge', desc:'[T3-5v5] → only T2-7v7 blocked',
    booked:['T3-5v5'], expect:{ blocked:['T2-7v7'], available:['T1-7v7','T1-5v5','T2-5v5'] } },
  { id:'EDGE-07', cat:'edge', desc:'[T1-5v5, T2-7v7] → T1-7v7, T2-5v5, T3-5v5 all blocked',
    booked:['T1-5v5','T2-7v7'], expect:{ blocked:['T1-7v7','T2-5v5','T3-5v5'], available:[] } },
  { id:'PROP-01', cat:'prop', desc:'Total of all sets always equals 5 courts',
    booked:['T1-5v5','T2-7v7'], expect:{ totalCount:5 } },
  { id:'PROP-02', cat:'prop', desc:'No court appears in more than one result set',
    booked:['T1-7v7','T3-5v5'], expect:{ noOverlap:true } },
  { id:'PROP-03', cat:'prop', desc:'Duplicate inputs handled gracefully',
    booked:['T1-7v7','T1-7v7'], expect:{ blocked:['T1-5v5','T2-5v5'], available:['T2-7v7','T3-5v5'] } },
];
 
function setsEqual(a, b) {
  if (a.length !== b.length) return false;
  const s = new Set(a);
  return b.every(x => s.has(x));
}
 
function runTest(tc) {
  const r = getAvailability(tc.booked);
  let pass = true, detail = '';
 
  if (tc.expect.totalCount !== undefined) {
    const tot = r.booked.length + r.blocked.length + r.available.length;
    pass = tot === tc.expect.totalCount;
    detail = pass ? `total = ${tot} ✓` : `expected ${tc.expect.totalCount}, got ${tot}`;
  } else if (tc.expect.noOverlap) {
    const all = [...r.booked,...r.blocked,...r.available];
    pass = new Set(all).size === all.length && all.length === ALL_COURTS.length;
    detail = pass ? 'no overlaps ✓' : 'overlap detected in result sets';
  } else {
    const bk = setsEqual(r.booked,   tc.expect.booked   ?? tc.booked);
    const bl = setsEqual(r.blocked,  tc.expect.blocked  ?? []);
    const av = setsEqual(r.available,tc.expect.available ?? []);
    pass = bk && bl && av;
    if (!pass) {
      const d = [];
      if (!bl) d.push(`blocked: got [${r.blocked.join(', ')||'∅'}] expected [${(tc.expect.blocked||[]).join(', ')||'∅'}]`);
      if (!av) d.push(`avail: got [${r.available.join(', ')||'∅'}] expected [${(tc.expect.available||[]).join(', ')||'∅'}]`);
      detail = d.join(' · ');
    } else {
      detail = `blocked=[${r.blocked.join(', ')||'∅'}]  avail=[${r.available.join(', ')||'∅'}]`;
    }
  }
  return { ...tc, pass, detail, result: r };
}
 

// STATE & REACTIVE RENDER
 
let bookedCourts = new Set();
let activeTab    = 'status';
let activeFilter = 'all';
 
function toggleCourt(courtId) {
  const av = getAvailability([...bookedCourts]);
  if (av.statusMap[courtId] === 'blocked') return;
  bookedCourts.has(courtId) ? bookedCourts.delete(courtId) : bookedCourts.add(courtId);
  render();
}
 
function resetAll() {
  bookedCourts.clear();
  render();
}
 
function switchTab(tab) {
  activeTab = tab;
  document.getElementById('panel-status').style.display = tab === 'status' ? '' : 'none';
  document.getElementById('panel-tests').style.display  = tab === 'tests'  ? '' : 'none';
  document.getElementById('tab-status').classList.toggle('active', tab === 'status');
  document.getElementById('tab-tests').classList.toggle('active',  tab === 'tests');
  document.getElementById('tab-status').setAttribute('aria-selected', tab === 'status');
  document.getElementById('tab-tests').setAttribute('aria-selected',  tab === 'tests');
}
 
function setFilter(f) {
  activeFilter = f;
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.toggle('active', b.dataset.f === f));
  renderTests();
}
 
//  Court card HTML 
function courtCardHTML(courtId, statusMap, bookedCourts) {
  const status  = statusMap[courtId];
  const meta    = COURT_META[courtId];
  const blocked = status === 'blocked';
  const causes  = blocked ? getBlockCauses(courtId, [...bookedCourts]) : [];
  const title   = blocked
    ? `Blocked by ${causes.join(', ')}`
    : status === 'booked' ? 'Click to unbook' : 'Click to book';
 
  return `<div
    class="court-card ${status}"
    onclick="toggleCourt('${courtId}')"
    role="button"
    tabindex="${blocked ? -1 : 0}"
    aria-pressed="${status === 'booked'}"
    aria-disabled="${blocked}"
    aria-label="${courtId} — ${status}"
    title="${title}"
    onkeydown="if(event.key==='Enter'||event.key===' ')toggleCourt('${courtId}')"
  >
    ${status !== 'available' ? `<span class="court-status-tag">${status.toUpperCase()}</span>` : ''}
    <span class="court-id">${meta.label}</span>
    <span class="court-fmt">${meta.format}</span>
    <div class="court-dot"></div>
    ${blocked && causes.length ? `<span class="block-reason">← ${causes.join(', ')}</span>` : ''}
  </div>`;
}
 
//  Main render 
function render() {
  const av = getAvailability([...bookedCourts]);
 
  // Turf grid
  document.getElementById('large-courts-grid').innerHTML =
    ['T1-7v7','T2-7v7'].map(c => courtCardHTML(c, av.statusMap, bookedCourts)).join('');
  document.getElementById('small-courts-grid').innerHTML =
    ['T1-5v5','T2-5v5','T3-5v5'].map(c => courtCardHTML(c, av.statusMap, bookedCourts)).join('');
 
  // Topbar counts
  document.getElementById('top-avail').textContent   = av.available.length;
  document.getElementById('top-booked').textContent  = av.booked.length;
  document.getElementById('top-blocked').textContent = av.blocked.length;
 
  // Stat cards
  document.getElementById('stat-available').textContent = av.available.length;
  document.getElementById('stat-booked').textContent    = av.booked.length;
  document.getElementById('stat-blocked').textContent   = av.blocked.length;
 
  // Court list
  document.getElementById('court-list').innerHTML = ALL_COURTS.map(c => {
    const s = av.statusMap[c];
    const causes = s === 'blocked' ? getBlockCauses(c, [...bookedCourts]) : [];
    return `<div class="court-row ${s}">
      <div class="court-row-dot"></div>
      <span class="court-row-name">${c}</span>
      ${causes.length ? `<span class="court-row-reason">${causes.join(', ')}</span>` : ''}
      <span class="court-row-badge">${s}</span>
    </div>`;
  }).join('');
 
  renderTests();
}
 
function renderTests() {
  const results = TEST_CASES.map(runTest);
  const passed  = results.filter(r => r.pass).length;
  const failed  = results.length - passed;
 
  document.getElementById('ts-pass').textContent = `${passed} passed`;
  document.getElementById('ts-fail').textContent = failed > 0 ? `${failed} failed` : '';
  document.getElementById('ts-bar').style.width  = `${Math.round((passed / results.length) * 100)}%`;
 
  // Filter buttons (only build once)
  if (!document.querySelector('.filter-btn')) {
    const cats = ['all','spec','edge','prop'];
    const labels = { all:'All', spec:'Spec', edge:'Edge', prop:'Property' };
    document.getElementById('filter-row').innerHTML = cats.map(c =>
      `<button class="filter-btn${c==='all'?' active':''}" data-f="${c}" onclick="setFilter('${c}')">${labels[c]}</button>`
    ).join('');
  }
 
  const filtered = activeFilter === 'all' ? results : results.filter(r => r.cat === activeFilter);
  document.getElementById('test-list').innerHTML = filtered.map(r => `
    <div class="test-case ${r.pass ? 'pass' : 'fail'}">
      <div class="test-case-header">
        <span class="test-badge">${r.pass ? 'PASS' : 'FAIL'}</span>
        <span class="test-id">${r.id}</span>
        <span class="test-desc">${r.desc}</span>
      </div>
      <div class="test-detail">${r.detail}</div>
    </div>
  `).join('');
}
 
//  Overlap map display 
function renderOverlapMap() {
  document.getElementById('overlap-map-display').innerHTML = Object.entries(OVERLAP_MAP).map(([court, targets]) => `
    <div class="overlap-row">
      <span class="overlap-court">${court}</span>
      <span class="overlap-arrow-sym">→</span>
      <div class="overlap-targets">
        ${targets.map(t => `<span class="overlap-chip">${t}</span>`).join('')}
      </div>
    </div>
  `).join('');
}
 
//  Boot 
renderOverlapMap();
render();