// 赤柱捉迷藏地圖設定（座標皆為赤柱／春坎角真實地標位置）
window.STANLEY_CONFIG = {
  center: [22.2194, 114.2118],
  defaultZoom: 15,
  mapStyles: {
    retro: {
      id: 'retro',
      label: '🎮 8-Bit 復古風',
      url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',
      attribution: '© Esri / ArcGIS',
      filter: 'sepia(0.32) contrast(1.18) saturate(1.15)'
    },
    street: {
      id: 'street',
      label: '🗺 清爽街圖',
      url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',
      attribution: '© Esri / ArcGIS',
      filter: 'contrast(1.04) saturate(0.95)'
    },
    radar: {
      id: 'radar',
      label: '🌙 夜間雷達',
      url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',
      attribution: '© Esri / ArcGIS',
      filter: 'invert(0.92) hue-rotate(180deg) contrast(1.12) saturate(0.9)'
    }
  },
  // 兩個可選遊戲範圍預設
  boundaryPresets: {
    stanley: {
      id: 'stanley',
      label: '赤柱全區（不含春坎角／赤柱監獄）',
      center: [22.2194, 114.2118],
      zoom: 15,
      boundary: [
        [22.2206, 114.2046],
        [22.2221, 114.2058],
        [22.2223, 114.2084],
        [22.2233, 114.2096],
        [22.2228, 114.2122],
        [22.2239, 114.2145],
        [22.2236, 114.2160],
        [22.2212, 114.2158],
        [22.2194, 114.2166],
        [22.2186, 114.2192],
        [22.2156, 114.2186],
        [22.2145, 114.2146],
        [22.2164, 114.2134],
        [22.2181, 114.2116],
        [22.2183, 114.2104],
        [22.2174, 114.2096],
        [22.2179, 114.2084],
        [22.2191, 114.2063],
        [22.2198, 114.2049]
      ],
      forbiddenZones: [
        { name: '禁區：夏萍灣以北', lat: 22.2248, lng: 114.2148 },
        { name: '禁區：赤柱峽道', lat: 22.2238, lng: 114.2078 },
        { name: '禁區：赤柱馬坑公園（南側）', lat: 22.2165, lng: 114.2073 },
        { name: '禁區：聖士提反灣／赤柱監獄', lat: 22.2128, lng: 114.2165 }
      ]
    },
    stanley_chk: {
      id: 'stanley_chk',
      label: '赤柱全區 ＋ 春坎角（不含赤柱監獄）',
      center: [22.2188, 114.2088],
      zoom: 15,
      boundary: [
        [22.2148, 114.2008], // 春坎角南端（公園／海邊）
        [22.2178, 114.1988], // 春坎角西岸／春坎灣
        [22.2212, 114.1995], // 春坎角道北側
        [22.2226, 114.2030], // 環角道／舂坎角交界
        [22.2223, 114.2084], // 佳美道／赤柱峽道南側凹位
        [22.2233, 114.2096], // 赤柱峽道旁上緣
        [22.2228, 114.2122], // 赤柱崗道北緣
        [22.2239, 114.2145], // 夏萍灣南側
        [22.2236, 114.2160], // 夏萍灣東側海岸線
        [22.2212, 114.2158], // 赤柱正灘東岸
        [22.2194, 114.2166], // 香港航海學校北側海岸
        [22.2186, 114.2192], // 香港航海學校／東頭灣東緣
        [22.2156, 114.2186], // 聖士提反書院東側（排除赤柱監獄）
        [22.2145, 114.2146], // 聖士提反書院南側（排除聖士提反灣）
        [22.2164, 114.2134], // 赤柱灣東南角
        [22.2181, 114.2116], // 赤柱大街南端海濱
        [22.2183, 114.2104], // 海濱長廊／卜公碼頭旁
        [22.2174, 114.2096], // 赤柱美利樓南側
        [22.2168, 114.2066], // 馬坑公園西緣接回春坎角
        [22.2156, 114.2036]  // 春坎角東南側
      ],
      forbiddenZones: [
        { name: '禁區：夏萍灣以北', lat: 22.2248, lng: 114.2148 },
        { name: '禁區：赤柱峽道', lat: 22.2238, lng: 114.2078 },
        { name: '禁區：聖士提反灣／赤柱監獄', lat: 22.2128, lng: 114.2165 }
      ]
    }
  },
  landmarks: [
    { id: 'plaza', name: '赤柱廣場', lat: 22.2195, lng: 114.2098, icon: '★' },
    { id: 'mahang', name: '環角道／馬坑邨', lat: 22.2214, lng: 114.2066, icon: '🅿' },
    { id: 'murray', name: '赤柱美利樓', lat: 22.2182, lng: 114.2097, icon: '🏛' },
    { id: 'pier', name: '卜公碼頭', lat: 22.21797, lng: 114.20997, icon: '⚓' },
    { id: 'mound', name: '赤柱崗道', lat: 22.2212, lng: 114.2124, icon: '🛣' },
    { id: 'market', name: '赤柱市集', lat: 22.2180, lng: 114.2125, icon: '🏮' },
    { id: 'beach', name: '赤柱灘道／正灘', lat: 22.2203, lng: 114.2145, icon: '🏖' },
    { id: 'seaschool', name: '香港航海學校', lat: 22.2182, lng: 114.2156, icon: '🎓' },
    { id: 'ststephen', name: '聖士提反書院', lat: 22.2158, lng: 114.2158, icon: '🏫' },
    { id: 'chk', name: '春坎角', lat: 22.2196, lng: 114.2016, icon: '🌊' }
  ],
  avatars: [
    // 12x12 像素 NBA 籃球明星（含標誌性球衣配色、髮型、頭帶、鬍鬚與膚色）
    { id: 'mj', name: 'MJ #23', bg: '#ffe5e5', rects: [
      [3,1,6,1,'#7c4a2d'],[2,2,8,4,'#7c4a2d'],[2,3,1,1,'#7c4a2d'],[9,3,1,1,'#7c4a2d'],
      [4,3,1,1,'#1b263b'],[7,3,1,1,'#1b263b'],[5,5,2,1,'#e63946'],
      [4,6,4,1,'#7c4a2d'],
      [2,7,8,4,'#ce1141'],[2,7,1,3,'#7c4a2d'],[9,7,1,3,'#7c4a2d'],
      [3,7,6,1,'#1b263b'],[4,8,1,2,'#fff'],[7,8,1,2,'#fff'],[5,9,1,1,'#fff'],[6,8,1,1,'#fff'],
      [3,11,6,1,'#1b263b']
    ]},
    { id: 'kobe', name: 'Kobe #24', bg: '#f3e8ff', rects: [
      [3,1,6,1,'#1b263b'],[3,2,6,4,'#8d5524'],[2,3,1,1,'#8d5524'],[9,3,1,1,'#8d5524'],
      [4,3,1,1,'#1b263b'],[7,3,1,1,'#1b263b'],[5,5,2,1,'#fff'],
      [4,6,4,1,'#8d5524'],
      [2,7,8,4,'#552583'],[2,7,1,3,'#8d5524'],[9,7,1,3,'#8d5524'],
      [3,7,6,1,'#fdb927'],[4,8,1,2,'#fdb927'],[6,8,2,1,'#fdb927'],[7,9,1,1,'#fdb927'],
      [3,11,6,1,'#fdb927']
    ]},
    { id: 'lebron', name: 'LeBron #23', bg: '#fef9c3', rects: [
      [3,1,6,1,'#1b263b'],[2,2,8,1,'#1b263b'],
      [3,3,6,2,'#6b3e26'],[4,3,1,1,'#1b263b'],[7,3,1,1,'#1b263b'],
      [2,4,8,2,'#1b263b'],[4,5,4,1,'#1b263b'],[5,4,2,1,'#6b3e26'],
      [4,6,4,1,'#6b3e26'],
      [2,7,8,4,'#fdb927'],[2,7,1,3,'#6b3e26'],[9,7,1,3,'#6b3e26'],
      [3,7,6,1,'#552583'],[4,8,1,2,'#552583'],[7,8,1,2,'#552583'],
      [3,11,6,1,'#552583']
    ]},
    { id: 'curry', name: 'Curry #30', bg: '#dbeafe', rects: [
      [3,1,6,1,'#3d2b1f'],[2,2,8,1,'#3d2b1f'],
      [3,3,6,3,'#d9a066'],[4,3,1,1,'#1b263b'],[7,3,1,1,'#1b263b'],
      [4,5,4,1,'#6f4e37'],[5,5,2,1,'#fff'],
      [4,6,4,1,'#d9a066'],
      [2,7,8,4,'#1d428a'],[2,7,1,3,'#d9a066'],[9,7,1,3,'#d9a066'],
      [3,7,6,1,'#ffc72c'],[4,8,4,2,'#ffc72c'],[5,9,2,1,'#1d428a'],
      [3,11,6,1,'#ffc72c']
    ]},
    { id: 'kd', name: 'KD #35', bg: '#ffedd5', rects: [
      [3,1,6,1,'#1b263b'],[3,2,6,3,'#5c3317'],[4,3,1,1,'#1b263b'],[7,3,1,1,'#1b263b'],
      [3,5,6,1,'#1b263b'],[5,5,2,1,'#1b263b'],[4,6,4,1,'#5c3317'],
      [2,7,8,4,'#1d1160'],[2,7,1,3,'#5c3317'],[9,7,1,3,'#5c3317'],
      [3,7,6,1,'#e56020'],[4,8,4,2,'#e56020'],
      [3,11,6,1,'#e56020']
    ]},
    { id: 'giannis', name: 'Giannis #34', bg: '#dcfce7', rects: [
      [3,1,6,1,'#1b263b'],[2,2,8,1,'#1b263b'],
      [3,3,6,2,'#6b3e26'],[4,3,1,1,'#1b263b'],[7,3,1,1,'#1b263b'],
      [3,5,6,1,'#1b263b'],[4,6,4,1,'#6b3e26'],
      [2,7,8,4,'#00471b'],[2,7,1,3,'#6b3e26'],[9,7,1,3,'#6b3e26'],
      [3,7,6,1,'#eee1c6'],[4,8,4,2,'#eee1c6'],[5,9,2,1,'#00471b'],
      [3,11,6,1,'#eee1c6']
    ]},
    { id: 'jokic', name: 'Jokic #15', bg: '#e0f2fe', rects: [
      [3,1,6,1,'#7f5539'],[2,2,8,1,'#7f5539'],
      [2,3,8,3,'#f1c27d'],[4,3,1,1,'#1b263b'],[7,3,1,1,'#1b263b'],
      [4,5,4,1,'#e0ac69'],[5,5,2,1,'#d62828'],[4,6,4,1,'#f1c27d'],
      [2,7,8,4,'#0e2240'],[2,7,1,3,'#f1c27d'],[9,7,1,3,'#f1c27d'],
      [3,7,6,1,'#fec524'],[4,8,4,2,'#8b2131'],
      [3,11,6,1,'#fec524']
    ]},
    { id: 'luka', name: 'Luka #77', bg: '#e0e7ff', rects: [
      [3,1,6,1,'#6c462f'],[2,1,2,2,'#6c462f'],[8,2,2,1,'#6c462f'],
      [3,3,6,3,'#f5cfa0'],[4,3,1,1,'#1b263b'],[7,3,1,1,'#1b263b'],
      [4,5,4,1,'#6c462f'],[5,5,2,1,'#fff'],[4,6,4,1,'#f5cfa0'],
      [2,7,8,4,'#00538c'],[2,7,1,3,'#f5cfa0'],[9,7,1,3,'#f5cfa0'],
      [3,7,6,1,'#fff'],[4,8,1,2,'#fff'],[7,8,1,2,'#fff'],
      [3,11,6,1,'#b8c4ca']
    ]}
  ],
  getPreset(presetId) {
    return this.boundaryPresets[presetId] || this.boundaryPresets.stanley;
  },
  avatarSvg(id, size) {
    const px = size || 26;
    const legacy = { cat: 'mj', shiba: 'curry', frog: 'giannis', robot: 'lebron', ghost: 'jokic', ninja: 'kobe', bear: 'kd', explorer: 'luka' };
    const key = legacy[id] || id;
    const av = this.avatars.find((a) => a.id === key) || this.avatars[0];
    const body = av.rects.map(([x, y, w, h, c]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`).join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12 12" width="${px}" height="${px}" style="display:block;image-rendering:pixelated;shape-rendering:crispEdges;background:${av.bg};border:1px solid #1b263b;">${body}</svg>`;
  },
  isInsideBoundary(lat, lng, presetId) {
    const poly = this.getPreset(presetId).boundary;
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const xi = poly[i][0], yi = poly[i][1];
      const xj = poly[j][0], yj = poly[j][1];
      const intersect = ((yi > lng) !== (yj > lng)) &&
        (lat < (xj - xi) * (lng - yi) / ((yj - yi) || 1e-12) + xi);
      if (intersect) inside = !inside;
    }
    return inside;
  },
  distanceMeters(lat1, lng1, lat2, lng2) {
    const R = 6371000;
    const toRad = (d) => d * Math.PI / 180;
    const dLat = toRad(lat2 - lat1);
    const dLng = toRad(lng2 - lng1);
    const a = Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  },
  bearingLabel(lat1, lng1, lat2, lng2) {
    const toRad = (d) => d * Math.PI / 180;
    const toDeg = (r) => r * 180 / Math.PI;
    const dLng = toRad(lng2 - lng1);
    const y = Math.sin(dLng) * Math.cos(toRad(lat2));
    const x = Math.cos(toRad(lat1)) * Math.sin(toRad(lat2)) -
      Math.sin(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.cos(dLng);
    const brng = (toDeg(Math.atan2(y, x)) + 360) % 360;
    const dirs = ['正北', '東北', '正東', '東南', '正南', '西南', '正西', '西北'];
    return dirs[Math.round(brng / 45) % 8];
  },
  nearestLandmark(lat, lng) {
    let best = this.landmarks[0];
    let minD = Infinity;
    for (const lm of this.landmarks) {
      const d = this.distanceMeters(lat, lng, lm.lat, lm.lng);
      if (d < minD) { minD = d; best = lm; }
    }
    return { name: best.name, distance: Math.round(minD), icon: best.icon };
  },
  // 免費免金鑰 Nominatim 反向地理編碼取得地址（含快取）
  _addrCache: {},
  async reverseAddress(lat, lng) {
    const key = `${lat.toFixed(4)},${lng.toFixed(4)}`;
    if (this._addrCache[key]) return this._addrCache[key];
    const lm = this.nearestLandmark(lat, lng);
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&accept-language=zh-HK`, {
        headers: { Accept: 'application/json' }
      });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = await res.json();
      const addr = (data && data.display_name) ? data.display_name.split(',').slice(0, 3).join('，') : `${lm.name}附近`;
      this._addrCache[key] = addr;
      return addr;
    } catch (e) {
      return `${lm.name}附近（未能即時查詢詳細門牌）`;
    }
  },
  walkMinutes(meters) { return Math.max(1, Math.round(meters / 75)); },
  googleMapsWalkUrl(fromLat, fromLng, toLat, toLng) {
    return `https://www.google.com/maps/dir/?api=1&origin=${fromLat.toFixed(6)},${fromLng.toFixed(6)}&destination=${toLat.toFixed(6)},${toLng.toFixed(6)}&travelmode=walking`;
  }
};
