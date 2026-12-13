(() => {
  'use strict';

  const demoPill = document.getElementById('tf-demo-pill');
  if (demoPill && window.self !== window.top) {
    demoPill.hidden = true;
  }

  // Mobile Menu Drawer
  const menuToggle = document.getElementById('hw-menu-toggle');
  const mobileDrawer = document.getElementById('hw-mobile-drawer');
  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener('click', () => {
      const open = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', String(!open));
      mobileDrawer.hidden = open;
    });
    mobileDrawer.addEventListener('click', (e) => {
      if (e.target.closest('a')) {
        menuToggle.setAttribute('aria-expanded', 'false');
        mobileDrawer.hidden = true;
      }
    });
  }

  // Interactive Hardware Hotspots
  const HOTSPOTS = {
    vco: {
      title: '01 / Stepped Aluminum Detent Encoders',
      desc: 'Smooth weighted pots sweep VCO pitch, sub-octave blend, and resonant ladder cutoff without menu diving.'
    },
    speaker: {
      title: '02 / CNC-Perforated Reference Monitor',
      desc: 'Downward-chambered 2.5W driver tuned for punchy low-mid basslines when away from studio monitors.'
    },
    patch: {
      title: '03 / Direct 3.5mm CV, Gate & Sync Bay',
      desc: 'Connect straight into modular racks, drum machines, or DAW USB-C MIDI with sample-accurate clock.'
    },
    chassis: {
      title: '04 / Bead-Blasted 6061-T6 Monoblock',
      desc: 'Machined in Stockholm from solid aircraft aluminum billet with recessed silicone feet.'
    }
  };

  function selectHotspot(key) {
    const data = HOTSPOTS[key] || HOTSPOTS.vco;
    document.getElementById('hs-title').textContent = data.title;
    document.getElementById('hs-desc').textContent = data.desc;
    document.querySelectorAll('[data-hotspot]').forEach((el) => {
      el.setAttribute('aria-pressed', String(el.dataset.hotspot === key));
    });
  }

  document.addEventListener('click', (e) => {
    const hs = e.target.closest('[data-hotspot]');
    if (hs) selectHotspot(hs.dataset.hotspot);
  });

  // Real Web Audio Synthesizer + 8-Step Sequencer + Analyser Oscilloscope
  const NOTES = [
    { name: 'C2', freq: 65.41 }, { name: 'D2', freq: 73.42 }, { name: 'E2', freq: 82.41 },
    { name: 'G2', freq: 98.00 }, { name: 'A2', freq: 110.00 },
    { name: 'C3', freq: 130.81 }, { name: 'C#3', freq: 138.59 }, { name: 'D3', freq: 146.83 },
    { name: 'D#3', freq: 155.56 }, { name: 'E3', freq: 164.81 }, { name: 'F3', freq: 174.61 },
    { name: 'F#3', freq: 185.00 }, { name: 'G3', freq: 196.00 }, { name: 'G#3', freq: 207.65 },
    { name: 'A3', freq: 220.00 }, { name: 'A#3', freq: 233.08 }, { name: 'B3', freq: 246.94 },
    { name: 'C4', freq: 261.63 }
  ];
  const KEYBOARD_KEYS = [
    { note: 'C3', black: false, key: 'a' }, { note: 'C#3', black: true, key: 'w' },
    { note: 'D3', black: false, key: 's' }, { note: 'D#3', black: true, key: 'e' },
    { note: 'E3', black: false, key: 'd' }, { note: 'F3', black: false, key: 'f' },
    { note: 'F#3', black: true, key: 't' }, { note: 'G3', black: false, key: 'g' },
    { note: 'G#3', black: true, key: 'y' }, { note: 'A3', black: false, key: 'h' },
    { note: 'A#3', black: true, key: 'u' }, { note: 'B3', black: false, key: 'j' },
    { note: 'C4', black: false, key: 'k' }
  ];

  const PATCHES = {
    berlin: { bpm: 116, wave: 'sawtooth', cutoff: 1450, res: 4.5, delay: 0.25, notes: ['C2', 'C2', 'G2', 'C3', 'A#3', 'G2', 'C2', 'D#3'], active: [1, 1, 1, 0, 1, 1, 0, 1] },
    brass: { bpm: 94, wave: 'sawtooth', cutoff: 1100, res: 2.0, delay: 0.35, notes: ['C3', 'E3', 'G3', 'B3', 'A3', 'E3', 'G3', 'D3'], active: [1, 0, 1, 1, 1, 0, 1, 1] },
    arp: { bpm: 132, wave: 'triangle', cutoff: 2900, res: 3.0, delay: 0.45, notes: ['C3', 'G3', 'C4', 'G3', 'D#3', 'A#3', 'G3', 'D3'], active: [1, 1, 1, 1, 1, 1, 1, 1] },
    acid: { bpm: 128, wave: 'square', cutoff: 820, res: 10.5, delay: 0.20, notes: ['C2', 'C3', 'C2', 'D#3', 'G2', 'C2', 'A#3', 'G2'], active: [1, 1, 0, 1, 1, 1, 1, 0] }
  };

  const synthState = {
    playing: false,
    stepIdx: 0,
    timer: null,
    bpm: 116,
    wave: 'sawtooth',
    cutoff: 1450,
    res: 4.5,
    delayMix: 0.25,
    steps: PATCHES.berlin.notes.map((note, i) => ({ note, on: Boolean(PATCHES.berlin.active[i]) }))
  };

  let audioCtx = null;
  let analyser = null;
  let scopeRaf = null;

  function ensureAudio() {
    try {
      if (!audioCtx) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return null;
        audioCtx = new Ctx();
        analyser = audioCtx.createAnalyser();
        analyser.fftSize = 256;
        analyser.connect(audioCtx.destination);
      }
      if (audioCtx.state === 'suspended') {
        audioCtx.resume().catch(() => {});
      }
      return audioCtx;
    } catch {
      return null;
    }
  }

  function noteToFreq(noteName) {
    return (NOTES.find((n) => n.name === noteName) || NOTES[5]).freq;
  }

  function triggerVoice(noteName, dur = 0.22) {
    const statusEl = document.getElementById('audio-status-text');
    if (statusEl) statusEl.textContent = `${synthState.playing ? 'SEQ RUNNING' : 'VOICE'} · ${noteName}`;

    const ctx = ensureAudio();
    if (!ctx || !analyser) return;

    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const subOsc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const env = ctx.createGain();
      const delay = ctx.createDelay(1.0);
      const delayGain = ctx.createGain();

      osc.type = synthState.wave;
      osc.frequency.setValueAtTime(noteToFreq(noteName), now);
      subOsc.type = 'triangle';
      subOsc.frequency.setValueAtTime(noteToFreq(noteName) * 0.5, now);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(synthState.cutoff, now);
      filter.Q.setValueAtTime(synthState.res, now);

      env.gain.setValueAtTime(0.001, now);
      env.gain.linearRampToValueAtTime(0.24, now + 0.015);
      env.gain.exponentialRampToValueAtTime(0.001, now + dur);

      delay.delayTime.setValueAtTime(0.22, now);
      delayGain.gain.setValueAtTime(synthState.delayMix, now);

      osc.connect(filter);
      subOsc.connect(filter);
      filter.connect(env);
      env.connect(analyser);
      env.connect(delay);
      delay.connect(delayGain);
      delayGain.connect(analyser);

      osc.start(now);
      subOsc.start(now);
      osc.stop(now + dur + 0.03);
      subOsc.stop(now + dur + 0.03);

      drawScope();
    } catch {
      // Headless environment without audio sink: fail silently with zero console errors
    }
  }

  const scopeCanvas = document.getElementById('oscilloscope');
  function drawIdleScope() {
    if (!scopeCanvas) return;
    const ctx2 = scopeCanvas.getContext('2d');
    if (!ctx2) return;
    ctx2.clearRect(0, 0, scopeCanvas.width, scopeCanvas.height);
    ctx2.strokeStyle = 'rgba(39, 217, 128, 0.45)';
    ctx2.lineWidth = 2;
    ctx2.beginPath();
    ctx2.moveTo(0, scopeCanvas.height / 2);
    ctx2.lineTo(scopeCanvas.width, scopeCanvas.height / 2);
    ctx2.stroke();
  }

  function drawScope() {
    if (!scopeCanvas || !analyser) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      drawIdleScope();
      return;
    }
    if (scopeRaf) cancelAnimationFrame(scopeRaf);

    const ctx2 = scopeCanvas.getContext('2d');
    const data = new Uint8Array(analyser.frequencyBinCount);
    let ticks = 0;

    function frame() {
      analyser.getByteTimeDomainData(data);
      ctx2.clearRect(0, 0, scopeCanvas.width, scopeCanvas.height);
      ctx2.strokeStyle = '#27D980';
      ctx2.lineWidth = 2;
      ctx2.beginPath();
      const slice = scopeCanvas.width / data.length;
      for (let i = 0; i < data.length; i += 1) {
        const y = (data[i] / 128) * (scopeCanvas.height / 2);
        if (i === 0) ctx2.moveTo(0, y);
        else ctx2.lineTo(i * slice, y);
      }
      ctx2.stroke();
      ticks += 1;
      if (synthState.playing || ticks < 35) {
        scopeRaf = requestAnimationFrame(frame);
      } else {
        drawIdleScope();
      }
    }
    frame();
  }

  // Render 8-step Sequencer Grid & Keyboard
  function renderSteps() {
    const grid = document.getElementById('steps-grid');
    if (!grid) return;
    grid.innerHTML = synthState.steps.map((st, idx) => `
      <div class="step-cell${st.on ? ' is-active' : ''}${synthState.playing && synthState.stepIdx === idx ? ' is-playing' : ''}" data-step-idx="${idx}">
        <div class="step-head">
          <span class="step-num">0${idx + 1}</span>
          <span class="step-led" aria-hidden="true"></span>
        </div>
        <button type="button" class="step-toggle" data-toggle-step="${idx}" aria-pressed="${st.on}">${st.on ? 'ON' : 'OFF'}</button>
        <label class="visually-hidden" for="step-note-${idx}">Note for step ${idx + 1}</label>
        <select id="step-note-${idx}" class="step-note-select" data-step-note="${idx}">
          ${NOTES.map((n) => `<option value="${n.name}"${n.name === st.note ? ' selected' : ''}>${n.name}</option>`).join('')}
        </select>
      </div>
    `).join('');
  }

  function renderKeyboard() {
    const kb = document.getElementById('synth-keyboard');
    if (!kb) return;
    kb.innerHTML = KEYBOARD_KEYS.map((k) => `
      <button type="button" class="piano-key ${k.black ? 'is-black' : 'is-white'}" data-play-note="${k.note}">
        <span>${k.note}</span>
      </button>
    `).join('');
  }

  function syncSynthControlsUI() {
    document.getElementById('bpm-slider').value = String(synthState.bpm);
    document.getElementById('bpm-readout').textContent = `${synthState.bpm} BPM`;
    document.getElementById('cutoff-slider').value = String(synthState.cutoff);
    document.getElementById('cutoff-val').textContent = `${synthState.cutoff.toLocaleString()} Hz`;
    document.getElementById('res-slider').value = String(synthState.res);
    document.getElementById('delay-slider').value = String(synthState.delayMix);
    document.getElementById('res-val').textContent = `Q ${synthState.res} · ${Math.round(synthState.delayMix * 100)}%`;
    document.querySelectorAll('[data-wave]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.wave === synthState.wave)));
  }

  function startSequence() {
    stopSequence();
    synthState.playing = true;
    synthState.stepIdx = 0;
    const playBtn = document.getElementById('seq-play-btn');
    playBtn.textContent = 'Stop';
    playBtn.setAttribute('aria-pressed', 'true');

    const stepMs = Math.round((60 / synthState.bpm / 2) * 1000);
    const tick = () => {
      const step = synthState.steps[synthState.stepIdx];
      document.querySelectorAll('#steps-grid .step-cell').forEach((cell, i) =>
        cell.classList.toggle('is-playing', i === synthState.stepIdx));
      if (step && step.on) triggerVoice(step.note, Math.min(0.28, (stepMs / 1000) * 0.85));
      synthState.stepIdx = (synthState.stepIdx + 1) % 8;
    };
    tick();
    synthState.timer = setInterval(tick, stepMs);
  }

  function stopSequence() {
    if (synthState.timer) {
      clearInterval(synthState.timer);
      synthState.timer = null;
    }
    synthState.playing = false;
    const playBtn = document.getElementById('seq-play-btn');
    if (playBtn) {
      playBtn.textContent = 'Play Sequence';
      playBtn.setAttribute('aria-pressed', 'false');
    }
    const statusEl = document.getElementById('audio-status-text');
    if (statusEl) statusEl.textContent = 'IDLE · PRESS PLAY OR A KEY';
    renderSteps();
    drawIdleScope();
  }

  document.getElementById('seq-play-btn').addEventListener('click', () => {
    if (synthState.playing) stopSequence();
    else startSequence();
  });

  document.querySelectorAll('[data-patch]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const p = PATCHES[btn.dataset.patch];
      if (!p) return;
      synthState.bpm = p.bpm;
      synthState.wave = p.wave;
      synthState.cutoff = p.cutoff;
      synthState.res = p.res;
      synthState.delayMix = p.delay;
      synthState.steps = p.notes.map((note, i) => ({ note, on: Boolean(p.active[i]) }));
      document.querySelectorAll('[data-patch]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      syncSynthControlsUI();
      renderSteps();
      if (synthState.playing) startSequence();
    });
  });

  document.querySelectorAll('[data-wave]').forEach((btn) => {
    btn.addEventListener('click', () => {
      synthState.wave = btn.dataset.wave;
      syncSynthControlsUI();
    });
  });

  document.getElementById('bpm-slider').addEventListener('input', (e) => {
    synthState.bpm = Number(e.target.value);
    syncSynthControlsUI();
    if (synthState.playing) startSequence();
  });
  document.getElementById('cutoff-slider').addEventListener('input', (e) => {
    synthState.cutoff = Number(e.target.value);
    syncSynthControlsUI();
  });
  document.getElementById('res-slider').addEventListener('input', (e) => {
    synthState.res = Number(e.target.value);
    syncSynthControlsUI();
  });
  document.getElementById('delay-slider').addEventListener('input', (e) => {
    synthState.delayMix = Number(e.target.value);
    syncSynthControlsUI();
  });

  document.getElementById('steps-grid').addEventListener('click', (e) => {
    const t = e.target.closest('[data-toggle-step]');
    if (!t) return;
    const idx = Number(t.dataset.toggleStep);
    synthState.steps[idx].on = !synthState.steps[idx].on;
    renderSteps();
  });

  document.getElementById('steps-grid').addEventListener('change', (e) => {
    const sel = e.target.closest('[data-step-note]');
    if (!sel) return;
    synthState.steps[Number(sel.dataset.stepNote)].note = sel.value;
  });

  function hitKeyboardKey(note) {
    const btn = document.querySelector(`[data-play-note="${note}"]`);
    if (btn) {
      btn.classList.add('is-hit');
      setTimeout(() => btn.classList.remove('is-hit'), 150);
    }
    triggerVoice(note, 0.3);
  }

  document.getElementById('synth-keyboard').addEventListener('click', (e) => {
    const k = e.target.closest('[data-play-note]');
    if (k) hitKeyboardKey(k.dataset.playNote);
  });

  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || document.querySelector('dialog[open]')) return;
    if (['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return;
    const mapped = KEYBOARD_KEYS.find((k) => k.key === e.key.toLowerCase());
    if (mapped) hitKeyboardKey(mapped.note);
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && synthState.playing) stopSequence();
  });
  const patchKey = 'mono02.user.v1';
  const notice = document.getElementById('memory-note');
  document.getElementById('save-sound').onclick = () => {
    const { bpm, wave, cutoff, res, delayMix, steps } = synthState;
    try {
      localStorage.setItem(patchKey, JSON.stringify({bpm, wave, cutoff, res, delayMix, steps}));
      notice.textContent = 'Patch saved on this device.';
    } catch { notice.textContent = 'Browser storage unavailable.'; }
  };
  document.getElementById('load-sound').onclick = () => {
    try {
      const p = JSON.parse(localStorage.getItem(patchKey));
      if (!p) { notice.textContent = 'Save a patch first.'; return; }
      const {bpm, wave, cutoff, res, delayMix, steps} = p;
      if (![bpm,cutoff,res,delayMix].every(Number.isFinite) || bpm<75 || bpm>160 ||
          cutoff<180 || cutoff>4800 || res<0.5 || res>14 || delayMix<0 || delayMix>0.65 ||
          !Array.from(document.querySelectorAll('[data-wave]')).some(b => b.dataset.wave === wave) ||
          !Array.isArray(steps) || steps.length!==8 || !steps.every(v =>
           typeof v.on==='boolean' && NOTES.some(n => n.name===v.note))) throw Error();
      stopSequence();
      Object.assign(synthState, {bpm, wave, cutoff, res, delayMix, steps});
      document.querySelectorAll('[data-patch]').forEach(b=>b.setAttribute('aria-pressed','false'));
      syncSynthControlsUI();
      renderSteps();
      notice.textContent = 'Patch restored. Press Play to listen.';
    } catch { notice.textContent = 'Unable to load patch. Save a new one.'; }
  };

  // Configurator & Native Reservation Modal
  function updateConfigurator() {
    const finishRadio = document.querySelector('input[name="hw-finish"]:checked');
    const basePrice = Number(finishRadio?.dataset.price || 349);
    const finishKey = finishRadio?.value || 'silver';
    const finishName = finishKey === 'obsidian' ? 'Matte Obsidian Edition' : 'Anodized Raw Silver';

    const addons = Array.from(document.querySelectorAll('.hw-addon:checked'));
    const addonTotal = addons.reduce((sum, el) => sum + Number(el.dataset.price || 0), 0);
    const total = basePrice + addonTotal;

    const card = document.getElementById('finish-preview-card');
    if (card) card.dataset.finish = finishKey;
    document.getElementById('finish-badge-label').textContent =
      finishKey === 'obsidian' ? 'Matte Obsidian Edition · Smoked Aluminum' : 'Anodized Raw Silver · Terracotta Encoders';
    document.getElementById('cfg-total-price').textContent = `$${total}`;

    const addonNames = addons.map((a) => a.value);
    const summaryText = addonNames.length ? `${finishName} + ${addonNames.join(', ')}` : finishName;
    document.getElementById('cfg-summary-desc').textContent = `${summaryText} · Ships September 2027 (2-year warranty).`;
    document.getElementById('reserve-config-line').textContent = `${summaryText} — Total $${total} USD`;
  }

  document.querySelectorAll('input[name="hw-finish"], .hw-addon').forEach((el) => {
    el.addEventListener('change', updateConfigurator);
  });

  const reserveDialog = document.getElementById('reserve-dialog');
  let downOutside = false;
  if (reserveDialog) {
    reserveDialog.addEventListener('pointerdown', (e) => { downOutside = e.target === reserveDialog; });
    reserveDialog.addEventListener('pointerup', (e) => {
      if (downOutside && e.target === reserveDialog) reserveDialog.close('backdrop');
      downOutside = false;
    });
    reserveDialog.addEventListener('close', () => { reserveDialog.returnValue = ''; });
  }

  document.getElementById('open-reserve-btn').addEventListener('click', () => {
    updateConfigurator();
    reserveDialog.showModal();
  });
  document.getElementById('close-reserve-btn').addEventListener('click', () => reserveDialog.close());

  document.getElementById('reserve-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('rf-name').value.trim();
    const email = document.getElementById('rf-email').value.trim();
    const fb = document.getElementById('reserve-feedback');
    if (!name || !email.includes('@')) {
      fb.style.color = '#B91C1C';
      fb.textContent = 'Enter a name and valid email to log your demo unit request.';
      return;
    }
    fb.style.color = '#166534';
    fb.textContent = `Demo Batch 02 reservation logged for ${name} (no charge processed).`;
    e.target.reset();
  });

  // Init
  drawIdleScope();
  renderSteps();
  renderKeyboard();
  syncSynthControlsUI();
  updateConfigurator();
})();
