// 遊戲狀態管理 + Firebase Realtime DB REST 同步 + 心跳／電量／訊號 + 即時聊天室 + 8-bit 音效
(function () {
  const STORAGE_KEY = 'stanley_hide_seek_state_v2';
  const DEFAULT_FIREBASE_URL = 'https://stanley-hide-seek-default-rtdb.asia-southeast1.firebasedatabase.app';

  let audioCtx = null;
  function playBeep(type) {
    if (!getState().soundOn) return;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'square';
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      if (type === 'reveal') {
        osc.frequency.setValueAtTime(523, now);
        osc.frequency.setValueAtTime(659, now + 0.09);
        osc.frequency.setValueAtTime(784, now + 0.18);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
        osc.start(now); osc.stop(now + 0.36);
      } else if (type === 'catch') {
        osc.frequency.setValueAtTime(880, now);
        osc.frequency.setValueAtTime(1174, now + 0.08);
        gain.gain.setValueAtTime(0.09, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
        osc.start(now); osc.stop(now + 0.3);
      } else if (type === 'toggle') {
        osc.type = 'sine'; osc.frequency.setValueAtTime(580, now); osc.frequency.exponentialRampToValueAtTime(760, now + 0.06);
        gain.gain.setValueAtTime(0.04, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
        osc.start(now); osc.stop(now + 0.1);
      } else if (type === 'rejoin') {
        osc.type = 'triangle'; osc.frequency.setValueAtTime(523, now); osc.frequency.setValueAtTime(659, now + 0.07); osc.frequency.setValueAtTime(784, now + 0.14);
        gain.gain.setValueAtTime(0.06, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
        osc.start(now); osc.stop(now + 0.3);
      } else if (type === 'chat') {
        osc.frequency.setValueAtTime(660, now);
        gain.gain.setValueAtTime(0.04, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
        osc.start(now); osc.stop(now + 0.1);
      } else {
        osc.frequency.setValueAtTime(440, now);
        gain.gain.setValueAtTime(0.05, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
        osc.start(now); osc.stop(now + 0.13);
      }
    } catch (e) {}
  }

  function defaultState() {
    return {
      roomCode: 'STANLEY-1218',
      gameTitle: '赤柱旅行日捉迷藏',
      roundNumber: 1,
      hideMinutes: 8,
      gameMinutes: 45,
      revealIntervalMinutes: 5,
      boundaryPreset: 'stanley', // stanley | stanley_chk
      phase: 'setup', // setup | hiding | active | ended
      phaseStartedAt: null,
      lastRevealAt: null,
      nextRevealAt: null,
      revealCount: 0,
      mapStyle: 'retro',
      soundOn: true,
      firebaseUrl: DEFAULT_FIREBASE_URL,
      myPlayerId: '',
      myPlayerName: '',
      myAvatar: 'mj',
      isHost: false,
      players: [],
      captures: [],
      messages: []
    };
  }

  let stateCache = null;

  function getState() {
    if (stateCache) return stateCache;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        stateCache = Object.assign(defaultState(), JSON.parse(raw));
        if (!stateCache.firebaseUrl) stateCache.firebaseUrl = DEFAULT_FIREBASE_URL;
        if (!Array.isArray(stateCache.messages)) stateCache.messages = [];
        return stateCache;
      }
    } catch (e) {}
    stateCache = defaultState();
    return stateCache;
  }

  function saveLocal(next) {
    stateCache = next;
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch (e) {}
  }

  function cleanBaseUrl(st) {
    return String((st && st.firebaseUrl) || DEFAULT_FIREBASE_URL).replace(/\/+$/, '');
  }

  function roomPath(roomCode, suffix) {
    const base = cleanBaseUrl(getState());
    return `${base}/rooms/${encodeURIComponent(roomCode)}${suffix || ''}.json`;
  }

  function objToArray(obj) {
    if (!obj) return [];
    if (Array.isArray(obj)) return obj.filter(Boolean);
    return Object.keys(obj).map((k) => Object.assign({ id: k }, obj[k])).filter(Boolean);
  }

  // 偵測玩家離線狀態轉換（僅主持人負責寫入系統消息，避免重複發送）
  const prevOnlineMap = {};
  function checkOfflineTransitions(players, roomCode) {
    const st = getState();
    const now = Date.now();
    players.forEach((p) => {
      const status = getOnlineStatus(p, now);
      const prev = prevOnlineMap[p.id];
      if (st.isHost && prev && prev !== 'offline' && status === 'offline') {
        addSystemMessage(roomCode, `⚠️ 玩家「${p.name}」已離線（超過 60 秒無心跳訊號）`);
      } else if (st.isHost && prev === 'offline' && status === 'online') {
        addSystemMessage(roomCode, `🟢 玩家「${p.name}」已重新上線`);
      }
      prevOnlineMap[p.id] = status;
    });
  }

  async function pullRoom(roomCode) {
    const code = roomCode || getState().roomCode;
    if (!code) return null;
    try {
      const res = await fetch(roomPath(code), { cache: 'no-store' });
      if (!res.ok) return null;
      const data = await res.json();
      if (!data) return null;
      const st = getState();
      const rawPlayers = objToArray(data.players);
      const players = [];
      const curSt = getState();
      rawPlayers.forEach((p) => {
        if (!p || !p.name || !String(p.name).trim()) {
          // 自動清除因舊版心跳殘留的無名幽靈玩家節點
          if (curSt.isHost && p && p.id) removePlayer(code, p.id).catch(() => {});
          return;
        }
        players.push(p);
      });
      const messages = objToArray(data.messages).sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
      const merged = Object.assign({}, st, {
        roomCode: code,
        gameTitle: data.gameTitle || st.gameTitle,
        hideMinutes: data.hideMinutes != null ? Number(data.hideMinutes) : st.hideMinutes,
        gameMinutes: data.gameMinutes != null ? Number(data.gameMinutes) : st.gameMinutes,
        revealIntervalMinutes: data.revealIntervalMinutes != null ? Number(data.revealIntervalMinutes) : st.revealIntervalMinutes,
        boundaryPreset: data.boundaryPreset || st.boundaryPreset || 'stanley',
        phase: data.phase || st.phase,
        phaseStartedAt: data.phaseStartedAt !== undefined ? data.phaseStartedAt : st.phaseStartedAt,
        lastRevealAt: data.lastRevealAt !== undefined ? data.lastRevealAt : st.lastRevealAt,
        nextRevealAt: data.nextRevealAt !== undefined ? data.nextRevealAt : st.nextRevealAt,
        revealCount: data.revealCount != null ? Number(data.revealCount) : st.revealCount,
        players,
        captures: objToArray(data.captures),
        messages
      });
      saveLocal(merged);
      checkOfflineTransitions(players, code);
      return merged;
    } catch (e) {
      return null;
    }
  }

  async function patchRoomConfig(roomCode, partial) {
    const code = roomCode || getState().roomCode;
    const res = await fetch(roomPath(code), {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(partial)
    });
    return res.ok;
  }

  async function upsertPlayer(roomCode, player) {
    const code = roomCode || getState().roomCode;
    if (!player || !player.id) return false;
    const res = await fetch(roomPath(code, `/players/${encodeURIComponent(player.id)}`), {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(player)
    });
    return res.ok;
  }

  async function patchPlayer(roomCode, playerId, partial) {
    const code = roomCode || getState().roomCode;
    if (!playerId) return false;
    const res = await fetch(roomPath(code, `/players/${encodeURIComponent(playerId)}`), {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(partial)
    });
    return res.ok;
  }

  async function removePlayer(roomCode, playerId) {
    const code = roomCode || getState().roomCode;
    const res = await fetch(roomPath(code, `/players/${encodeURIComponent(playerId)}`), { method: 'DELETE' });
    return res.ok;
  }

  async function addCapture(roomCode, captureObj) {
    const code = roomCode || getState().roomCode;
    const res = await fetch(roomPath(code, '/captures'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(captureObj)
    });
    return res.ok;
  }

  async function patchCapture(roomCode, captureId, partial) {
    const code = roomCode || getState().roomCode;
    const res = await fetch(roomPath(code, `/captures/${encodeURIComponent(captureId)}`), {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(partial)
    });
    return res.ok;
  }

  async function addMessage(roomCode, msgObj) {
    const code = roomCode || getState().roomCode;
    const now = Date.now();
    const payload = Object.assign({
      type: 'chat',
      createdAt: now,
      timeStr: new Date(now).toLocaleTimeString('zh-HK', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
    }, msgObj);
    try {
      const res = await fetch(roomPath(code, '/messages'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      return res.ok;
    } catch (e) {
      return false;
    }
  }

  async function addSystemMessage(roomCode, text) {
    return addMessage(roomCode, {
      type: 'system',
      senderId: 'system',
      senderName: '系統通知',
      senderRole: 'system',
      text
    });
  }

  async function clearRoom(roomCode) {
    const code = roomCode || getState().roomCode;
    const res = await fetch(roomPath(code), { method: 'DELETE' });
    const st = getState();
    st.myPlayerId = '';
    st.players = [];
    st.captures = [];
    st.messages = [];
    st.phase = 'setup';
    saveLocal(st);
    return res.ok;
  }

  // 讀取手機電量與網絡訊號（不支援之瀏覽器如 iOS Safari 會回傳 null，絕不偽造數值）
  async function readDeviceTelemetry() {
    const info = {
      lastSeen: Date.now(),
      online: navigator.onLine !== false,
      batteryLevel: null,
      batteryCharging: null,
      netType: null,
      netDownlink: null,
      netRtt: null
    };
    try {
      if (navigator.getBattery) {
        const bat = await navigator.getBattery();
        if (bat && typeof bat.level === 'number') {
          info.batteryLevel = Math.round(bat.level * 100);
          info.batteryCharging = Boolean(bat.charging);
        }
      }
    } catch (e) {}
    try {
      const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
      if (conn) {
        info.netType = conn.effectiveType || conn.type || null;
        if (typeof conn.downlink === 'number') info.netDownlink = Number(conn.downlink.toFixed(1));
        if (typeof conn.rtt === 'number') info.netRtt = Math.round(conn.rtt);
      }
    } catch (e) {}
    return info;
  }

  async function sendHeartbeat() {
    const st = getState();
    if (!st.myPlayerId || !st.roomCode) return false;
    // 只有名單內實際存在的玩家才發送心跳，避免清空房間後 PATCH 重建出 undefined 幽靈玩家
    const exists = Array.isArray(st.players) && st.players.some((p) => p && p.id === st.myPlayerId && p.name);
    if (!exists) return false;
    const info = await readDeviceTelemetry();
    return patchPlayer(st.roomCode, st.myPlayerId, info);
  }

  function getOnlineStatus(p, nowMs) {
    const now = nowMs || Date.now();
    const ts = p && (p.lastSeen || p.lastUpdate);
    if (!ts) return 'offline';
    const diff = now - Number(ts);
    if (diff <= 25000) return 'online';
    if (diff <= 60000) return 'idle';
    return 'offline';
  }

  function formatTelemetryHtml(p) {
    const st = getOnlineStatus(p);
    const onLabel = st === 'online' ? '<span class="online-pulse"></span> 在線' : st === 'idle' ? '◐ 閒置' : '○ 離線';
    const onCls = st === 'online' ? 'tag-in' : st === 'idle' ? 'tag-idle' : 'tag-warn';

    let batHtml = '<span class="tele-chip">🔋 不支援</span>';
    if (p && typeof p.batteryLevel === 'number') {
      const icon = p.batteryCharging ? '⚡' : (p.batteryLevel <= 20 ? '🪫' : '🔋');
      const warnStyle = p.batteryLevel <= 20 ? ' style="background:#ffe5d9;color:#9b2226;"' : '';
      batHtml = `<span class="tele-chip"${warnStyle}>${icon} ${p.batteryLevel}%</span>`;
    }

    let netHtml = '<span class="tele-chip">📶 --</span>';
    if (p && p.netType) {
      const typeUp = String(p.netType).toUpperCase();
      const rttTxt = (p.netRtt != null && p.netRtt > 0) ? ` ${p.netRtt}ms` : '';
      netHtml = `<span class="tele-chip">📶 ${typeUp}${rttTxt}</span>`;
    } else if (st === 'online') {
      netHtml = '<span class="tele-chip">📶 連線正常</span>';
    } else if (st === 'offline') {
      netHtml = '<span class="tele-chip" style="background:#ffe5d9;color:#9b2226;">📶 無訊號</span>';
    }

    return `<div class="tele-row"><span class="tag ${onCls}">${onLabel}</span>${batHtml}${netHtml}</div>`;
  }

  async function startHidingPhase() {
    const st = getState();
    const latest = await pullRoom(st.roomCode);
    const cur = latest || st;
    const now = Date.now();
    await Promise.allSettled(cur.players.map((p) =>
      patchPlayer(cur.roomCode, p.id, {
        status: 'alive', revealedLat: null, revealedLng: null, revealedAt: null
      })
    ));
    await patchRoomConfig(cur.roomCode, {
      phase: 'hiding', phaseStartedAt: now, lastRevealAt: null, revealCount: 0,
      nextRevealAt: now + (cur.hideMinutes * 60 * 1000)
    });
    await addSystemMessage(cur.roomCode, `🎮 遊戲開始！先進行 ${cur.hideMinutes} 分鐘躲藏倒數，之後每 ${cur.revealIntervalMinutes} 分鐘自動公布逃跑者快照。`);
    playBeep('reveal');
    return pullRoom(cur.roomCode);
  }

  async function endGamePhase(reason) {
    const st = getState();
    await patchRoomConfig(st.roomCode, { phase: 'ended', endedAt: Date.now() });
    await addSystemMessage(st.roomCode, `🏁 遊戲已結束！${reason || '主持人已手動結束本局。'}`);
    playBeep('catch');
    return pullRoom(st.roomCode);
  }

  async function triggerRevealSnapshot() {
    const st = getState();
    const latest = await pullRoom(st.roomCode);
    const cur = latest || st;
    const now = Date.now();
    const tasks = [];
    const updatedNames = [];
    cur.players.forEach((p) => {
      if (p.role === 'hider' && p.status === 'alive' && p.lat != null && p.lng != null) {
        tasks.push(patchPlayer(cur.roomCode, p.id, {
          revealedLat: p.lat, revealedLng: p.lng, revealedAt: now
        }));
        updatedNames.push(p.name);
      }
    });
    const nextRevealCount = (cur.revealCount || 0) + 1;
    const nextRevealAt = now + (cur.revealIntervalMinutes * 60 * 1000);
    tasks.push(patchRoomConfig(cur.roomCode, {
      lastRevealAt: now, revealCount: nextRevealCount, nextRevealAt
    }));
    await Promise.allSettled(tasks);
    const summary = updatedNames.length
      ? `更新了 ${updatedNames.length} 位在逃躲藏者位置（${updatedNames.join('、')}）`
      : '暫無在逃躲藏者收到 GPS 座標';
    await addSystemMessage(cur.roomCode, `📡 第 ${nextRevealCount} 次快照已公布！${summary}。`);
    playBeep('reveal');
    return pullRoom(cur.roomCode);
  }

  function getMe(st) {
    const cur = st || getState();
    return cur.players.find((p) => p.id === cur.myPlayerId) || null;
  }

  function showToast(msg) {
    let el = document.getElementById('toast-box');
    if (!el) {
      el = document.createElement('div');
      el.id = 'toast-box';
      el.className = 'toast';
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(window.__toastTimer);
    window.__toastTimer = setTimeout(() => el.classList.remove('show'), 2800);
  }

  function getJoinUrl(roomCode) {
    const code = roomCode || getState().roomCode;
    const dir = location.href.substring(0, location.href.lastIndexOf('/') + 1);
    return `${dir}join.html?room=${encodeURIComponent(code)}`;
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  
  const THEME_KEY = 'stanley_theme_mode';
  function getThemeMode() {
    try { return localStorage.getItem(THEME_KEY) || 'system'; } catch (e) { return 'system'; }
  }
  function resolveTheme(mode) {
    if (mode === 'light' || mode === 'dark') return mode;
    return (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light';
  }
  function applyTheme(mode) {
    const m = (mode === 'light' || mode === 'dark' || mode === 'system') ? mode : 'system';
    try { localStorage.setItem(THEME_KEY, m); } catch (e) {}
    document.documentElement.setAttribute('data-theme', resolveTheme(m));
    document.querySelectorAll('.theme-btn[data-theme-mode]').forEach((b) => {
      b.classList.toggle('active', b.dataset.themeMode === m);
    });
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', resolveTheme(m) === 'dark' ? '#0b1120' : '#0f172a');
  }
  function mountUtilityControls() {
    applyTheme(getThemeMode());
    const topInner = document.querySelector('.topbar-inner');
    if (!topInner || document.getElementById('theme-util-bar')) return;
    const brand = topInner.querySelector('.brand');
    const row = document.createElement('div');
    row.className = 'topbar-row';
    if (brand) {
      topInner.insertBefore(row, topInner.firstChild);
      row.appendChild(brand);
    } else {
      topInner.insertBefore(row, topInner.firstChild);
    }
    const util = document.createElement('div');
    util.className = 'utility-controls';
    util.id = 'theme-util-bar';
    const curMode = getThemeMode();
    const soundOn = getState().soundOn !== false;
    util.innerHTML = `
      <div class="glass-pill-group" role="group" aria-label="主題切換">
        <button type="button" class="theme-btn ${curMode === 'light' ? 'active' : ''}" data-theme-mode="light" title="亮色模式">☀️</button>
        <button type="button" class="theme-btn ${curMode === 'dark' ? 'active' : ''}" data-theme-mode="dark" title="暗色模式">🌙</button>
        <button type="button" class="theme-btn ${curMode === 'system' ? 'active' : ''}" data-theme-mode="system" title="跟隨系統">💻</button>
      </div>
      <button type="button" class="sound-btn" id="btn-sound-toggle" title="音效開關">${soundOn ? '🔊' : '🔇'}</button>
    `;
    row.appendChild(util);
    util.addEventListener('click', (ev) => {
      const tb = ev.target.closest('.theme-btn[data-theme-mode]');
      if (tb) {
        applyTheme(tb.dataset.themeMode);
        playBeep('toggle');
        return;
      }
      const sb = ev.target.closest('#btn-sound-toggle');
      if (sb) {
        const st = getState();
        st.soundOn = st.soundOn === false ? true : false;
        saveLocal(st);
        sb.textContent = st.soundOn ? '🔊' : '🔇';
        if (st.soundOn) playBeep('toggle');
      }
    });
    if (window.matchMedia) {
      window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
        if (getThemeMode() === 'system') applyTheme('system');
      });
    }
  }

  window.StanleyStore = {
    getThemeMode,
    applyTheme,
    mountUtilityControls,
    DEFAULT_FIREBASE_URL,
    getState,
    saveLocal,
    pullRoom,
    patchRoomConfig,
    upsertPlayer,
    patchPlayer,
    removePlayer,
    addCapture,
    patchCapture,
    addMessage,
    addSystemMessage,
    readDeviceTelemetry,
    sendHeartbeat,
    getOnlineStatus,
    formatTelemetryHtml,
    clearRoom,
    startHidingPhase,
    endGamePhase,
    triggerRevealSnapshot,
    getMe,
    playBeep,
    showToast,
    getJoinUrl,
    escapeHtml
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountUtilityControls); else mountUtilityControls();
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
})();
