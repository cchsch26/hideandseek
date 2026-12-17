// 遊戲狀態管理 + Firebase Realtime DB REST 同步（防互相覆蓋設計）+ 8-bit 音效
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
      phase: 'setup', // setup | hiding | active | ended
      phaseStartedAt: null,
      lastRevealAt: null,
      nextRevealAt: null,
      revealCount: 0,
      soundOn: true,
      demoMode: false,
      firebaseUrl: DEFAULT_FIREBASE_URL,
      myPlayerId: '',
      myPlayerName: '',
      players: [],
      captures: []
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
        return stateCache;
      }
    } catch (e) {}
    stateCache = defaultState();
    return stateCache;
  }

  function saveLocal(next) {
    stateCache = next;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch (e) {}
  }

  function cleanBaseUrl(st) {
    return String((st && st.firebaseUrl) || DEFAULT_FIREBASE_URL).replace(/\/+$/, '');
  }

  function roomPath(roomCode, suffix) {
    const base = cleanBaseUrl(getState());
    return `${base}/rooms/${encodeURIComponent(roomCode)}${suffix || ''}.json`;
  }

  function playersObjectToArray(obj) {
    if (!obj) return [];
    if (Array.isArray(obj)) return obj.filter(Boolean);
    return Object.keys(obj).map((k) => Object.assign({ id: k }, obj[k])).filter(Boolean);
  }

  function capturesObjectToArray(obj) {
    if (!obj) return [];
    if (Array.isArray(obj)) return obj.filter(Boolean);
    return Object.keys(obj).map((k) => Object.assign({ id: k }, obj[k])).filter(Boolean);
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
      const merged = Object.assign({}, st, {
        roomCode: code,
        gameTitle: data.gameTitle || st.gameTitle,
        hideMinutes: data.hideMinutes != null ? Number(data.hideMinutes) : st.hideMinutes,
        gameMinutes: data.gameMinutes != null ? Number(data.gameMinutes) : st.gameMinutes,
        revealIntervalMinutes: data.revealIntervalMinutes != null ? Number(data.revealIntervalMinutes) : st.revealIntervalMinutes,
        phase: data.phase || st.phase,
        phaseStartedAt: data.phaseStartedAt !== undefined ? data.phaseStartedAt : st.phaseStartedAt,
        lastRevealAt: data.lastRevealAt !== undefined ? data.lastRevealAt : st.lastRevealAt,
        nextRevealAt: data.nextRevealAt !== undefined ? data.nextRevealAt : st.nextRevealAt,
        revealCount: data.revealCount != null ? Number(data.revealCount) : st.revealCount,
        demoMode: data.demoMode !== undefined ? Boolean(data.demoMode) : st.demoMode,
        players: playersObjectToArray(data.players),
        captures: capturesObjectToArray(data.captures)
      });
      saveLocal(merged);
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
    const res = await fetch(roomPath(code, `/players/${encodeURIComponent(playerId)}`), {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(partial)
    });
    return res.ok;
  }

  async function removePlayer(roomCode, playerId) {
    const code = roomCode || getState().roomCode;
    const res = await fetch(roomPath(code, `/players/${encodeURIComponent(playerId)}`), {
      method: 'DELETE'
    });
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

  async function clearRoom(roomCode) {
    const code = roomCode || getState().roomCode;
    const res = await fetch(roomPath(code), { method: 'DELETE' });
    return res.ok;
  }

  // 每到 5 分鐘公布時間：拍下所有存活躲藏者座標快照並寫入 Firebase
  async function triggerRevealSnapshot() {
    const st = getState();
    const latest = await pullRoom(st.roomCode);
    const cur = latest || st;
    const now = Date.now();
    const tasks = [];
    cur.players.forEach((p) => {
      if (p.role === 'hider' && p.status === 'alive' && p.lat != null && p.lng != null) {
        p.revealedLat = p.lat;
        p.revealedLng = p.lng;
        p.revealedAt = now;
        tasks.push(patchPlayer(cur.roomCode, p.id, {
          revealedLat: p.lat,
          revealedLng: p.lng,
          revealedAt: now
        }));
      }
    });
    cur.lastRevealAt = now;
    cur.revealCount = (cur.revealCount || 0) + 1;
    cur.nextRevealAt = now + (cur.revealIntervalMinutes * 60 * 1000);
    saveLocal(cur);
    tasks.push(patchRoomConfig(cur.roomCode, {
      lastRevealAt: now,
      revealCount: cur.revealCount,
      nextRevealAt: cur.nextRevealAt
    }));
    await Promise.allSettled(tasks);
    playBeep('reveal');
    return cur;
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

  window.StanleyStore = {
    DEFAULT_FIREBASE_URL,
    getState,
    saveLocal,
    pullRoom,
    patchRoomConfig,
    upsertPlayer,
    patchPlayer,
    removePlayer,
    addCapture,
    clearRoom,
    triggerRevealSnapshot,
    playBeep,
    showToast,
    getJoinUrl
  };

  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
})();
