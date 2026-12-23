const https = require('https');
const fs = require('fs');
const path = require('path');
const polygonClipping = require('polygon-clipping');

const url = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_admin_1_states_provinces.geojson';

function sqSegDist(p, p1, p2) {
  let x = p1[0], y = p1[1], dx = p2[0] - x, dy = p2[1] - y;
  if (dx !== 0 || dy !== 0) {
    let t = ((p[0] - x) * dx + (p[1] - y) * dy) / (dx * dx + dy * dy);
    if (t > 1) { x = p2[0]; y = p2[1]; }
    else if (t > 0) { x += dx * t; y += dy * t; }
  }
  dx = p[0] - x; dy = p[1] - y;
  return dx * dx + dy * dy;
}

function simplifyDPStep(points, first, last, sqTolerance, simplified) {
  let maxSqDist = sqTolerance, index = -1;
  for (let i = first + 1; i < last; i++) {
    let sqDist = sqSegDist(points[i], points[first], points[last]);
    if (sqDist > maxSqDist) { index = i; maxSqDist = sqDist; }
  }
  if (maxSqDist > sqTolerance && index !== -1) {
    if (index - first > 1) simplifyDPStep(points, first, index, sqTolerance, simplified);
    simplified.push(points[index]);
    if (last - index > 1) simplifyDPStep(points, index, last, sqTolerance, simplified);
  }
}

function simplifyRing(ring, tolerance) {
  if (!ring || ring.length <= 4) return ring;
  const sqTol = tolerance * tolerance;
  const last = ring.length - 1;
  const simplified = [ring[0]];
  simplifyDPStep(ring, 0, last, sqTol, simplified);
  simplified.push(ring[last]);
  const res = simplified.length < 4 ? ring : simplified;
  return res.map(pt => [Math.round(pt[0] * 1000) / 1000, Math.round(pt[1] * 1000) / 1000]);
}

function ringArea(ring) {
  let area = 0;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    area += (ring[j][0] + ring[i][0]) * (ring[j][1] - ring[i][1]);
  }
  return Math.abs(area / 2);
}

function simplifyGeom(geom, tol, minIslandArea = 0.002) {
  if (!geom || !geom.coordinates) return geom;
  if (geom.type === 'Polygon') {
    const rings = geom.coordinates.map(r => simplifyRing(r, tol)).filter(r => r && r.length >= 4);
    return { type: 'Polygon', coordinates: rings.length ? [rings[0]] : geom.coordinates };
  } else if (geom.type === 'MultiPolygon') {
    let polys = geom.coordinates
      .filter(poly => poly && poly[0] && ringArea(poly[0]) >= minIslandArea)
      .map(poly => [simplifyRing(poly[0], tol)].filter(r => r && r.length >= 4))
      .filter(poly => poly.length > 0);
    if (polys.length === 0) {
      polys = geom.coordinates
        .slice(0, 1)
        .map(poly => [simplifyRing(poly[0], tol)].filter(r => r && r.length >= 4))
        .filter(poly => poly.length > 0);
    }
    if (polys.length === 1) {
      return { type: 'Polygon', coordinates: polys[0] };
    }
    return { type: 'MultiPolygon', coordinates: polys };
  }
  return geom;
}

function unionFeatures(features, tol) {
  try {
    const geomArgs = features
      .map(f => f.geometry)
      .filter(Boolean)
      .map(g => (g.type === 'Polygon' ? [g.coordinates] : g.coordinates));
    if (geomArgs.length === 0) return null;
    const merged = polygonClipping.union(...geomArgs);
    const rawGeom = merged.length === 1
      ? { type: 'Polygon', coordinates: merged[0] }
      : { type: 'MultiPolygon', coordinates: merged };
    return simplifyGeom(rawGeom, tol, 0.003);
  } catch (e) {
    const allPolys = [];
    for (const f of features) {
      if (!f.geometry) continue;
      if (f.geometry.type === 'Polygon') allPolys.push(f.geometry.coordinates);
      else if (f.geometry.type === 'MultiPolygon') allPolys.push(...f.geometry.coordinates);
    }
    return simplifyGeom({ type: 'MultiPolygon', coordinates: allPolys }, tol, 0.003);
  }
}

