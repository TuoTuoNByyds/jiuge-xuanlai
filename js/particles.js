/* 《九歌·玄籁》前景粒子与景深光斑 */
(function (global) {
  'use strict';
  var JG = global.JG = global.JG || {};

  function Particles(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.items = [];
    this.bokeh = [];
    this.count = 320;
    for (var i = 0; i < this.count; i++) {
      this.items.push({
        x: (Math.random() - 0.5) * 1.9,
        y: (Math.random() - 0.5) * 1.1,
        tx: 0, ty: 0,
        s: 0.45 + Math.random() * 1.55,
        a: 0.15 + Math.random() * 0.65,
        seed: Math.random() * 100,
        phase: Math.random() * Math.PI * 2,
        speed: 0.55 + Math.random() * 0.9
      });
    }
    for (var j = 0; j < 14; j++) {
      this.bokeh.push({
        x: Math.random() - 0.5,
        y: Math.random() - 0.5,
        r: 26 + Math.random() * 92,
        a: 0.012 + Math.random() * 0.026,
        vx: (Math.random() - 0.5) * 0.008,
        vy: (Math.random() - 0.5) * 0.006,
        seed: Math.random() * 20
      });
    }
    this.resize();
  }

  Particles.prototype.resize = function () {
    var dpr = Math.min(global.devicePixelRatio || 1, 1.5);
    this.w = Math.max(1, Math.floor(global.innerWidth * dpr));
    this.h = Math.max(1, Math.floor(global.innerHeight * dpr));
    this.canvas.width = this.w;
    this.canvas.height = this.h;
    this.dpr = dpr;
  };

  Particles.prototype.render = function (state, dt) {
    var ctx = this.ctx, w = this.w, h = this.h, t = state.time;
    var p = state.p, m = state.mouse, idx = state.index;
    ctx.clearRect(0, 0, w, h);
    var scale = h;
    var accent = JG.rgb(p.accent);

    // 景深散景光斑（最近景，视差最大）
    for (var b = 0; b < this.bokeh.length; b++) {
      var bo = this.bokeh[b];
      bo.x += bo.vx * dt;
      bo.y += bo.vy * dt;
      if (bo.x > 0.75) bo.x = -0.75;
      if (bo.x < -0.75) bo.x = 0.75;
      if (bo.y > 0.75) bo.y = -0.75;
      if (bo.y < -0.75) bo.y = 0.75;
      var bx = (bo.x - m.x * 0.055) * w + w * 0.5;
      var by = (bo.y + m.y * 0.055) * h + h * 0.5;
      var br = bo.r * this.dpr * (0.9 + 0.1 * Math.sin(t * 0.4 + bo.seed));
      var g = ctx.createRadialGradient(bx, by, 0, bx, by, br);
      g.addColorStop(0, 'rgba(217,217,207,' + (bo.a * (0.55 + p.glow)).toFixed(4) + ')');
      g.addColorStop(0.55, 'rgba(167,182,180,' + (bo.a * 0.4).toFixed(4) + ')');
      g.addColorStop(1, 'rgba(167,182,180,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.fill();
    }

    // 粒子目标场
    var lerp = Math.min(1, dt * (p.fracture > 0.5 ? 1.1 : 2.6));
    for (var i = 0; i < this.items.length; i++) {
      var it = this.items[i];
      var norm = i / this.count;
      var ang = it.seed + t * 0.12 * it.speed;
      var tx = it.x, ty = it.y;

      if (p.orbit > 0.25) {
        var rad = 0.18 + (norm * 0.34);
        var oa = ang * (0.9 + norm * 0.4) + it.phase;
        tx = Math.cos(oa) * rad * 1.35;
        ty = Math.sin(oa) * rad * 0.92 + 0.05;
      } else if (p.vortex > 0.25) {
        var vr = 0.06 + ((norm + t * 0.018) % 1) * 0.62;
        var va = it.seed + 6.0 / (vr + 0.12) - t * 0.9;
        tx = Math.cos(va) * vr;
        ty = Math.sin(va) * vr * 0.75;
      } else if (p.tracks > 0.35) {
        var side = (i % 2 === 0) ? 1 : -1;
        var u = ((norm + t * 0.024 * it.speed) % 1) * 1.7 - 0.85;
        var base = Math.sin(u * 2.8 + t * 0.16) * 0.26 + Math.sin(u * 7.2 - t * 0.3) * 0.06;
        tx = u;
        ty = base * side + (it.seed % 1 - 0.5) * 0.02;
      } else if (p.grow > 0.35) {
        tx = (norm - 0.5) * 1.6 + Math.sin(t * 0.5 + it.seed) * 0.03;
        ty = ((it.y + 0.55 + t * 0.035 * it.speed) % 1.15) - 0.55;
      } else if (p.water > 0.4) {
        tx = ((it.x + 0.95 + t * 0.012 * it.speed) % 1.9) - 0.95;
        ty = -0.14 - ((it.seed + t * 0.06) % 0.48) * 0.72;
      } else if (p.phoenix > 0.3) {
        var px = ((norm + t * 0.018) % 1) * 1.5 - 0.75;
        var py = -0.30 + 0.36 * smooth(-0.65, 0.62, px) + 0.07 * Math.sin(px * 4.2 + 0.5);
        var scatter = (1 - p.phoenix * 0.65) * (it.seed % 1 - 0.5);
        tx = px;
        ty = py + scatter * 0.5 + (it.seed % 1 - 0.5) * 0.045;
      } else if (p.fracture > 0.4) {
        tx = it.x + Math.sin(it.seed) * 0.01;
        ty = it.y - Math.sin(t * 0.15 + it.seed) * 0.012;
      } else {
        tx = it.x + Math.sin(t * 0.16 + it.phase) * 0.035;
        ty = it.y + Math.cos(t * 0.12 + it.phase) * 0.028;
      }

      // 鼠标气息扰动
      var dx = tx - m.x, dy = ty - m.y;
      var dist2 = dx * dx + dy * dy;
      var force = Math.exp(-dist2 * 12.0) * (0.035 + state.mouseVel * 0.06);
      if (p.fracture < 0.4) {
        tx += (dx / (Math.sqrt(dist2) + 0.05)) * force * (p.water > 0.4 ? 0.5 : 1.0);
        ty += (dy / (Math.sqrt(dist2) + 0.05)) * force * (p.grow > 0.4 ? -1.0 : 0.8);
      }

      it.tx = tx;
      it.ty = ty;
      it.x += (tx - it.x) * lerp;
      it.y += (ty - it.y) * lerp;

      // 视差投影
      var depth = 0.35 + (it.seed % 10) / 10 * 0.65;
      var sx = (it.x - m.x * 0.02 * depth) * scale + w * 0.5;
      var sy = (-it.y + m.y * 0.02 * depth) * scale + h * 0.5;
      if (sx < -30 || sx > w + 30 || sy < -30 || sy > h + 30) continue;

      var twinkle = 0.6 + 0.4 * Math.sin(t * 1.3 * it.speed + it.seed * 5.0);
      var vis = p.fracture > 0.5
        ? (it.seed % 7 < 2 ? 0.85 : 0.12)
        : (0.35 + p.stars * 0.65 + p.phoenix * 0.3);
      var alpha = Math.min(0.85, it.a * twinkle * vis * (0.55 + p.glow * 0.6));
      var r = it.s * this.dpr * (0.85 + p.phoenix * 0.35);

      var col = accent;
      if (p.fracture > 0.35 && it.seed % 7 < 2) col = 'rgb(190,86,64)';
      else if (p.grow > 0.35) col = 'rgb(180,204,172)';
      else if (p.vortex > 0.35) col = 'rgb(150,206,208)';
      else if (p.sun > 0.35) col = 'rgb(238,214,172)';

      // 外晕 + 内点，营造辉光
      ctx.globalAlpha = alpha * 0.24;
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(sx, sy, r * 3.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 光轨连接线（命轨 / 归寂）
    if (p.tracks > 0.25 || p.phoenix > 0.25) {
      var strength = Math.max(p.tracks, p.phoenix) * 0.16;
      ctx.lineWidth = 0.6 * this.dpr;
      ctx.strokeStyle = accent;
      ctx.globalAlpha = strength;
      ctx.beginPath();
      for (var k = 0; k < 70; k++) {
        var a = this.items[k * 3];
        var b = this.items[k * 3 + 1];
        var x1 = (a.x - m.x * 0.02) * scale + w * 0.5;
        var y1 = (-a.y + m.y * 0.02) * scale + h * 0.5;
        var x2 = (b.x - m.x * 0.02) * scale + w * 0.5;
        var y2 = (-b.y + m.y * 0.02) * scale + h * 0.5;
        if (Math.abs(x1 - x2) < scale * 0.18) {
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
        }
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  };

  function smooth(a, b, x) {
    var t = Math.max(0, Math.min(1, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
  }

  JG.Particles = Particles;
})(window);
