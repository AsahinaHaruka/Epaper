/**
 * Shared 3-color artwork scenes for the "今日无待办" E-Paper panel.
 *
 * Used by BOTH:
 *   1. tools/generate_no_task_art.js  (Node.js headless rasterizer -> include/no_task_art.h)
 *   2. tools/no_task_preview.html     (Browser interactive simulator)
 *
 * Coordinate space for every art function: 192 x 136 px (local 0..192, 0..136).
 * Color palette: pure white (#ffffff), black/grey ink (#181818 / rgba), vermilion red (#d92626).
 */
(function (root, factory) {
  const exported = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = exported;
  }
  root.NoTaskScenes = exported;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const ART_W = 192;
  const ART_H = 136;

  const STYLES = [
    {
      id: 'inkScroll',
      cname: 'kStyleInkScroll',
      title: '水墨诗境 · 烟雨长卷',
      desc: '宋画平远山水格局，远山淡墨云岚采用三色抖动渐变，搭配乌篷船、红灯孤亭、红伞过桥、寒梅、飞鹤与朱砂方章。',
    },
    {
      id: 'deskLife',
      cname: 'kStyleDeskLife',
      title: '案头清供 · 书房静物',
      desc: '窗边书桌日常静物：晒太阳打盹的墨猫、夜读烛火、青烟茶盏、风铃听雨、红泥小炉烤橘、朱砂沙漏与文房四宝。',
    },
    {
      id: 'moonWindow',
      cname: 'kStyleMoonWindow',
      title: '园林借景 · 月洞花窗',
      desc: '苏州园林双环月洞窗借景，框内风月山川，框外竹影、红梅、灯笼流苏与飞鹤破框而出，配朱红竖线与胶囊小签。',
    },
    {
      id: 'woodblock',
      cname: 'kStyleWoodblock',
      title: '东方瑞象 · 套色木刻版画',
      desc: '藏书票双框套色版画语言，将九类天气凝练为松鹤乘日、星月玉兔、清风纸鸢、雨戏红鲤、雪林白鹿等东方意象。',
    },
  ];

  const WEATHERS = [
    { id: 'clear',      cname: 'kWeatherClear',      name: '晴 · 白昼', codes: '100',                 temp: [14, 24], text: '晴' },
    { id: 'clearNight', cname: 'kWeatherClearNight', name: '晴 · 月夜', codes: '150',                 temp: [11, 20], text: '晴夜' },
    { id: 'cloudy',     cname: 'kWeatherCloudy',     name: '多云/少云', codes: '101-103, 151-153',    temp: [13, 22], text: '多云' },
    { id: 'overcast',   cname: 'kWeatherOvercast',   name: '阴天',      codes: '104',                 temp: [12, 18], text: '阴' },
    { id: 'rain',       cname: 'kWeatherRain',       name: '雨天',      codes: '300-301, 305-318, 399', temp: [10, 16], text: '小雨' },
    { id: 'thunder',    cname: 'kWeatherThunder',    name: '雷阵雨',    codes: '302-304, 310-313',    temp: [15, 23], text: '雷阵雨' },
    { id: 'snow',       cname: 'kWeatherSnow',       name: '飘雪',      codes: '350-351, 400-499',    temp: [-4, 2],  text: '中雪' },
    { id: 'fog',        cname: 'kWeatherFog',        name: '雾 / 霾',   codes: '500-502, 509-510',    temp: [9, 15],  text: '薄雾' },
    { id: 'sand',       cname: 'kWeatherSand',       name: '风沙',      codes: '503-508, 511-515',    temp: [12, 21], text: '扬沙' },
  ];

  // Keep every subtitle <= 9 CJK chars (or 4+4 couplets for woodblock)
  // so C++ u8g2Fonts text never clips or collides with the artwork.
  const COPY = {
    inkScroll: {
      clear:      { badge: '晴', sub: '日暖风轻，且自清闲' },
      clearNight: { badge: '夜', sub: '月白灯暖，安然好眠' },
      cloudy:     { badge: '云', sub: '云卷云舒，浮生半日' },
      overcast:   { badge: '静', sub: '烟波微沉，静坐听风' },
      rain:       { badge: '雨', sub: '杏花微雨，正好小憩' },
      thunder:    { badge: '雷', sub: '窗外雷动，室内安然' },
      snow:       { badge: '雪', sub: '寒梅映雪，万物静谧' },
      fog:        { badge: '雾', sub: '山色空蒙，慢度时光' },
      sand:       { badge: '沙', sub: '大漠风起，安心居室' },
    },
    deskLife: {
      clear:      { badge: '晴窗猫眠', sub: '日暖猫眠，诸事皆空' },
      clearNight: { badge: '挑灯夜读', sub: '灯火可亲，安然入梦' },
      cloudy:     { badge: '清茶半盏', sub: '偷得浮生，饮茶半盏' },
      overcast:   { badge: '一炉沉香', sub: '天色微沉，焚香静坐' },
      rain:       { badge: '风铃听雨', sub: '窗外细雨，听风放空' },
      thunder:    { badge: '热饮避雨', sub: '风雨窗外，安稳手边' },
      snow:       { badge: '红泥小炉', sub: '围炉煮茶，雪落无声' },
      fog:        { badge: '沙漏慢时', sub: '雾色朦胧，静候云开' },
      sand:       { badge: '闭窗文房', sub: '风沙漫卷，静墨修心' },
    },
    moonWindow: {
      clear:      { badge: '晴 · 宜放空', sub: '阳光正好，轻松一下' },
      clearNight: { badge: '夜 · 宜好眠', sub: '月色温柔，万籁俱寂' },
      cloudy:     { badge: '云 · 宜漫步', sub: '云淡风轻，悠闲一天' },
      overcast:   { badge: '阴 · 宜品茗', sub: '庭院深深，慢享时光' },
      rain:       { badge: '雨 · 宜听檐', sub: '雨打新荷，正好小憩' },
      thunder:    { badge: '雷 · 宜安居', sub: '檐外雷急，室内心安' },
      snow:       { badge: '雪 · 宜煮茶', sub: '疏影横斜，暗香浮动' },
      fog:        { badge: '雾 · 宜静心', sub: '云海苍茫，不疾不徐' },
      sand:       { badge: '沙 · 宜闭户', sub: '关窗静坐，静待清风' },
    },
    woodblock: {
      clear:      { badge: '松鹤乘日', sub1: '晴空万里', sub2: '自在如风' },
      clearNight: { badge: '星月玉兔', sub1: '星河低垂', sub2: '今夜无事' },
      cloudy:     { badge: '清风纸鸢', sub1: '云淡风轻', sub2: '乘兴而游' },
      overcast:   { badge: '孤亭静水', sub1: '云厚天低', sub2: '心如止水' },
      rain:       { badge: '雨戏红鲤', sub1: '细雨生波', sub2: '鱼戏莲间' },
      thunder:    { badge: '云雷破晓', sub1: '雷霆万钧', sub2: '一室生春' },
      snow:       { badge: '雪林白鹿', sub1: '林深见鹿', sub2: '雪落无尘' },
      fog:        { badge: '蓬莱云海', sub1: '雾锁青山', sub2: '神游物外' },
      sand:       { badge: '长河落日', sub1: '大漠孤烟', sub2: '静待风止' },
    },
  };

  // ==========================================================================
  // Shared Painting Helpers (192 x 148 coordinate space)
  // ==========================================================================
  function softMountain(ctx, points, baseY, topShade, botShade) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(points[0][0], baseY);
    for (let i = 0; i < points.length; i++) {
      const p = points[i];
      if (i === 0) {
        ctx.lineTo(p[0], p[1]);
      } else {
        const prev = points[i - 1];
        const mx = (prev[0] + p[0]) / 2;
        const my = (prev[1] + p[1]) / 2;
        ctx.quadraticCurveTo(prev[0], prev[1], mx, my);
        if (i === points.length - 1) ctx.lineTo(p[0], p[1]);
      }
    }
    ctx.lineTo(points[points.length - 1][0], baseY);
    ctx.closePath();
    const minY = Math.min(...points.map(p => p[1]));
    const grad = ctx.createLinearGradient(0, minY, 0, baseY);
    grad.addColorStop(0, topShade);
    grad.addColorStop(0.75, botShade);
    grad.addColorStop(1, '#ffffff');
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.restore();
  }

  function drawInkBird(ctx, x, y, s) {
    s = s || 1;
    ctx.save();
    ctx.strokeStyle = '#181818';
    ctx.lineWidth = 1.5 * s;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 6 * s, y + 1 * s);
    ctx.quadraticCurveTo(x - 2.5 * s, y - 3 * s, x, y);
    ctx.quadraticCurveTo(x + 2.5 * s, y - 3 * s, x + 6 * s, y + 1 * s);
    ctx.stroke();
    ctx.restore();
  }

  function drawBoat(ctx, x, y, scale, withLantern, withFisher) {
    scale = scale || 1;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.fillStyle = '#181818';
    ctx.beginPath();
    ctx.moveTo(-22, 0);
    ctx.quadraticCurveTo(0, 6, 24, -1);
    ctx.lineTo(18, 5);
    ctx.quadraticCurveTo(0, 8, -16, 4);
    ctx.closePath();
    ctx.fill();

    if (withFisher) {
      ctx.fillStyle = '#181818';
      ctx.beginPath();
      ctx.moveTo(-7, -9);
      ctx.lineTo(0, -14);
      ctx.lineTo(7, -9);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#d92626';
      ctx.beginPath();
      ctx.moveTo(-5, -8.5);
      ctx.lineTo(4, -8.5);
      ctx.lineTo(6, 1);
      ctx.lineTo(-6, 1);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#181818';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(3, -5);
      ctx.quadraticCurveTo(18, -15, 29, -12);
      ctx.stroke();
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(29, -12);
      ctx.lineTo(29, 8);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#242424';
      ctx.beginPath();
      ctx.moveTo(-10, 1);
      ctx.quadraticCurveTo(-2, -11, 8, 0);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(-5, -4); ctx.lineTo(-4, 1);
      ctx.moveTo(0, -5);  ctx.lineTo(1, 1);
      ctx.stroke();
      if (withLantern) {
        ctx.fillStyle = '#d92626';
        ctx.beginPath();
        ctx.arc(10, -2, 2.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = '#181818';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(-14, -4);
      ctx.lineTo(-24, 6);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawPavilion(ctx, x, y, scale, withRedLantern) {
    scale = scale || 1;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.fillStyle = '#181818';
    ctx.beginPath();
    ctx.moveTo(0, -28);
    ctx.quadraticCurveTo(6, -20, 18, -18);
    ctx.quadraticCurveTo(10, -15, 13, -15);
    ctx.lineTo(-13, -15);
    ctx.quadraticCurveTo(-10, -15, -18, -18);
    ctx.quadraticCurveTo(-6, -20, 0, -28);
    ctx.fill();
    ctx.fillRect(-9, -15, 2, 15);
    ctx.fillRect(7, -15, 2, 15);
    ctx.fillRect(-13, -1, 26, 2.5);
    ctx.fillRect(-1, -32, 2, 5);
    if (withRedLantern) {
      ctx.strokeStyle = '#181818';
      ctx.lineWidth = 0.9;
      ctx.beginPath(); ctx.moveTo(0, -15); ctx.lineTo(0, -11); ctx.stroke();
      ctx.fillStyle = '#d92626';
      ctx.beginPath();
      ctx.ellipse(0, -8.5, 3.2, 4.2, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawPlumBlossom(ctx, x, y, r) {
    r = r || 5;
    ctx.save();
    ctx.fillStyle = '#d92626';
    for (let i = 0; i < 5; i++) {
      const a = (i * Math.PI * 2) / 5 - Math.PI / 2;
      ctx.beginPath();
      ctx.arc(x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, r * 0.48, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(x, y, r * 0.24, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawWaterRipples(ctx, x, y, w, count, redHint) {
    count = count || 5;
    ctx.save();
    for (let i = 0; i < count; i++) {
      const ry = y + i * 4.5;
      const rw = w * (1 - i * 0.14);
      const rx = x + Math.sin(i * 2.1) * 8;
      ctx.strokeStyle = (redHint && i < 2) ? '#d92626' : `rgba(30,30,30,${0.65 - i * 0.1})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(rx - rw / 2, ry);
      ctx.lineTo(rx + rw / 2, ry);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawPineBranch(ctx, x, y, dir, scale) {
    dir = dir || 1;
    scale = scale || 1;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(dir * scale, scale);
    ctx.strokeStyle = '#181818';
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(22, 8, 42, -2);
    ctx.quadraticCurveTo(54, -8, 64, -4);
    ctx.stroke();
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(20, 4); ctx.lineTo(30, 14);
    ctx.moveTo(38, 0); ctx.lineTo(48, -11);
    ctx.stroke();
    const clusters = [[28, 12, 13], [46, -11, 14], [62, -4, 12], [18, -3, 10]];
    ctx.lineWidth = 1.2;
    for (const [cx, cy, rad] of clusters) {
      for (let a = -Math.PI * 0.92; a <= -Math.PI * 0.08; a += 0.24) {
        ctx.beginPath();
        ctx.moveTo(cx, cy + 2);
        ctx.lineTo(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad * 0.72);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawBambooLeaf(ctx, x, y, angle, len) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.fillStyle = '#181818';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(len * 0.45, -3.2, len, 0);
    ctx.quadraticCurveTo(len * 0.45, 2.2, 0, 0);
    ctx.fill();
    ctx.restore();
  }

  function drawBambooStalk(ctx, x, y, h, lean, leaves) {
    lean = lean === undefined ? 4 : lean;
    leaves = leaves === undefined ? true : leaves;
    ctx.save();
    ctx.strokeStyle = '#181818';
    ctx.lineWidth = 2.6;
    const segs = 4;
    for (let i = 0; i < segs; i++) {
      const t0 = i / segs, t1 = (i + 1) / segs;
      const x0 = x + lean * t0 * t0, y0 = y - h * t0;
      const x1 = x + lean * t1 * t1, y1 = y - h * t1;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1 + 1.5);
      ctx.stroke();
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(x1 - 3, y1 + 1);
      ctx.lineTo(x1 + 3, y1 + 1);
      ctx.stroke();
      ctx.lineWidth = 2.4 - i * 0.3;
      if (leaves && i >= 1) {
        drawBambooLeaf(ctx, x1, y1, (i % 2 === 0 ? 1 : -1) * 0.5, 16 - i * 1.5);
        drawBambooLeaf(ctx, x1, y1, (i % 2 === 0 ? 1 : -1) * 0.95, 13 - i);
      }
    }
    ctx.restore();
  }

  function drawSnowflake(ctx, x, y, r, color) {
    ctx.save();
    ctx.strokeStyle = color || '#181818';
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 3; i++) {
      const a = (i * Math.PI) / 3;
      ctx.beginPath();
      ctx.moveTo(x - Math.cos(a) * r, y - Math.sin(a) * r);
      ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawInkCloud(ctx, x, y, w, h, shade) {
    ctx.save();
    ctx.fillStyle = shade || 'rgba(70,70,70,0.45)';
    ctx.beginPath();
    ctx.moveTo(x - w * 0.5, y);
    ctx.bezierCurveTo(x - w * 0.45, y - h * 0.9, x - w * 0.15, y - h * 1.1, x, y - h * 0.65);
    ctx.bezierCurveTo(x + w * 0.18, y - h * 1.25, x + w * 0.48, y - h * 0.8, x + w * 0.5, y);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawKoi(ctx, kx, ky, rot, scale) {
    ctx.save();
    ctx.translate(kx, ky);
    ctx.rotate(rot);
    ctx.scale(scale, scale);
    ctx.fillStyle = '#d92626';
    ctx.beginPath();
    ctx.moveTo(22, 0);
    ctx.bezierCurveTo(14, -12, -8, -10, -20, 0);
    ctx.bezierCurveTo(-8, 10, 14, 12, 22, 0);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-18, 0);
    ctx.quadraticCurveTo(-30, -10, -34, -4);
    ctx.quadraticCurveTo(-26, 0, -34, 8);
    ctx.quadraticCurveTo(-24, 8, -18, 0);
    ctx.fill();
    ctx.beginPath(); ctx.ellipse(6, -10, 8, 3.5, -0.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(6, 10, 8, 3.5, 0.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#181818';
    ctx.beginPath(); ctx.arc(14, -3, 1.8, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(2, 0, 5, 2.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // ==========================================================================
  // STYLE 0: 水墨诗境 · 烟雨长卷 (inkScroll, 192 x 136)
  // ==========================================================================
  function drawInkScrollArt(ctx, weather) {
    const waterY = 104;
    switch (weather) {
      case 'clear': {
        softMountain(ctx, [[4, 92], [38, 50], [76, 72], [116, 36], [156, 76], [186, 62]], waterY, '#848484', '#e8e8e8');
        softMountain(ctx, [[2, 99], [32, 72], [68, 86], [104, 66], [146, 94], [176, 102]], waterY + 2, '#3a3a3a', '#c8c8c8');
        ctx.fillStyle = '#d92626';
        ctx.beginPath(); ctx.arc(64, 32, 13, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.8)';
        ctx.beginPath(); ctx.ellipse(94, 86, 68, 6.5, 0, 0, Math.PI * 2); ctx.fill();
        drawBoat(ctx, 108, 108, 0.94);
        drawWaterRipples(ctx, 108, 117, 48, 3);
        drawWaterRipples(ctx, 44, 113, 30, 2);
        drawInkBird(ctx, 134, 26, 0.92);
        drawInkBird(ctx, 148, 20, 0.70);
        drawInkBird(ctx, 124, 36, 0.64);
        break;
      }
      case 'clearNight': {
        softMountain(ctx, [[4, 98], [46, 54], [88, 80], [130, 48], [174, 90]], waterY, '#2e2e2e', '#bebebe');
        ctx.fillStyle = '#181818';
        ctx.beginPath();
        ctx.moveTo(6, 118); ctx.quadraticCurveTo(36, 92, 72, 108); ctx.lineTo(72, 122); ctx.lineTo(6, 122);
        ctx.closePath();
        ctx.fill();
        drawPavilion(ctx, 38, 95, 1.0, true);
        ctx.fillStyle = '#181818';
        ctx.beginPath(); ctx.arc(118, 28, 11.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(123, 25, 10, 0, Math.PI * 2); ctx.fill();
        [[86, 20], [148, 17], [156, 34], [72, 38]].forEach(([sx, sy]) => {
          ctx.fillStyle = '#181818';
          ctx.beginPath(); ctx.arc(sx, sy, 1.5, 0, Math.PI * 2); ctx.fill();
        });
        drawWaterRipples(ctx, 38, 114, 24, 3, true);
        drawWaterRipples(ctx, 118, 112, 44, 3, false);
        break;
      }
      case 'cloudy': {
        softMountain(ctx, [[6, 98], [50, 48], [96, 76], [142, 44], [182, 92]], waterY + 4, '#6a6a6a', '#dedede');
        ctx.fillStyle = '#d92626';
        ctx.beginPath(); ctx.arc(102, 36, 12.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.ellipse(98, 47, 44, 9.5, 0, 0, Math.PI * 2); ctx.fill();
        drawInkCloud(ctx, 104, 50, 72, 17, 'rgba(95,95,95,0.42)');
        ctx.fillStyle = 'rgba(255,255,255,0.85)';
        ctx.beginPath(); ctx.ellipse(78, 76, 54, 7.5, -0.05, 0, Math.PI * 2); ctx.fill();
        drawPineBranch(ctx, 2, 26, 1, 0.88);
        drawWaterRipples(ctx, 98, 112, 58, 3);
        break;
      }
      case 'overcast': {
        softMountain(ctx, [[2, 90], [38, 42], [84, 68], [130, 34], [176, 72]], waterY, '#525252', '#cccccc');
        drawInkCloud(ctx, 64, 32, 82, 19, 'rgba(80,80,80,0.45)');
        drawInkCloud(ctx, 136, 38, 74, 17, 'rgba(100,100,100,0.38)');
        drawBoat(ctx, 86, 108, 1.0, false, true);
        drawWaterRipples(ctx, 88, 118, 64, 3);
        break;
      }
      case 'rain': {
        softMountain(ctx, [[4, 96], [52, 50], [108, 74], [164, 48]], waterY, '#929292', '#e8e8e8');
        ctx.strokeStyle = '#181818';
        ctx.lineWidth = 4.2;
        ctx.beginPath();
        ctx.moveTo(18, 104);
        ctx.quadraticCurveTo(80, 70, 142, 104);
        ctx.stroke();
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(22, 98);
        ctx.quadraticCurveTo(80, 65, 138, 98);
        ctx.stroke();
        const ux = 80, uy = 70;
        ctx.fillStyle = '#181818';
        ctx.fillRect(ux - 2.5, uy - 2, 5, 15);
        ctx.fillStyle = '#d92626';
        ctx.beginPath();
        ctx.moveTo(ux - 15, uy - 5);
        ctx.quadraticCurveTo(ux, uy - 17, ux + 15, uy - 5);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#181818';
        ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(ux, uy - 13); ctx.lineTo(ux, uy + 4); ctx.stroke();
        ctx.strokeStyle = '#333333';
        ctx.lineWidth = 1.1;
        for (let i = 0; i < 6; i++) {
          ctx.beginPath();
          ctx.moveTo(8 + i * 7, 8);
          ctx.quadraticCurveTo(4 + i * 7, 34 + (i % 3) * 7, 10 + i * 6, 56 + (i % 2) * 12);
          ctx.stroke();
        }
        ctx.strokeStyle = 'rgba(40,40,40,0.6)';
        ctx.lineWidth = 1;
        for (let i = 0; i < 20; i++) {
          const rx = 18 + (i * 19) % 145;
          const ry = 12 + ((i * 29) % 74);
          ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 6, ry + 13); ctx.stroke();
        }
        [[50, 114, 12], [110, 118, 16], [142, 112, 10]].forEach(([cx, cy, rw]) => {
          ctx.strokeStyle = '#333333'; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.ellipse(cx, cy, rw, rw * 0.25, 0, 0, Math.PI * 2); ctx.stroke();
        });
        break;
      }
      case 'thunder': {
        drawInkCloud(ctx, 56, 32, 96, 26, 'rgba(30,30,30,0.82)');
        drawInkCloud(ctx, 120, 36, 88, 24, 'rgba(50,50,50,0.72)');
        softMountain(ctx, [[4, 104], [44, 66], [92, 84], [138, 56], [176, 104]], waterY + 6, '#333333', '#b8b8b8');
        const px = 138, py = 58;
        ctx.fillStyle = '#181818';
        for (let t = 0; t < 4; t++) {
          const tw = 15 - t * 2.8;
          ctx.fillRect(px - tw / 2, py - t * 5.5 - 3, tw, 2.3);
          ctx.fillRect(px - tw * 0.3, py - t * 5.5 - 5.5, tw * 0.6, 3.2);
        }
        ctx.strokeStyle = '#d92626';
        ctx.lineWidth = 3.0;
        ctx.lineJoin = 'miter';
        ctx.beginPath();
        ctx.moveTo(86, 22);
        ctx.lineTo(68, 50);
        ctx.lineTo(82, 50);
        ctx.lineTo(60, 88);
        ctx.stroke();
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(72, 66);
        ctx.lineTo(84, 78);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(20,20,20,0.75)';
        ctx.lineWidth = 1.1;
        for (let i = 0; i < 22; i++) {
          const rx = 14 + (i * 17) % 150;
          const ry = 34 + ((i * 23) % 72);
          ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 8, ry + 15); ctx.stroke();
        }
        break;
      }
      case 'snow': {
        softMountain(ctx, [[4, 114], [46, 82], [100, 96], [150, 74], [186, 114]], 124, '#b8b8b8', '#ffffff');
        ctx.strokeStyle = '#181818';
        ctx.lineWidth = 4.2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(4, 116);
        ctx.bezierCurveTo(26, 90, 32, 62, 68, 54);
        ctx.bezierCurveTo(96, 48, 122, 38, 150, 22);
        ctx.stroke();
        ctx.lineWidth = 2.3;
        ctx.beginPath();
        ctx.moveTo(42, 68); ctx.quadraticCurveTo(64, 78, 92, 74);
        ctx.moveTo(90, 48); ctx.quadraticCurveTo(112, 60, 138, 56);
        ctx.moveTo(68, 54); ctx.quadraticCurveTo(78, 30, 96, 20);
        ctx.stroke();
        [[68, 52, 6.2], [96, 22, 5.2], [126, 32, 5.8], [146, 22, 4.2], [86, 74, 5.2], [124, 56, 4.8], [46, 62, 4.2]].forEach(([bx, by, br]) => {
          drawPlumBlossom(ctx, bx, by, br);
        });
        [[22, 22, 3.8], [54, 18, 2.8], [156, 44, 3.8], [114, 88, 2.8], [32, 50, 2.5], [144, 78, 3.2]].forEach(([sx, sy, sr]) => {
          drawSnowflake(ctx, sx, sy, sr, '#444444');
        });
        break;
      }
      case 'fog': {
        softMountain(ctx, [[12, 72], [52, 32], [88, 60], [124, 26], [160, 66]], 78, '#777777', '#ffffff');
        for (let i = 0; i < 6; i++) {
          ctx.fillStyle = `rgba(110,110,110,${0.15 + (i % 2) * 0.08})`;
          ctx.beginPath();
          ctx.ellipse(34 + i * 24, 78 + (i % 3) * 12, 38, 6, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        drawPavilion(ctx, 50, 62, 0.72, false);
        const cx = 128, cy = 52;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.fillStyle = '#181818';
        ctx.beginPath();
        ctx.moveTo(-4, 0); ctx.quadraticCurveTo(-18, -18, -32, -8); ctx.quadraticCurveTo(-16, -2, -4, 4); ctx.fill();
        ctx.beginPath();
        ctx.moveTo(2, -2); ctx.quadraticCurveTo(-4, -22, 12, -20); ctx.quadraticCurveTo(8, -10, 6, 0); ctx.fill();
        ctx.strokeStyle = '#181818'; ctx.lineWidth = 2.1;
        ctx.beginPath(); ctx.moveTo(-8, 4); ctx.quadraticCurveTo(6, 4, 22, -4); ctx.stroke();
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(-8, 4); ctx.lineTo(-26, 10); ctx.stroke();
        ctx.fillStyle = '#d92626';
        ctx.beginPath(); ctx.arc(20, -5.5, 2.4, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        break;
      }
      case 'sand': {
        ctx.fillStyle = '#d92626';
        ctx.beginPath(); ctx.arc(50, 44, 19, 0, Math.PI * 2); ctx.fill();
        softMountain(ctx, [[2, 82], [52, 60], [108, 80], [168, 68]], 114, '#888888', '#e5e5e5');
        softMountain(ctx, [[4, 104], [68, 78], [134, 96], [178, 84]], 124, '#3c3c3c', '#cfcfcf');
        [72, 92, 112].forEach((cx, idx) => {
          const cy = 83 + idx * 3;
          ctx.fillStyle = '#181818';
          ctx.beginPath();
          ctx.arc(cx, cy - 4, 4.2, Math.PI, 0);
          ctx.fill();
          ctx.fillRect(cx - 4.5, cy - 4, 9, 3.8);
          ctx.fillRect(cx - 3.8, cy, 1.5, 5.5);
          ctx.fillRect(cx + 2.2, cy, 1.5, 5.5);
          ctx.strokeStyle = '#181818'; ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.moveTo(cx + 4.5, cy - 2); ctx.lineTo(cx + 8.5, cy - 6.5); ctx.lineTo(cx + 11.5, cy - 6.5); ctx.stroke();
        });
        ctx.strokeStyle = 'rgba(217,38,38,0.68)';
        ctx.lineWidth = 1.1;
        for (let i = 0; i < 6; i++) {
          ctx.beginPath();
          ctx.moveTo(86 + i * 11, 22 + i * 7.5);
          ctx.quadraticCurveTo(114 + i * 10, 18 + i * 7.5, 140 + i * 8, 23 + i * 7.5);
          ctx.stroke();
        }
        break;
      }
    }

    // Smooth horizontal white-mist fade so right margin (184..192) is 100% pure white
    const fade = ctx.createLinearGradient(148, 0, 184, 0);
    fade.addColorStop(0, 'rgba(255,255,255,0)');
    fade.addColorStop(0.75, 'rgba(255,255,255,0.92)');
    fade.addColorStop(1, '#ffffff');
    ctx.fillStyle = fade;
    ctx.fillRect(148, 0, 36, ART_H);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(184, 0, ART_W - 184, ART_H);
  }

  // ==========================================================================
  // STYLE 1: 案头清供 · 书房静物 (deskLife, 192 x 136)
  // Grounded at y = 124 (leaving 12px below for dangling cat tail / bookmark)
  // ==========================================================================
  function drawDeskLifeArt(ctx, weather) {
    const deskY = 124;
    ctx.strokeStyle = '#181818';
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(4, deskY); ctx.lineTo(166, deskY); ctx.stroke();

    switch (weather) {
      case 'clear': {
        ctx.fillStyle = 'rgba(170,170,170,0.22)';
        ctx.beginPath();
        ctx.moveTo(16, 10); ctx.lineTo(106, 10); ctx.lineTo(140, deskY); ctx.lineTo(22, deskY);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#444444'; ctx.lineWidth = 1.8;
        ctx.strokeRect(14, 10, 86, 56);
        ctx.beginPath();
        ctx.moveTo(57, 10); ctx.lineTo(57, 66);
        ctx.moveTo(14, 38); ctx.lineTo(100, 38);
        ctx.stroke();

        const cx = 76, cy = deskY - 11;
        ctx.fillStyle = '#181818';
        ctx.beginPath();
        ctx.ellipse(cx, cy, 27, 15, 0, Math.PI, 0);
        ctx.lineTo(cx + 27, cy + 11);
        ctx.lineTo(cx - 27, cy + 11);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath(); ctx.arc(cx + 19, cy + 2, 11.5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath();
        ctx.moveTo(cx + 12, cy - 6); ctx.lineTo(cx + 15, cy - 16); ctx.lineTo(cx + 20, cy - 7);
        ctx.moveTo(cx + 22, cy - 7); ctx.lineTo(cx + 27, cy - 15); ctx.lineTo(cx + 29, cy - 4);
        ctx.fill();
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.arc(cx + 16, cy + 2, 2.5, 0.2, Math.PI - 0.2); ctx.stroke();
        ctx.beginPath(); ctx.arc(cx + 23, cy + 2, 2.5, 0.2, Math.PI - 0.2); ctx.stroke();
        ctx.strokeStyle = '#181818'; ctx.lineWidth = 4.0; ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(cx - 22, cy + 9);
        ctx.bezierCurveTo(cx - 33, cy + 12, cx - 26, cy + 18, cx - 35, cy + 20);
        ctx.stroke();

        ctx.fillStyle = '#d92626';
        ctx.beginPath(); ctx.arc(128, deskY - 9, 9.2, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.1;
        ctx.beginPath(); ctx.arc(128, deskY - 9, 6, 0.5, 2.5); ctx.stroke();
        ctx.beginPath(); ctx.arc(128, deskY - 9, 4, 3.2, 5.4); ctx.stroke();
        ctx.strokeStyle = '#d92626'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(136, deskY - 4); ctx.quadraticCurveTo(150, deskY + 4, 162, deskY - 2); ctx.stroke();
        break;
      }
      case 'clearNight': {
        ctx.strokeStyle = '#333333'; ctx.lineWidth = 1.6;
        ctx.strokeRect(18, 12, 56, 48);
        ctx.fillStyle = '#181818';
        ctx.fillRect(20, 14, 52, 44);
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(44, 35, 9.2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#181818';
        ctx.beginPath(); ctx.arc(48, 32, 8.2, 0, Math.PI * 2); ctx.fill();
        [[28, 24], [60, 22], [30, 50]].forEach(([sx, sy]) => {
          ctx.fillStyle = '#ffffff'; ctx.fillRect(sx, sy, 2, 2);
        });

        ctx.fillStyle = '#181818';
        ctx.fillRect(24, deskY - 10, 58, 10);
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1;
        ctx.strokeRect(26, deskY - 8, 54, 6);
        ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#181818'; ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(28, deskY - 10); ctx.quadraticCurveTo(53, deskY - 20, 53, deskY - 10);
        ctx.quadraticCurveTo(78, deskY - 20, 82, deskY - 10); ctx.stroke();
        ctx.fillStyle = '#d92626';
        ctx.beginPath();
        ctx.moveTo(53, deskY - 12); ctx.lineTo(58, deskY + 9); ctx.lineTo(55, deskY + 6); ctx.lineTo(51, deskY + 9); ctx.closePath();
        ctx.fill();

        const fx = 118, fy = 70;
        const g = ctx.createRadialGradient(fx, fy, 3, fx, fy, 25);
        g.addColorStop(0, 'rgba(220,38,38,0.88)');
        g.addColorStop(0.5, 'rgba(220,38,38,0.28)');
        g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(fx, fy, 25, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#d92626';
        ctx.beginPath();
        ctx.moveTo(fx, fy - 11); ctx.quadraticCurveTo(fx + 6.5, fy, fx, fy + 6);
        ctx.quadraticCurveTo(fx - 6.5, fy, fx, fy - 11); ctx.fill();
        ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#181818'; ctx.lineWidth = 1.8;
        ctx.fillRect(fx - 6, fy + 8, 12, deskY - fy - 11);
        ctx.strokeRect(fx - 6, fy + 8, 12, deskY - fy - 11);
        ctx.fillStyle = '#181818';
        ctx.beginPath(); ctx.ellipse(fx, deskY - 3, 18, 4, 0, 0, Math.PI * 2); ctx.fill();
        break;
      }
      case 'cloudy': {
        const tx = 62, ty = deskY - 22;
        ctx.strokeStyle = '#181818'; ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.arc(tx, ty - 14, 18, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
        ctx.fillStyle = '#222222';
        ctx.beginPath(); ctx.ellipse(tx, ty + 4, 24, 18, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.22)';
        ctx.beginPath(); ctx.ellipse(tx - 8, ty, 7, 10, -0.3, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#222222'; ctx.lineWidth = 5; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(tx + 20, ty + 4); ctx.quadraticCurveTo(tx + 34, ty, tx + 36, ty - 10); ctx.stroke();
        ctx.fillStyle = '#181818';
        ctx.beginPath(); ctx.arc(tx, ty - 15, 4, 0, Math.PI * 2); ctx.fill();

        const cx = 122, cy = deskY - 10;
        ctx.fillStyle = '#d92626';
        ctx.beginPath();
        ctx.moveTo(cx - 12, cy - 8); ctx.lineTo(cx + 12, cy - 8);
        ctx.quadraticCurveTo(cx + 11, cy + 10, cx, cy + 10);
        ctx.quadraticCurveTo(cx - 11, cy + 10, cx - 12, cy - 8);
        ctx.fill();
        ctx.strokeStyle = '#666666'; ctx.lineWidth = 1.4;
        [[118, cy - 14, 114, 62], [125, cy - 16, 130, 56], [100, cy - 28, 96, 46]].forEach(([x0, y0, x1, y1]) => {
          ctx.beginPath(); ctx.moveTo(x0, y0); ctx.bezierCurveTo(x0 - 8, (y0 + y1) / 2, x1 + 8, (y0 + y1) / 2, x1, y1); ctx.stroke();
        });
        drawInkCloud(ctx, 106, 42, 62, 17, 'rgba(90,90,90,0.38)');
        drawInkCloud(ctx, 62, 30, 48, 13, 'rgba(110,110,110,0.3)');
        break;
      }
      case 'overcast': {
        const cx = 78, cy = deskY - 18;
        ctx.fillStyle = '#222222';
        ctx.beginPath(); ctx.ellipse(cx, cy, 22, 13, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillRect(cx - 14, cy + 8, 4, 10);
        ctx.fillRect(cx + 10, cy + 8, 4, 10);
        ctx.fillRect(cx - 2, cy + 10, 4, 8);
        ctx.strokeStyle = '#222222'; ctx.lineWidth = 2.8;
        ctx.beginPath(); ctx.arc(cx - 21, cy - 4, 6, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(cx + 21, cy - 4, 6, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = '#181818'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(cx, cy - 12); ctx.lineTo(cx + 8, cy - 30); ctx.stroke();
        ctx.fillStyle = '#d92626';
        ctx.beginPath(); ctx.arc(cx + 8.5, cy - 31, 3, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#555555'; ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(cx + 9, cy - 36);
        ctx.bezierCurveTo(cx + 26, cy - 54, cx - 12, cy - 64, cx + 16, 16);
        ctx.stroke();
        ctx.fillStyle = '#333333';
        ctx.fillRect(114, deskY - 10, 36, 10);
        ctx.fillStyle = '#d92626';
        ctx.fillRect(122, deskY - 10, 5, 10);
        break;
      }
      case 'rain': {
        ctx.fillStyle = '#181818';
        ctx.fillRect(14, 10, 132, 7);
        ctx.strokeStyle = 'rgba(70,70,70,0.45)'; ctx.lineWidth = 1;
        for (let i = 0; i < 20; i++) {
          const rx = 20 + (i * 15) % 122;
          const ry = 20 + ((i * 23) % 86);
          ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 7, ry + 13); ctx.stroke();
        }
        const bx = 82, by = 40;
        ctx.strokeStyle = '#181818'; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(bx, 17); ctx.lineTo(bx, by - 12); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.92)';
        ctx.strokeStyle = '#181818'; ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(bx, by, 14, Math.PI * 0.85, Math.PI * 0.15, false);
        ctx.lineTo(bx - 12.5, by + 6);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#d92626';
        ctx.beginPath(); ctx.arc(bx - 4, by - 2, 2.5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(bx + 3, by + 1, 2, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#181818'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(bx, by + 4); ctx.quadraticCurveTo(bx - 2, by + 16, bx - 6, by + 24); ctx.stroke();
        ctx.save();
        ctx.translate(bx - 6, by + 24);
        ctx.rotate(0.18);
        ctx.fillStyle = '#d92626';
        ctx.fillRect(-6, 0, 12, 38);
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 0.9;
        ctx.strokeRect(-4, 2, 8, 34);
        ctx.restore();
        break;
      }
      case 'thunder': {
        ctx.fillStyle = '#222222';
        ctx.fillRect(18, 12, 84, 68);
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(60, 12); ctx.lineTo(60, 80); ctx.moveTo(18, 46); ctx.lineTo(102, 46); ctx.stroke();
        ctx.strokeStyle = '#d92626'; ctx.lineWidth = 2.8;
        ctx.beginPath(); ctx.moveTo(44, 16); ctx.lineTo(34, 40); ctx.lineTo(42, 40); ctx.lineTo(32, 70); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 1;
        for (let i = 0; i < 8; i++) {
          ctx.beginPath(); ctx.moveTo(64 + i * 5, 18 + (i % 3) * 16); ctx.lineTo(58 + i * 5, 32 + (i % 3) * 16); ctx.stroke();
        }
        const mx = 118, my = deskY - 26;
        ctx.fillStyle = '#d92626';
        ctx.beginPath(); ctx.roundRect(mx - 14, my, 28, 26, [2, 2, 6, 6]); ctx.fill();
        ctx.strokeStyle = '#d92626'; ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.arc(mx + 14, my + 12, 7, -Math.PI / 2, Math.PI / 2); ctx.stroke();
        ctx.strokeStyle = '#444444'; ctx.lineWidth = 1.4;
        [mx - 6, mx + 2, mx + 8].forEach((sx, idx) => {
          ctx.beginPath();
          ctx.moveTo(sx, my - 4);
          ctx.quadraticCurveTo(sx - 5, my - 14, sx + 3, my - 25 - idx * 3);
          ctx.stroke();
        });
        break;
      }
      case 'snow': {
        const lx = 74, ly = deskY - 18;
        ctx.fillStyle = '#242424';
        ctx.beginPath();
        ctx.moveTo(lx - 22, ly - 8); ctx.lineTo(lx + 22, ly - 8);
        ctx.lineTo(lx + 18, ly + 18); ctx.lineTo(lx - 18, ly + 18); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#d92626';
        ctx.beginPath(); ctx.roundRect(lx - 10, ly - 1, 20, 12, 4); ctx.fill();
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(lx - 4, ly + 1); ctx.lineTo(lx - 4, ly + 10); ctx.moveTo(lx + 4, ly + 1); ctx.lineTo(lx + 4, ly + 10); ctx.stroke();
        ctx.fillStyle = '#181818';
        ctx.beginPath(); ctx.ellipse(lx, ly - 18, 17, 12, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#181818'; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.arc(lx, ly - 24, 14, Math.PI, 0); ctx.stroke();
        ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.moveTo(lx + 14, ly - 18); ctx.lineTo(lx + 24, ly - 25); ctx.stroke();
        ctx.strokeStyle = '#777777'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(lx + 26, ly - 28); ctx.bezierCurveTo(lx + 34, ly - 40, lx + 20, ly - 48, lx + 28, ly - 60); ctx.stroke();
        ctx.fillStyle = '#d92626';
        ctx.beginPath(); ctx.ellipse(118, deskY - 6, 9, 7, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(135, deskY - 5, 7.5, 6, 0, 0, Math.PI * 2); ctx.fill();
        [[24, 20, 4], [46, 34, 3], [26, 52, 3.5], [126, 24, 3.5], [142, 46, 2.5]].forEach(([sx, sy, sr]) => drawSnowflake(ctx, sx, sy, sr, '#555555'));
        break;
      }
      case 'fog': {
        const hx = 56, hy = 72;
        ctx.fillStyle = '#181818';
        ctx.fillRect(hx - 18, hy - 34, 36, 4);
        ctx.fillRect(hx - 18, hy + 48, 36, 4);
        ctx.fillRect(hx - 14, hy - 30, 2.5, 78);
        ctx.fillRect(hx + 11.5, hy - 30, 2.5, 78);
        ctx.strokeStyle = '#222222'; ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(hx - 11, hy - 30); ctx.quadraticCurveTo(hx - 11, hy, hx, hy + 9);
        ctx.quadraticCurveTo(hx + 11, hy, hx + 11, hy - 30);
        ctx.moveTo(hx - 11, hy + 48); ctx.quadraticCurveTo(hx - 11, hy + 18, hx, hy + 9);
        ctx.quadraticCurveTo(hx + 11, hy + 18, hx + 11, hy + 48);
        ctx.stroke();
        ctx.fillStyle = '#d92626';
        ctx.beginPath(); ctx.moveTo(hx - 8, hy - 12); ctx.lineTo(hx + 8, hy - 12); ctx.lineTo(hx, hy + 7); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(hx - 10, hy + 47); ctx.lineTo(hx + 10, hy + 47); ctx.lineTo(hx, hy + 29); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#d92626'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(hx, hy + 9); ctx.lineTo(hx, hy + 29); ctx.stroke();

        ctx.fillStyle = '#222222';
        ctx.beginPath(); ctx.moveTo(98, deskY - 14); ctx.lineTo(134, deskY - 14); ctx.lineTo(129, deskY); ctx.lineTo(103, deskY); ctx.closePath(); ctx.fill();
        drawPineBranch(ctx, 116, deskY - 14, 1, 0.45);
        drawPineBranch(ctx, 116, deskY - 24, -1, 0.38);
        for (let i = 0; i < 3; i++) {
          ctx.fillStyle = 'rgba(130,130,130,0.22)';
          ctx.beginPath(); ctx.ellipse(90 + i * 16, 22 + i * 11, 34, 4.5, 0, 0, Math.PI * 2); ctx.fill();
        }
        break;
      }
      case 'sand': {
        ctx.strokeStyle = '#444444'; ctx.lineWidth = 1.4;
        ctx.strokeRect(18, 12, 112, 50);
        for (let gx = 40; gx < 124; gx += 22) {
          ctx.beginPath(); ctx.moveTo(gx, 12); ctx.lineTo(gx, 62); ctx.stroke();
        }
        ctx.beginPath(); ctx.moveTo(18, 37); ctx.lineTo(130, 37); ctx.stroke();

        ctx.fillStyle = '#181818';
        ctx.beginPath(); ctx.roundRect(22, deskY - 18, 46, 18, 5); ctx.fill();
        ctx.fillStyle = '#555555';
        ctx.beginPath(); ctx.ellipse(40, deskY - 10, 13, 5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#181818'; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(46, deskY - 28); ctx.lineTo(106, deskY - 8); ctx.stroke();
        ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#181818'; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.arc(128, deskY - 12, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#d92626';
        ctx.beginPath(); ctx.arc(128, deskY - 12, 8.5, 0, Math.PI * 2); ctx.fill();
        break;
      }
    }
  }

  // ==========================================================================
  // STYLE 2: 园林借景 · 月洞花窗 (moonWindow, 192 x 136)
  // Moon-gate centered at (74, 68), R = 52, outer ring R = 56
  // ==========================================================================
  function drawMoonWindowArt(ctx, weather) {
    const cx = 74, cy = 68, R = 52;

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.clip();

    switch (weather) {
      case 'clear': {
        ctx.fillStyle = '#d92626';
        ctx.beginPath(); ctx.arc(cx + 15, cy - 17, 12, 0, Math.PI * 2); ctx.fill();
        softMountain(ctx, [[cx - 54, cy + 18], [cx - 20, cy - 8], [cx + 8, cy + 9], [cx + 38, cy - 13], [cx + 56, cy + 18]], cy + 32, '#7a7a7a', '#e6e6e6');
        drawPavilion(ctx, cx - 15, cy + 28, 0.84, false);
        drawWaterRipples(ctx, cx + 6, cy + 35, 60, 3);
        drawInkBird(ctx, cx - 17, cy - 20, 0.70);
        drawInkBird(ctx, cx - 6, cy - 26, 0.54);
        break;
      }
      case 'clearNight': {
        const g = ctx.createLinearGradient(0, cy - R, 0, cy + R);
        g.addColorStop(0, '#2a2a2a'); g.addColorStop(0.65, '#8c8c8c'); g.addColorStop(1, '#ffffff');
        ctx.fillStyle = g;
        ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(cx + 13, cy - 15, 12.5, 0, Math.PI * 2); ctx.fill();
        drawBambooStalk(ctx, cx - 21, cy + 54, 96, 8, true);
        drawBambooStalk(ctx, cx - 7, cy + 54, 80, -5, true);
        break;
      }
      case 'cloudy': {
        ctx.fillStyle = '#d92626';
        ctx.beginPath(); ctx.arc(cx - 11, cy - 17, 11.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.ellipse(cx - 8, cy - 8, 28, 8, 0, 0, Math.PI * 2); ctx.fill();
        drawInkCloud(ctx, cx - 6, cy - 4, 56, 16, 'rgba(85,85,85,0.48)');
        drawInkCloud(ctx, cx + 20, cy + 8, 46, 13, 'rgba(110,110,110,0.35)');
        softMountain(ctx, [[cx - 54, cy + 36], [cx - 13, cy + 11], [cx + 26, cy + 26], [cx + 54, cy + 15]], cy + 52, '#555555', '#dcdcdc');
        drawBoat(ctx, cx + 10, cy + 35, 0.72);
        break;
      }
      case 'overcast': {
        softMountain(ctx, [[cx - 54, cy + 26], [cx, cy + 4], [cx + 54, cy + 26]], cy + 50, '#a8a8a8', '#f0f0f0');
        ctx.fillStyle = '#2a2a2a';
        ctx.beginPath();
        ctx.moveTo(cx - 17, cy + 46); ctx.bezierCurveTo(cx - 26, cy + 11, cx - 9, cy - 13, cx + 8, cy - 6);
        ctx.bezierCurveTo(cx + 22, cy + 2, cx + 15, cy + 26, cx + 11, cy + 46);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.ellipse(cx - 4, cy + 7, 4.8, 6.2, 0.3, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(cx + 5, cy + 20, 3.2, 3.8, -0.2, 0, Math.PI * 2); ctx.fill();
        drawBambooStalk(ctx, cx + 24, cy + 50, 82, -8, true);
        break;
      }
      case 'rain': {
        ctx.fillStyle = '#3c3c3c';
        ctx.beginPath(); ctx.ellipse(cx - 13, cy + 24, 32, 16, -0.2, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 0.9;
        for (let a = 0; a < Math.PI * 2; a += 0.8) {
          ctx.beginPath(); ctx.moveTo(cx - 13, cy + 24); ctx.lineTo(cx - 13 + Math.cos(a) * 26, cy + 24 + Math.sin(a) * 12); ctx.stroke();
        }
        ctx.strokeStyle = '#181818'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(cx + 13, cy + 50); ctx.quadraticCurveTo(cx + 9, cy + 20, cx + 15, cy + 4); ctx.stroke();
        ctx.fillStyle = '#d92626';
        for (let a = -0.75; a <= 0.75; a += 0.37) {
          ctx.save(); ctx.translate(cx + 15, cy + 4); ctx.rotate(a);
          ctx.beginPath(); ctx.moveTo(0, 2); ctx.quadraticCurveTo(-5.5, -11, 0, -19); ctx.quadraticCurveTo(5.5, -11, 0, 2); ctx.fill();
          ctx.restore();
        }
        ctx.strokeStyle = 'rgba(20,20,20,0.65)'; ctx.lineWidth = 1;
        for (let i = 0; i < 16; i++) {
          const rx = cx - 40 + (i * 11) % 82;
          const ry = cy - 38 + ((i * 19) % 64);
          ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 6, ry + 12); ctx.stroke();
        }
        break;
      }
      case 'thunder': {
        drawInkCloud(ctx, cx, cy - 20, 90, 26, 'rgba(30,30,30,0.85)');
        drawPavilion(ctx, cx + 13, cy + 44, 1.02, false);
        ctx.strokeStyle = '#d92626'; ctx.lineWidth = 3.0;
        ctx.beginPath(); ctx.moveTo(cx - 10, cy - 24); ctx.lineTo(cx - 21, cy); ctx.lineTo(cx - 10, cy); ctx.lineTo(cx - 23, cy + 32); ctx.stroke();
        ctx.strokeStyle = 'rgba(30,30,30,0.7)'; ctx.lineWidth = 1;
        for (let i = 0; i < 14; i++) {
          const rx = cx - 38 + (i * 13) % 76;
          const ry = cy - 11 + ((i * 17) % 48);
          ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 7, ry + 13); ctx.stroke();
        }
        break;
      }
      case 'snow': {
        softMountain(ctx, [[cx - 54, cy + 34], [cx - 8, cy + 15], [cx + 54, cy + 32]], cy + 52, '#bcbcbc', '#ffffff');
        const px = cx - 18, py = cy + 20;
        ctx.fillStyle = '#181818';
        ctx.beginPath();
        ctx.moveTo(px - 22, py + 15);
        ctx.quadraticCurveTo(px - 4, py + 7, px + 16, py - 4);
        ctx.lineTo(px + 18, py + 4);
        ctx.quadraticCurveTo(px, py + 15, px - 20, py + 20);
        ctx.closePath();
        ctx.fill();
        ctx.fillRect(px - 9, py + 15, 2.8, 22);
        ctx.fillRect(px + 7, py + 6, 2.8, 28);
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3.0; ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(px - 21, py + 14);
        ctx.quadraticCurveTo(px - 4, py + 6, px + 16, py - 5);
        ctx.stroke();
        [[cx - 20, cy - 20, 3.8], [cx + 11, cy - 26, 3.2], [cx - 4, cy - 6, 2.8], [cx + 24, cy + 4, 3.8]].forEach(([sx, sy, sr]) => drawSnowflake(ctx, sx, sy, sr, '#444444'));
        break;
      }
      case 'fog': {
        softMountain(ctx, [[cx - 50, cy + 7], [cx - 13, cy - 26], [cx + 15, cy - 6], [cx + 44, cy - 20]], cy + 17, '#666666', '#ffffff');
        for (let i = 0; i < 5; i++) {
          ctx.fillStyle = `rgba(110,110,110,${0.18 + (i % 2) * 0.1})`;
          ctx.beginPath(); ctx.ellipse(cx - 16 + i * 9, cy + 11 + i * 8.5, 42, 6, 0, 0, Math.PI * 2); ctx.fill();
        }
        break;
      }
      case 'sand': {
        ctx.fillStyle = '#d92626';
        ctx.beginPath(); ctx.arc(cx, cy - 9, 18.5, 0, Math.PI * 2); ctx.fill();
        softMountain(ctx, [[cx - 54, cy + 20], [cx - 9, cy + 4], [cx + 54, cy + 28]], cy + 52, '#666666', '#dcdcdc');
        softMountain(ctx, [[cx - 54, cy + 36], [cx + 16, cy + 15], [cx + 54, cy + 38]], cy + 54, '#2a2a2a', '#b8b8b8');
        break;
      }
    }
    ctx.restore();

    // Double-ring Moon-Gate frame
    ctx.strokeStyle = '#181818';
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 1.0;
    ctx.beginPath(); ctx.arc(cx, cy, R + 4, 0, Math.PI * 2); ctx.stroke();

    // Signature organic breakout crossing the circular frame (within x <= 148, y <= 132)
    if (weather === 'snow') {
      ctx.strokeStyle = '#181818'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(cx + 11, cy - 2); ctx.quadraticCurveTo(cx + 37, cy - 17, cx + 64, cy - 24); ctx.stroke();
      drawPlumBlossom(ctx, cx + 36, cy - 15, 5.6);
      drawPlumBlossom(ctx, cx + 54, cy - 22, 4.8);
      drawPlumBlossom(ctx, cx + 22, cy - 6, 4.2);
    } else if (weather === 'clearNight') {
      ctx.strokeStyle = '#d92626'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(cx + 37, cy + 35); ctx.lineTo(cx + 44, cy + 56); ctx.stroke();
      ctx.fillStyle = '#d92626';
      ctx.beginPath(); ctx.ellipse(cx + 37, cy + 33, 4.0, 5.8, -0.3, 0, Math.PI * 2); ctx.fill();
    } else if (weather === 'fog') {
      const kx = cx + 44, ky = cy - 16;
      ctx.fillStyle = '#181818';
      ctx.beginPath();
      ctx.moveTo(kx - 10, ky + 4); ctx.quadraticCurveTo(kx - 20, ky - 14, kx - 30, ky - 6);
      ctx.quadraticCurveTo(kx - 18, ky + 1, kx - 6, ky + 6);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(kx - 4, ky + 2); ctx.quadraticCurveTo(kx - 4, ky - 16, kx + 10, ky - 14);
      ctx.quadraticCurveTo(kx + 4, ky - 4, kx, ky + 4);
      ctx.fill();
      ctx.strokeStyle = '#181818'; ctx.lineWidth = 2.0; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(kx - 12, ky + 6); ctx.quadraticCurveTo(kx + 4, ky + 6, kx + 18, ky - 2); ctx.stroke();
      ctx.lineWidth = 1.0;
      ctx.beginPath(); ctx.moveTo(kx - 12, ky + 6); ctx.lineTo(kx - 26, ky + 12); ctx.stroke();
      ctx.fillStyle = '#d92626';
      ctx.beginPath(); ctx.arc(kx + 16, ky - 3.5, 2.3, 0, Math.PI * 2); ctx.fill();
    } else {
      drawBambooLeaf(ctx, cx + 37, cy + 34, -0.3, 17);
      drawBambooLeaf(ctx, cx + 35, cy + 38, 0.35, 14);
      drawBambooLeaf(ctx, cx - 43, cy - 32, -2.5, 15);
      ctx.fillStyle = '#d92626';
      ctx.beginPath(); ctx.arc(cx - 41, cy - 34, 2.8, 0, Math.PI * 2); ctx.fill();
    }
  }

  // ==========================================================================
  // STYLE 3: 东方瑞象 · 套色木刻版画 (woodblock, 192 x 136)
  // Clipped cleanly to x = 8..176, y = 6..130 (168 x 124) inside the native
  // C++ Ex-libris double border at screen Y = 98..236!
  // ==========================================================================
  function drawWoodblockArt(ctx, weather) {
    const px = 8, py = 6, pw = 168, ph = 124;
    const cx = px + pw / 2; // 92
    const cy = py + ph / 2; // 68

    ctx.save();
    ctx.beginPath();
    ctx.rect(px, py, pw, ph);
    ctx.clip();

    switch (weather) {
      case 'clear': {
        ctx.fillStyle = '#d92626';
        ctx.beginPath(); ctx.arc(cx, cy, 41, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.roundRect(px + 6, cy + 15, 72, 10, 5); ctx.fill();
        ctx.beginPath(); ctx.roundRect(cx + 21, cy - 25, 60, 8.5, 4.2); ctx.fill();
        ctx.fillStyle = '#000000';
        ctx.beginPath();
        ctx.moveTo(cx - 6, cy - 6); ctx.quadraticCurveTo(cx - 36, cy - 42, cx - 55, cy - 32);
        ctx.quadraticCurveTo(cx - 38, cy - 11, cx - 14, cy); ctx.fill();
        ctx.beginPath();
        ctx.moveTo(cx + 4, cy - 7); ctx.quadraticCurveTo(cx + 15, cy - 44, cx + 49, cy - 38);
        ctx.quadraticCurveTo(cx + 26, cy - 17, cx + 11, cy - 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(cx - 2, cy, 18, 7.2, -0.2, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#000000'; ctx.lineWidth = 4.0; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(cx + 11, cy - 4); ctx.quadraticCurveTo(cx + 28, cy - 9, cx + 42, cy - 4); ctx.stroke();
        ctx.lineWidth = 2.0;
        ctx.beginPath(); ctx.moveTo(cx + 41, cy - 4); ctx.lineTo(cx + 50, cy - 2); ctx.stroke();
        ctx.fillStyle = '#d92626';
        ctx.beginPath(); ctx.arc(cx + 37, cy - 6.5, 2.3, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(cx - 38, cy - 26); ctx.lineTo(cx - 19, cy - 9);
        ctx.moveTo(cx + 23, cy - 28); ctx.lineTo(cx + 11, cy - 11);
        ctx.stroke();
        ctx.strokeStyle = '#000000'; ctx.lineWidth = 1.9;
        ctx.beginPath(); ctx.moveTo(cx - 17, cy + 4); ctx.lineTo(cx - 48, cy + 15); ctx.stroke();
        break;
      }
      case 'clearNight': {
        ctx.fillStyle = '#000000';
        ctx.fillRect(px, py, pw, ph);
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(px + 46, py + 40, 21, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#000000';
        ctx.beginPath(); ctx.arc(px + 56, py + 34, 19, 0, Math.PI * 2); ctx.fill();

        const rx = px + 116, ry = py + 90;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.ellipse(rx, ry, 15, 11, -0.3, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(rx - 10, ry - 12, 8.5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(rx - 4, ry - 25, 3, 10, 0.35, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(rx - 10, ry - 26, 2.8, 9.5, 0.1, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(rx + 15, ry + 4, 4.2, 0, Math.PI * 2); ctx.fill();

        const stars = [[px + 90, py + 22], [px + 112, py + 34], [px + 138, py + 20], [px + 150, py + 43], [px + 128, py + 52]];
        ctx.strokeStyle = '#d92626'; ctx.lineWidth = 1.3;
        ctx.beginPath();
        stars.forEach(([sx, sy], idx) => idx === 0 ? ctx.moveTo(sx, sy) : ctx.lineTo(sx, sy));
        ctx.stroke();
        stars.forEach(([sx, sy]) => {
          ctx.fillStyle = '#d92626';
          ctx.beginPath(); ctx.arc(sx, sy, 3.3, 0, Math.PI * 2); ctx.fill();
        });

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(px, py + ph - 11);
        ctx.quadraticCurveTo(cx, py + ph - 26, px + pw, py + ph - 9);
        ctx.lineTo(px + pw, py + ph);
        ctx.lineTo(px, py + ph);
        ctx.closePath();
        ctx.fill();
        break;
      }
      case 'cloudy': {
        ctx.fillStyle = '#000000';
        ctx.beginPath();
        ctx.arc(px + 34, py + 105, 21, Math.PI, 0);
        ctx.arc(px + 66, py + 100, 26, Math.PI, 0);
        ctx.arc(px + 102, py + 107, 19, Math.PI, 0);
        ctx.fill();
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.5;
        for (let ly = py + 82; ly < py + 115; ly += 5.5) {
          ctx.beginPath(); ctx.moveTo(px + 10, ly); ctx.lineTo(px + 126, ly); ctx.stroke();
        }
        ctx.strokeStyle = '#d92626'; ctx.lineWidth = 4.0; ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(px + 96, py + 45); ctx.bezierCurveTo(px + 74, py + 72, px + 46, py + 42, px + 22, py + 70);
        ctx.stroke();
        ctx.lineWidth = 2.1;
        ctx.beginPath();
        ctx.moveTo(px + 98, py + 49); ctx.bezierCurveTo(px + 82, py + 79, px + 52, py + 56, px + 30, py + 79);
        ctx.stroke();

        ctx.save();
        ctx.translate(px + 110, py + 38);
        ctx.rotate(-0.35);
        ctx.fillStyle = '#000000';
        ctx.beginPath();
        ctx.moveTo(0, -14); ctx.lineTo(26, -4); ctx.lineTo(8.5, 8.5); ctx.lineTo(14, 22);
        ctx.lineTo(0, 12); ctx.lineTo(-14, 22); ctx.lineTo(-8.5, 8.5); ctx.lineTo(-26, -4);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#d92626';
        ctx.beginPath(); ctx.arc(0, 0, 5.5, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        break;
      }
      case 'overcast': {
        ctx.fillStyle = '#000000';
        ctx.beginPath();
        ctx.moveTo(px, py + 88); ctx.lineTo(px + 54, py + 28); ctx.lineTo(px + 98, py + 65);
        ctx.lineTo(px + 136, py + 40); ctx.lineTo(px + pw, py + 88);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.7;
        for (let i = 0; i < 8; i++) {
          ctx.beginPath(); ctx.moveTo(px + 54 + i * 4, py + 32 + i * 5.5); ctx.lineTo(px + 38 + i * 5, py + 54 + i * 3.8); ctx.stroke();
        }
        const pvx = px + 136, pvy = py + 41;
        ctx.fillStyle = '#d92626';
        ctx.fillRect(pvx - 1, pvy - 29, 2, 5);
        ctx.beginPath();
        ctx.moveTo(pvx, pvy - 25);
        ctx.quadraticCurveTo(pvx + 6, pvy - 17, pvx + 18, pvy - 15);
        ctx.quadraticCurveTo(pvx + 10, pvy - 12, pvx + 12, pvy - 12);
        ctx.lineTo(pvx - 12, pvy - 12);
        ctx.quadraticCurveTo(pvx - 10, pvy - 12, pvx - 18, pvy - 15);
        ctx.quadraticCurveTo(pvx - 6, pvy - 17, pvx, pvy - 25);
        ctx.fill();
        ctx.fillRect(pvx - 8.5, pvy - 12, 2.4, 12);
        ctx.fillRect(pvx + 6.1, pvy - 12, 2.4, 12);
        ctx.fillRect(pvx - 11.5, pvy - 2, 23, 2.4);

        ctx.strokeStyle = '#000000'; ctx.lineWidth = 1.6;
        for (let wy = py + 95; wy <= py + 117; wy += 5.5) {
          ctx.beginPath(); ctx.moveTo(px + 10 + (wy % 10), wy); ctx.lineTo(px + pw - 10 - (wy % 10), wy); ctx.stroke();
        }
        break;
      }
      case 'rain': {
        ctx.strokeStyle = '#000000'; ctx.lineWidth = 1.3;
        [22, 37, 54].forEach(r => {
          ctx.beginPath(); ctx.ellipse(cx + 6, cy + 4, r * 1.24, r * 0.64, 0, 0, Math.PI * 2); ctx.stroke();
        });
        ctx.fillStyle = '#000000';
        ctx.beginPath(); ctx.arc(px + 28, py + 26, 24, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.2;
        for (let a = 0; a < 6; a++) {
          ctx.beginPath(); ctx.moveTo(px + 28, py + 26); ctx.lineTo(px + 28 + Math.cos(a) * 20, py + 26 + Math.sin(a) * 20); ctx.stroke();
        }
        drawKoi(ctx, cx + 6, cy - 15, 0.25, 0.92);
        drawKoi(ctx, cx + 6, cy + 20, Math.PI + 0.25, 0.82);
        break;
      }
      case 'thunder': {
        ctx.fillStyle = '#000000';
        ctx.fillRect(px, py, pw, ph);
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.6;
        for (let i = 0; i < 4; i++) {
          ctx.beginPath(); ctx.arc(px + 22 + i * 42, py + 17, 16, 0, Math.PI * 1.4); ctx.stroke();
          ctx.beginPath(); ctx.arc(px + 22 + i * 42, py + ph - 15, 16, Math.PI, Math.PI * 2.4); ctx.stroke();
        }
        ctx.fillStyle = '#d92626';
        ctx.beginPath();
        ctx.moveTo(cx + 15, py + 9); ctx.lineTo(cx - 25, cy); ctx.lineTo(cx, cy);
        ctx.lineTo(cx - 19, py + ph - 9); ctx.lineTo(cx + 28, cy - 7); ctx.lineTo(cx + 3, cy - 7);
        ctx.closePath();
        ctx.fill();
        break;
      }
      case 'snow': {
        ctx.fillStyle = '#000000';
        ctx.fillRect(px, py, pw, ph);
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(px, py + ph - 20);
        ctx.quadraticCurveTo(cx, py + ph - 32, px + pw, py + ph - 16);
        ctx.lineTo(px + pw, py + ph);
        ctx.lineTo(px, py + ph);
        ctx.closePath();
        ctx.fill();

        const dx = cx - 4, dy = cy + 6;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.ellipse(dx, dy, 18, 9, -0.1, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3.0;
        ctx.beginPath();
        ctx.moveTo(dx - 11, dy + 6); ctx.lineTo(dx - 15, dy + 28);
        ctx.moveTo(dx - 5, dy + 6); ctx.lineTo(dx - 3, dy + 26);
        ctx.moveTo(dx + 9, dy + 6); ctx.lineTo(dx + 12, dy + 28);
        ctx.moveTo(dx + 14, dy + 5); ctx.lineTo(dx + 20, dy + 25);
        ctx.stroke();
        ctx.lineWidth = 4.4;
        ctx.beginPath(); ctx.moveTo(dx + 13, dy - 4); ctx.lineTo(dx + 19, dy - 22); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(dx + 23, dy - 24, 7.2, 4.0, 0.2, 0, Math.PI * 2); ctx.fill();
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(dx + 18, dy - 27); ctx.lineTo(dx + 11, dy - 45); ctx.lineTo(dx + 3, dy - 49);
        ctx.moveTo(dx + 13, dy - 38); ctx.lineTo(dx + 21, dy - 47);
        ctx.moveTo(dx + 21, dy - 27); ctx.lineTo(dx + 28, dy - 45); ctx.lineTo(dx + 36, dy - 49);
        ctx.stroke();

        [[px + 24, py + 26], [px + 34, py + 34], [px + 144, py + 28], [px + 136, py + 38], [px + 152, py + 40]].forEach(([bx, by]) => {
          ctx.fillStyle = '#d92626';
          ctx.beginPath(); ctx.arc(bx, by, 3.8, 0, Math.PI * 2); ctx.fill();
        });
        [[px + 22, py + 15], [px + 54, py + 24], [px + 78, py + 13], [px + 128, py + 17], [px + 42, py + 62], [px + 142, py + 72]].forEach(([sx, sy]) => {
          ctx.fillStyle = '#ffffff';
          ctx.beginPath(); ctx.arc(sx, sy, 2.1, 0, Math.PI * 2); ctx.fill();
        });
        break;
      }
      case 'fog': {
        ctx.fillStyle = '#d92626';
        ctx.beginPath(); ctx.arc(cx, py + 40, 26, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#000000';
        ctx.beginPath();
        ctx.moveTo(cx - 35, py + 67); ctx.lineTo(cx - 12, py + 26); ctx.lineTo(cx + 8, py + 48);
        ctx.lineTo(cx + 27, py + 35); ctx.lineTo(cx + 42, py + 67);
        ctx.closePath();
        ctx.fill();
        for (let row = 0; row < 3; row++) {
          const y = py + 76 + row * 17;
          for (let wx = px + 8 - row * 12; wx < px + pw + 16; wx += 36) {
            ctx.fillStyle = '#ffffff';
            ctx.beginPath(); ctx.arc(wx, y, 18, Math.PI, 0); ctx.fill();
            ctx.strokeStyle = '#000000'; ctx.lineWidth = 2.0;
            ctx.beginPath(); ctx.arc(wx, y, 18, Math.PI, 0); ctx.stroke();
            ctx.lineWidth = 1.1;
            ctx.beginPath(); ctx.arc(wx, y, 12, Math.PI, 0); ctx.stroke();
          }
        }
        break;
      }
      case 'sand': {
        ctx.fillStyle = '#d92626';
        ctx.beginPath(); ctx.arc(cx, py + 68, 36, Math.PI, 0); ctx.fill();
        ctx.fillStyle = '#000000';
        ctx.beginPath();
        ctx.moveTo(px, py + 68);
        ctx.quadraticCurveTo(px + 54, py + 50, px + 108, py + 71);
        ctx.quadraticCurveTo(px + 142, py + 81, px + pw, py + 68);
        ctx.lineTo(px + pw, py + ph);
        ctx.lineTo(px, py + ph);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.9;
        for (let dy = py + 79; dy <= py + ph - 7; dy += 8.5) {
          ctx.beginPath();
          ctx.moveTo(px, dy);
          ctx.quadraticCurveTo(px + 56, dy - 9, px + 112, dy + 4);
          ctx.quadraticCurveTo(px + 144, dy + 9, px + pw, dy);
          ctx.stroke();
        }
        drawInkBird(ctx, cx - 22, py + 29, 0.96);
        drawInkBird(ctx, cx, py + 20, 0.82);
        drawInkBird(ctx, cx + 18, py + 26, 0.70);
        drawInkBird(ctx, cx + 34, py + 35, 0.58);
        break;
      }
    }

    ctx.restore();
  }

  function drawSceneArt(ctx, styleId, weatherId) {
    if (styleId === 'inkScroll')  return drawInkScrollArt(ctx, weatherId);
    if (styleId === 'deskLife')   return drawDeskLifeArt(ctx, weatherId);
    if (styleId === 'moonWindow') return drawMoonWindowArt(ctx, weatherId);
    if (styleId === 'woodblock')  return drawWoodblockArt(ctx, weatherId);
  }

  return {
    ART_W,
    ART_H,
    STYLES,
    WEATHERS,
    COPY,
    drawSceneArt,
  };
});
