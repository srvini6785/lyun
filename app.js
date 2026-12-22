const state = {
  view: 'control', autoParry: true, autoFarm: false, espBall: true, tracers: false,
  distance: 9, accent: '#43e7f4', panicKey: 'INSERT', lastEvent: 'Simulation ready', ping: 42,
  locked: true,
};

const viewMeta = {
  control: { kicker: '01 / CONTROL MODULE', title: 'Command <em>center</em>', description: 'A focused surface for testing timing, visual signals and interaction states in a local sandbox.', session: 'SESSION 07-A', render: renderControl },
  visual: { kicker: '02 / VISUAL MODULE', title: 'Visual <em>telemetry</em>', description: 'Tune the simulated visual layer and see how each signal would read inside the control surface.', session: 'VISUAL LINK 02', render: renderVisual },
  settings: { kicker: '03 / SYSTEM MODULE', title: 'System <em>preferences</em>', description: 'Personalize the shell and interaction keys. All preferences stay in this browser session.', session: 'LOCAL CONFIG', render: renderSettings },
  status: { kicker: '04 / STATUS MODULE', title: 'System <em>status</em>', description: 'A transparent snapshot of this demo environment, with no external process connected.', session: 'DIAGNOSTICS', render: renderStatus },
};
let content = null;
let toastRegion = null;
const desktop = window.lyunDesktop;
const activationRoot = document.querySelector('#activation-root');
const appRoot = document.querySelector('#app-root');
const appTemplate = document.querySelector('#app-template');

function mountAppShell() {
  if (content) return;
  appRoot.replaceChildren(appTemplate.content.cloneNode(true));
  content = appRoot.querySelector('#app-content');
  toastRegion = appRoot.querySelector('.toast-region');
  appRoot.classList.add('app-mounted');
  document.querySelectorAll('.nav-item').forEach((item) => item.addEventListener('click', () => setView(item.dataset.view)));
  appRoot.querySelector('[data-action="minimize"]').addEventListener('click', () => notify('Minimize is visual-only in this browser preview.'));
  appRoot.querySelector('[data-action="close"]').addEventListener('click', () => notify('Close is visual-only in this browser preview.', 'warning'));
}

const licenseMessages = {
  missing: ['Activation required', 'Paste a license issued for this machine to unlock LYUN.'],
  invalid_format: ['Invalid license', 'The license format is not recognized.'],
  invalid_signature: ['Invalid license', 'The signature could not be verified.'],
  wrong_machine: ['Wrong machine', 'This license belongs to another machine.'],
  wrong_product: ['Invalid product', 'This license was not issued for LYUN.'],
  wrong_version: ['Version mismatch', 'This license is not valid for this product version.'],
  expired: ['License expired', 'This license is no longer within its validity period.'],
  clock_rollback: ['Clock check failed', 'The system clock appears to be earlier than a previous verification.'],
  clock_future: ['Invalid issue date', 'The license issue date is in the future.'],
  invalid_payload: ['Invalid license', 'The signed license data is incomplete.'],
  secure_storage_unavailable: ['Secure storage unavailable', 'Windows protection could not store the license safely.'],
};

function renderActivation(result) {
  state.locked = true;
  document.body.classList.add('license-locked');
  appRoot.replaceChildren();
  activationRoot.hidden = false;
  const [title, message] = licenseMessages[result.status] || licenseMessages.invalid_format;
  const machineId = result.machineId || 'Unavailable';
  activationRoot.innerHTML = `<section class="activation-screen" aria-labelledby="activation-title"><div class="activation-card"><div class="activation-brand"><div class="brand-mark"><img src="./logo.png" alt="" /></div><div><p class="eyebrow">LYUN <span class="dot"></span> OFFLINE AUTHORITY</p><h1>LYUN <span>ACTIVATION</span></h1></div></div><div class="activation-orb" aria-hidden="true"><span></span></div><p class="section-kicker"><span class="kicker-line"></span>LICENSE GATE</p><h2 id="activation-title">${title}</h2><p class="activation-copy">${message} The app verifies the signature, product, version, machine and validity locally. No license data is uploaded.</p><label class="field-label" for="machine-id">1. ID desta máquina <small>(envie ao desenvolvedor)</small></label><div class="machine-row"><input id="machine-id" class="machine-id" value="${machineId}" readonly aria-label="ID desta máquina" /><button class="outline-button" data-action="copy-machine">COPY</button></div><label class="field-label" for="license-input">2. Cole aqui a licença recebida</label><textarea id="license-input" class="license-input" rows="4" maxlength="16384" aria-describedby="activation-error" placeholder="Cole aqui a licença LYUN-LICENSE-V1"></textarea><p id="activation-error" class="activation-error" data-activation-error role="alert" aria-live="polite"></p><button class="primary-button" data-action="activate-license"><span class="button-label">ATIVAR LICENÇA</span><span class="button-spinner" aria-hidden="true"></span></button><p class="activation-footnote"><span class="status-dot"></span> VERIFICAÇÃO OFFLINE · ED25519</p></div></section>`;
  bindActivationEvents();
}

