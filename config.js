// 赤柱捉迷藏地圖設定（座標皆為赤柱真實地標位置）
window.STANLEY_CONFIG = {
  center: [22.2186, 114.2108],
  defaultZoom: 17,
  arcgisTileUrl: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',
  // 遊戲可玩邊界多邊形（逆時針／順時針閉合：赤柱廣場 → 海濱長廊 → 市集／大街 → 卜公碼頭 → 美利樓）
  boundary: [
    [22.2199, 114.2094], // 赤柱廣場西角（佳美道側）
    [22.2200, 114.2104], // 赤柱廣場東角
    [22.2193, 114.2110], // 海濱長廊西段
    [22.2193, 114.2121], // 海濱長廊東段／赤柱新街入口
    [22.2186, 114.2131], // 赤柱市集北角
    [22.2173, 114.2129], // 赤柱市集／大街南角
    [22.2174, 114.2120], // 赤柱大街南海旁
    [22.2185, 114.2115], // 海濱中段轉角
    [22.2186, 114.2105], // 海濱長廊西轉角
    [22.2176, 114.2103], // 卜公碼頭前端
    [22.2175, 114.2097], // 卜公碼頭西側
    [22.2180, 114.2093], // 美利樓西南角
    [22.2190, 114.2091]  // 美利樓至廣場連接位
  ],
  landmarks: [
    { id: 'plaza', name: '赤柱廣場', lat: 22.2195, lng: 114.2098, note: '建議集合點／聖誕市集區', icon: '★' },
    { id: 'murray', name: '美利樓', lat: 22.2182, lng: 114.2097, note: '歷史拱廊／海濱西翼', icon: '🏛' },
    { id: 'pier', name: '卜公碼頭', lat: 22.21797, lng: 114.20997, note: '伸出海面之碼頭長廊', icon: '⚓' },
    { id: 'promenade', name: '海濱長廊', lat: 22.21881, lng: 114.21053, note: '連結美利樓與大街', icon: '🌊' },
    { id: 'market', name: '赤柱市集／大街', lat: 22.2180, lng: 114.2125, note: '市集小巷與海旁大街', icon: '🏮' }
  ],
  // 數學工具：射線法判定是否在邊界多邊形內
  isInsideBoundary(lat, lng) {
    const poly = this.boundary;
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
  // Haversine 距離（米）
  distanceMeters(lat1, lng1, lat2, lng2) {
    const R = 6371000;
    const toRad = (d) => d * Math.PI / 180;
    const dLat = toRad(lat2 - lat1);
    const dLng = toRad(lng2 - lng1);
    const a = Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  },
  // 方位（八方位中文）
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
  // 最近地標
  nearestLandmark(lat, lng) {
    let best = this.landmarks[0];
    let minD = Infinity;
    for (const lm of this.landmarks) {
      const d = this.distanceMeters(lat, lng, lm.lat, lm.lng);
      if (d < minD) { minD = d; best = lm; }
    }
    return { name: best.name, distance: Math.round(minD), icon: best.icon };
  },
  // 估算步行時間（約 1.25 m/s）
  walkMinutes(meters) {
    return Math.max(1, Math.round(meters / 75));
  },
  googleMapsWalkUrl(fromLat, fromLng, toLat, toLng) {
    return `https://www.google.com/maps/dir/?api=1&origin=${fromLat.toFixed(6)},${fromLng.toFixed(6)}&destination=${toLat.toFixed(6)},${toLng.toFixed(6)}&travelmode=walking`;
  }
};