function computeCentroidAndBbox(geom) {
  let minLng = 180, minLat = 90, maxLng = -180, maxLat = -90;
  function walk(c) {
    if (typeof c[0] === 'number') {
      if (c[0] < minLng) minLng = c[0];
      if (c[0] > maxLng) maxLng = c[0];
      if (c[1] < minLat) minLat = c[1];
      if (c[1] > maxLat) maxLat = c[1];
    } else if (Array.isArray(c)) {
      c.forEach(walk);
    }
  }
  walk(geom.coordinates);
  const center = [
    Math.round(((minLng + maxLng) / 2) * 1000) / 1000,
    Math.round(((minLat + maxLat) / 2) * 1000) / 1000,
  ];
  return { center, bbox: [minLng, minLat, maxLng, maxLat] };
}

https.get(url, res => {
  let data = '';
  res.on('data', c => data += c);
  res.on('end', () => {
    const geo = JSON.parse(data);
    const out = {};

    const addEntry = (key, name, admin, iso_a3, geom, aliases = [], centerOverride = null) => {
      if (!geom || !geom.coordinates || geom.coordinates.length === 0) return;
      const normKey = key.toLowerCase().replace(/[^a-z0-9_]/g, '');
      if (!normKey) return;
      const { center, bbox } = computeCentroidAndBbox(geom);
      const finalCenter = centerOverride || center;
      out[normKey] = {
        type: 'Feature',
        properties: {
          name,
          admin,
          iso_a3,
          center: finalCenter,
          bbox,
          aliases: Array.from(new Set(aliases.map(a => (a || '').toLowerCase().trim()).filter(Boolean)))
        },
        geometry: geom
      };
    };

    // 1. Direct Admin-1 countries with high-precision cartographic tolerances
    const directCountries = {
      'India': { tol: 0.008, minArea: 0.002 },
      'United States of America': { tol: 0.015, minArea: 0.01 },
      'Canada': { tol: 0.03, minArea: 0.04 },
      'Australia': { tol: 0.025, minArea: 0.02 },
      'China': { tol: 0.018, minArea: 0.01 },
      'Taiwan': { tol: 0.01, minArea: 0.005 },
      'Brazil': { tol: 0.02, minArea: 0.015 },
      'Germany': { tol: 0.01, minArea: 0.004 },
      'Japan': { tol: 0.012, minArea: 0.005 },
      'Mexico': { tol: 0.016, minArea: 0.008 },
      'South Africa': { tol: 0.016, minArea: 0.008 },
      'Indonesia': { tol: 0.02, minArea: 0.015 },
      'Pakistan': { tol: 0.014, minArea: 0.005 },
      'United Arab Emirates': { tol: 0.008, minArea: 0.002 },
      'Saudi Arabia': { tol: 0.018, minArea: 0.01 },
      'South Korea': { tol: 0.01, minArea: 0.003 },
      'Malaysia': { tol: 0.012, minArea: 0.005 },
      'Nigeria': { tol: 0.014, minArea: 0.005 },
      'Argentina': { tol: 0.02, minArea: 0.01 },
      'Switzerland': { tol: 0.008, minArea: 0.001 },
      'Netherlands': { tol: 0.008, minArea: 0.002 },
      'Egypt': { tol: 0.016, minArea: 0.008 },
      'Turkey': { tol: 0.014, minArea: 0.005 },
      'Bangladesh': { tol: 0.01, minArea: 0.003 },
      'Nepal': { tol: 0.01, minArea: 0.003 },
      'New Zealand': { tol: 0.014, minArea: 0.008 }
    };

    for (const f of geo.features) {
      const p = f.properties;
      const admin = p.admin;
      if (directCountries[admin]) {
        const { tol, minArea } = directCountries[admin];
        const rawName = p.name_en || p.woe_name || p.name || '';
        const localName = p.name || '';
        const cleanName = rawName.replace(/\s+(?:State|Province|Prefecture|District|Region)$/i, '').trim() || localName;
        const iso3 = p.adm0_a3 || p.iso_a2 || '';
        const aliases = [
          localName,
          rawName,
          p.woe_name,
          p.gn_name,
          p.iso_3166_2,
          p.postal ? `${p.postal}_${iso3}` : ''
        ].filter(Boolean);

        const lowerClean = cleanName.toLowerCase();
        if (lowerClean === 'bayern' || lowerClean === 'bavaria') aliases.push('bavaria', 'bayern');
        if (lowerClean.includes('nordrhein') || lowerClean.includes('north rhine')) aliases.push('north rhine-westphalia', 'nrw', 'nordrhein-westfalen');
        if (lowerClean === 'hessen' || lowerClean === 'hesse') aliases.push('hesse', 'hessen');
        if (lowerClean === 'niedersachsen' || lowerClean === 'lower saxony') aliases.push('lower saxony', 'niedersachsen');
        if (lowerClean === 'sachsen' || lowerClean === 'saxony') aliases.push('saxony', 'sachsen');
        if (lowerClean === 'dubay' || lowerClean === 'dubai') aliases.push('dubai', 'dubay');
        if (lowerClean === 'abu zaby' || lowerClean === 'abu dhabi') aliases.push('abu dhabi', 'abudhabi');
        if (lowerClean.includes('jammu')) aliases.push('jammu and kashmir', 'jammu & kashmir', 'kashmir', 'j&k');
        if (lowerClean.includes('odisha') || lowerClean.includes('orissa')) aliases.push('odisha', 'orissa');
        if (lowerClean.includes('uttarakhand') || lowerClean.includes('uttaranchal')) aliases.push('uttarakhand', 'uttaranchal');
        if (lowerClean.includes('puducherry') || lowerClean.includes('pondicherry')) aliases.push('puducherry', 'pondicherry');
        if (lowerClean.includes('andaman')) aliases.push('andaman and nicobar', 'andaman & nicobar', 'andaman');
        if (lowerClean === 'xizang' || lowerClean === 'tibet') aliases.push('tibet', 'xizang');
        if (lowerClean === 'nei mongol' || lowerClean === 'inner mongolia') aliases.push('inner mongolia', 'nei mongol');

        let key = cleanName.toLowerCase().replace(/[^a-z0-9]/g, '');
        if (out[key] && out[key].properties.admin !== admin) {
          key = `${key}_${iso3.toLowerCase()}`;
        }

        const geom = simplifyGeom(f.geometry, tol, minArea);
        const pt = (typeof p.longitude === 'number' && typeof p.latitude === 'number')
          ? [Math.round(p.longitude * 1000) / 1000, Math.round(p.latitude * 1000) / 1000]
          : null;
        addEntry(key, cleanName, admin, iso3, geom, aliases, pt);
      }
    }

    // 2. United Kingdom: Merge by geonunit (England, Scotland, Wales, Northern Ireland)
    const ukUnits = ['England', 'Scotland', 'Wales', 'Northern Ireland'];
    for (const unit of ukUnits) {
      const unitFeats = geo.features.filter(f => f.properties.admin === 'United Kingdom' && f.properties.geonunit === unit);
      if (unitFeats.length > 0) {
        const merged = unionFeatures(unitFeats, 0.012);
        addEntry(unit, unit, 'United Kingdom', 'GBR', merged, [unit]);
      }
    }

    // 3. France, Italy, Spain: Merge by region (Metropolitan regions/autonomous communities)
    const regionCountries = [
      { admin: 'France', iso3: 'FRA', tol: 0.012 },
      { admin: 'Italy', iso3: 'ITA', tol: 0.012 },
      { admin: 'Spain', iso3: 'ESP', tol: 0.012 }
    ];
    for (const rc of regionCountries) {
      const feats = geo.features.filter(f => f.properties.admin === rc.admin && f.properties.region);
      const byRegion = {};
      for (const f of feats) {
        const reg = f.properties.region;
        if (!byRegion[reg]) byRegion[reg] = [];
        byRegion[reg].push(f);
      }
      for (const [regName, rFeats] of Object.entries(byRegion)) {
        const merged = unionFeatures(rFeats, rc.tol);
        const aliases = [regName];
        const low = regName.toLowerCase();
        if (low.includes('île-de-france') || low.includes('ile-de-france')) aliases.push('ile de france', 'ile-de-france', 'paris region');
        if (low.includes('provence')) aliases.push('provence', 'paca', 'cote dazur');
        if (low.includes('cataluña') || low.includes('catalonia') || low.includes('catalunya')) aliases.push('catalonia', 'cataluna', 'catalunya');
        if (low.includes('andalucía') || low.includes('andalusia')) aliases.push('andalusia', 'andalucia');
        if (low.includes('lombardia') || low.includes('lombardy')) aliases.push('lombardy', 'lombardia');
        if (low.includes('toscana') || low.includes('tuscany')) aliases.push('tuscany', 'toscana');
        if (low.includes('sicilia') || low.includes('sicily')) aliases.push('sicily', 'sicilia');
        addEntry(regName, regName, rc.admin, rc.iso3, merged, aliases);
      }
      const keyProvinces = ['Paris', 'Madrid', 'Barcelona', 'Roma', 'Milano', 'Venezia', 'Napoli', 'Sevilla', 'Valencia'];
      for (const kp of keyProvinces) {
        const pf = geo.features.find(f => f.properties.admin === rc.admin && (f.properties.name === kp || f.properties.name_en === kp));
        if (pf) {
          const enName = pf.properties.name_en || pf.properties.name;
          const geom = simplifyGeom(pf.geometry, 0.008, 0.0005);
          addEntry(enName, enName, rc.admin, rc.iso3, geom, [pf.properties.name, enName]);
        }
      }
    }

    // 4. Sri Lanka: Districts (Colombo, Kandy, Galle, Jaffna, Hambantota, Trincomalee, etc.)
    const lkaFeats = geo.features.filter(f => f.properties.admin === 'Sri Lanka');
    for (const f of lkaFeats) {
      const p = f.properties;
      const enName = p.name_en || p.woe_name || p.name;
      const geom = simplifyGeom(f.geometry, 0.006, 0.0005);
      addEntry(enName, enName, 'Sri Lanka', 'LKA', geom, [p.name, enName, p.gn_name]);
    }

    // 5. Russia: Major Federal Subjects
    const rusFeats = geo.features.filter(f => f.properties.admin === 'Russia');
    const keyRus = ['Moskva', 'Moscow', 'City of St. Petersburg', 'Tatarstan', 'Krasnodar', 'Sakha', 'Kamchatka', 'Primor\'ye', 'Kaliningrad', 'Murmansk', 'Sverdlovsk', 'Novosibirsk', 'Irkutsk', 'Dagestan', 'Chechnya'];
    for (const f of rusFeats) {
      const p = f.properties;
      const name = p.name_en || p.woe_name || p.name || '';
      if (keyRus.some(k => name.toLowerCase().includes(k.toLowerCase()) || (p.name || '').toLowerCase().includes(k.toLowerCase()))) {
        const geom = simplifyGeom(f.geometry, 0.025, 0.02);
        const clean = name === 'Moskva' ? 'Moscow' : name;
        addEntry(clean, clean, 'Russia', 'RUS', geom, [p.name, name, clean]);
      }
    }

    const outPath = path.join(__dirname, '../src/data/worldSubdivisionsGeo.json');
    const jsonStr = JSON.stringify(out);
    fs.writeFileSync(outPath, jsonStr);
    console.log('Wrote', Object.keys(out).length, 'subdivisions to', outPath, 'Size:', (jsonStr.length / 1024).toFixed(1), 'KB');
  });
});