function bindActivationEvents() {
  const input = document.querySelector('#license-input');
  const error = document.querySelector('[data-activation-error]');
  document.querySelector('[data-action="copy-machine"]')?.addEventListener('click', async () => {
    const value = document.querySelector('#machine-id').value;
    try { await navigator.clipboard.writeText(value); error.textContent = 'ID da máquina copiado.'; error.classList.remove('is-error'); } catch { error.textContent = 'Não foi possível copiar o ID.'; error.classList.add('is-error'); }
  });
  input?.addEventListener('input', () => { if (error) { error.textContent = ''; error.classList.remove('is-error'); } });
  document.querySelector('[data-action="activate-license"]')?.addEventListener('click', async (event) => {
    const button = event.currentTarget;
    const text = input.value.trim();
    if (/^[a-f0-9]{64}$/i.test(text)) { error.textContent = 'Isso é o ID da máquina, não a licença.'; error.classList.add('is-error'); return; }
    if (!text || text.length > 16384) { error.textContent = 'Cole uma licença válida antes de ativar.'; error.classList.add('is-error'); return; }
    button.classList.add('loading'); button.disabled = true; error.textContent = ''; error.classList.remove('is-error');
    const result = desktop ? await desktop.activateLicense(text) : { ok: true, status: 'active' };
    button.classList.remove('loading'); button.disabled = false;
    if (!result.ok) { const [failedTitle, failedMessage] = licenseMessages[result.status] || licenseMessages.invalid_format; error.textContent = `${failedTitle}: ${failedMessage}`; error.classList.add('is-error'); return; }
    unlockApp(result);
  });
}
function unlockApp() {
  mountAppShell();
  state.locked = false;
  document.body.classList.remove('license-locked');
  activationRoot.replaceChildren();
  activationRoot.hidden = true;
  notify('License activated');
  setView('control');
}

function renderShell(meta) {
  if (state.locked) return;
  content.innerHTML = `<section class="view" aria-labelledby="view-title"><div class="view-heading"><div><p class="section-kicker"><span class="kicker-line"></span>${meta.kicker}</p><h2 id="view-title">${meta.title}</h2><p>${meta.description}</p></div><div class="session-label"><strong>${meta.session}</strong>LOCAL / SAFE MODE</div></div>${meta.render()}</section>`;
  bindViewEvents();
}
function toggleMarkup(id, checked, label) { return `<label class="toggle" aria-label="${label}"><input type="checkbox" data-toggle="${id}" ${checked ? 'checked' : ''}><span class="toggle-track"></span></label>`; }
function renderControl() { const rangePercent = ((state.distance - 2) / 28) * 100; return `<div class="control-grid"><article class="module-card card-main"><p class="card-label">PRIMARY ROUTINE / 001</p><div class="card-title-row"><div><h3>Auto-Parry</h3><p>Predictive timing in a local interaction simulation.</p></div><span class="demo-badge"><span class="status-dot"></span> SIMULATED</span></div><div class="hero-control"><div class="control-orbit"><span class="orbit-cross"></span><span class="orbit-core"></span></div><div class="hero-switch"><div class="toggle-copy"><strong>${state.autoParry ? 'Simulation active' : 'Simulation paused'}</strong><span>Visual feedback only · no external input</span></div>${toggleMarkup('autoParry', state.autoParry, 'Alternar Auto-Parry simulado')}</div></div><div class="range-block"><div class="range-meta"><span>Activation distance</span><span class="range-value">${state.distance.toFixed(1)} <small>STUDS</small></span></div><div class="range-wrap"><input type="range" min="2" max="30" step="0.5" value="${state.distance}" data-range="distance" aria-label="Distância de ativação simulada"><span class="range-rail"></span><span class="range-fill" style="width:${rangePercent}%"></span><span class="range-thumb" style="left:calc(${rangePercent}% - 6px)"></span></div><div class="range-scale"><span>2.0</span><span>15.0</span><span>30.0</span></div></div></article><div class="side-stack">${miniModule('Auto-Farm', 'Round flow demonstration', 'autoFarm', state.autoFarm, 'Visual loop only · no game actions')}<article class="module-card metric-card"><p class="card-label">RUNTIME SIGNAL</p><div class="card-title-row"><div><h3>Signal latency</h3><p>Simulated local response</p></div></div><div class="metric-row"><div class="metric-number"><span data-ping>${state.ping}</span><small>MS</small></div><div class="signal-bars"><i></i><i></i><i></i><i></i></div></div></article></div></div><div class="lower-grid"><article class="module-card preview-card"><div class="preview-title"><h3>TRAJECTORY PREVIEW</h3><span>LOCAL FIELD / XY</span></div><div class="simulation-field"><span class="arc"></span><span class="field-node node-me"></span><span class="field-node node-ball"></span><span class="field-label">ORIGIN / USER</span><span class="field-distance">R ${state.distance.toFixed(1)}</span></div></article><article class="module-card activity-card"><h3>ACTIVITY FEED</h3><div class="activity-list"><div class="activity"><time>NOW</time><b></b><span>Local simulation initialized</span></div><div class="activity"><time>00:12</time><b></b><span>Visual field recalibrated</span></div><div class="activity warning"><time>00:08</time><b></b><span>No external process detected</span></div></div></article></div>`; }
function miniModule(title, subtitle, id, checked, copy) { return `<article class="module-card mini-card"><div class="card-title-row"><div><h3>${title}</h3><p>${subtitle}</p></div>${toggleMarkup(id, checked, `Alternar ${title} demonstrativo`)}</div><div class="toggle-copy"><strong>${checked ? 'Demo loop active' : 'Demo loop idle'}</strong><span>${copy}</span></div></article>`; }
function renderVisual() { return `<div class="control-grid"><article class="module-card card-main"><p class="card-label">VISUAL LAYER / 002</p><div class="card-title-row"><div><h3>Signal overlay</h3><p>Configure the visual cues used by the local preview.</p></div><span class="demo-badge"><span class="status-dot"></span> PREVIEW</span></div><div class="setting-line" style="margin-top:25px"><div><strong>ESP Ball</strong><span>Highlight the simulated target in the preview.</span></div>${toggleMarkup('espBall', state.espBall, 'Alternar ESP Ball demonstrativo')}</div><div class="setting-line"><div><strong>Tracers</strong><span>Draw a local path from origin to target.</span></div>${toggleMarkup('tracers', state.tracers, 'Alternar Tracers demonstrativo')}</div><div class="lower-grid" style="margin-top:16px;grid-template-columns:1fr"><div class="simulation-field"><span class="arc" style="width:72%"></span><span class="field-node node-me"></span><span class="field-node node-ball"></span><span class="field-label">VISUAL PREVIEW / SAFE</span><span class="field-distance">ESP ${state.espBall ? 'ON' : 'OFF'} · TR ${state.tracers ? 'ON' : 'OFF'}</span></div></div></article><div class="side-stack"><article class="module-card panel"><h3>Render profile</h3><p>Lightweight visual states keep the demo responsive.</p><div class="info-list"><div><span>Target marker</span><strong>${state.espBall ? 'ACTIVE' : 'IDLE'}</strong></div><div><span>Trajectory line</span><strong>${state.tracers ? 'ACTIVE' : 'IDLE'}</strong></div><div><span>Refresh rate</span><strong>60 FPS</strong></div></div></article><article class="module-card panel"><h3>Safety boundary</h3><p>This module renders only inside the browser viewport.</p><span class="demo-badge"><span class="status-dot"></span> NO OVERLAY HOOK</span></article></div></div>`; }
function renderSettings() { return `<div class="settings-grid"><article class="module-card panel"><h3>Interaction preferences</h3><p>Personalize the shell without touching system-level inputs.</p><div class="setting-line"><div><strong>Emergency key</strong><span>Used only by this demo panel.</span></div><button class="outline-button" data-action="rebind">${state.panicKey}</button></div><div class="setting-line"><div><strong>Interface accent</strong><span>Signature ciano elétrico.</span></div><div class="color-row"><input type="color" value="${state.accent}" data-color aria-label="Escolher cor de destaque"><span class="color-code" data-color-code>${state.accent}</span></div></div><div class="setting-line"><div><strong>Reset session</strong><span>Return all demo toggles to defaults.</span></div><button class="outline-button warn" data-action="reset">RESET</button></div></article><article class="module-card panel"><h3>Visual language</h3><p>Glass, light and motion tuned for a compact command surface.</p><div class="info-list"><div><span>Surface</span><strong>GLASS / DARK</strong></div><div><span>Motion</span><strong>REDUCED READY</strong></div><div><span>Contrast</span><strong>HIGH</strong></div><div><span>Build</span><strong>2.0.1 LICENSED</strong></div></div></article></div>`; }
function renderStatus() { return `<div class="status-grid"><div class="stat-tile module-card"><span class="stat-caption">SIMULATED PING</span><div class="stat-value"><span data-ping>${state.ping}</span><small>MS</small></div><div class="progress-line"><i style="width:${Math.max(28, 100 - state.ping)}%"></i></div></div><div class="stat-tile module-card"><span class="stat-caption">SESSION UPTIME</span><div class="stat-value">00:04<small>:28</small></div><div class="progress-line"><i style="width:42%"></i></div></div><article class="module-card panel"><h3>Runtime diagnostics</h3><p>Everything below is generated locally for the preview.</p><div class="info-list"><div><span>Connection</span><strong>LOCAL ONLY</strong></div><div><span>External handles</span><strong>0 OPEN</strong></div><div><span>Input bridge</span><strong>DISABLED</strong></div><div><span>Last event</span><strong>${state.lastEvent.toUpperCase()}</strong></div></div></article><article class="module-card panel"><h3>System note</h3><p>LYUN is currently a visual prototype. It does not connect to Roblox or any other external process.</p><span class="demo-badge"><span class="status-dot"></span> BOUNDARY VERIFIED</span></article></div>`; }
function setAccent(hex) { state.accent = hex; const rgb = hexToRgb(hex); document.documentElement.style.setProperty('--accent', hex); document.documentElement.style.setProperty('--accent-rgb', rgb.join(', ')); const code = document.querySelector('[data-color-code]'); if (code) code.textContent = hex; }
function hexToRgb(hex) { const value = hex.replace('#', ''); return [parseInt(value.slice(0, 2), 16), parseInt(value.slice(2, 4), 16), parseInt(value.slice(4, 6), 16)]; }
function setView(view) { if (state.locked) return; state.view = view; document.querySelectorAll('.nav-item').forEach((item) => { const active = item.dataset.view === view; item.classList.toggle('active', active); item.setAttribute('aria-pressed', String(active)); }); renderShell(viewMeta[view]); }
function notify(message, tone = 'normal') { const toast = document.createElement('div'); toast.className = 'toast'; if (tone === 'warning') toast.style.borderColor = 'rgba(255,184,108,.32)'; toast.innerHTML = `<span class="status-dot" style="${tone === 'warning' ? 'background:var(--warning);box-shadow:0 0 9px var(--warning)' : ''}"></span><span>${message}</span>`; toastRegion.append(toast); window.setTimeout(() => { toast.classList.add('fade-out'); window.setTimeout(() => toast.remove(), 260); }, 2600); }
function updateToggle(id, checked) { state[id] = checked; const names = { autoParry: 'Auto-Parry simulation', autoFarm: 'Auto-Farm demo', espBall: 'ESP Ball preview', tracers: 'Tracers preview' }; state.lastEvent = `${names[id]} ${checked ? 'enabled' : 'disabled'}`; notify(`${names[id]} ${checked ? 'enabled' : 'disabled'}`); renderShell(viewMeta[state.view]); }
function bindViewEvents() { document.querySelectorAll('[data-toggle]').forEach((input) => input.addEventListener('change', (event) => updateToggle(event.target.dataset.toggle, event.target.checked))); const range = document.querySelector('[data-range]'); if (range) range.addEventListener('input', (event) => { state.distance = Number(event.target.value); renderShell(viewMeta[state.view]); }); const color = document.querySelector('[data-color]'); if (color) color.addEventListener('input', (event) => { setAccent(event.target.value); notify(`Accent color set to ${event.target.value.toUpperCase()}`); }); document.querySelectorAll('[data-action="rebind"]').forEach((button) => button.addEventListener('click', () => { state.panicKey = state.panicKey === 'INSERT' ? 'HOME' : 'INSERT'; state.lastEvent = `Emergency key set to ${state.panicKey}`; notify(`Emergency key set to ${state.panicKey}`); renderShell(viewMeta[state.view]); })); document.querySelectorAll('[data-action="reset"]').forEach((button) => button.addEventListener('click', () => { Object.assign(state, { autoParry: true, autoFarm: false, espBall: true, tracers: false, distance: 9, panicKey: 'INSERT' }); state.lastEvent = 'Session reset to defaults'; notify('Session reset to defaults'); renderShell(viewMeta[state.view]); })); }

async function boot() {
  setAccent(state.accent);
  if (!desktop) { unlockApp(); return; }
  const result = await desktop.getLicenseState();
  if (result.ok) unlockApp(); else renderActivation(result);
}
boot();
