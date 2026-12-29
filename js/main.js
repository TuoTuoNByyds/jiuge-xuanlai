/* 《九歌·玄籁》滚动叙事主控 */
(function (global) {
  'use strict';
  var JG = global.JG;
  var CH = JG.CHAPTERS;

  var el = {};
  var state = {
    time: 0,
    progress: 0,
    target: 0,
    index: 0,
    prevIndex: -1,
    mouse: { x: 0, y: 0 },
    tMouse: { x: 0, y: 0 },
    mouseVel: 0,
    click: { x: 0, y: 0 },
    clickT: 1,
    camPush: 0,
    reveal: 0,
    p: null
  };

  var sigilBtns = [];
  var chapterEls = [];
  var currentView = 'experience';
  var started = false;
  var stillIndex = -1;
  var enterTime = -1;
  var lastFrame = 0;
  var userDragging = false;
  var dragStartX = 0;
  var splitOffset = 0;

  function lerp(a, b, t) { return a + (b - a) * t; }
  function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function smoothstep(a, b, x) {
    var t = clamp((x - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  }

  function lerpParams(a, b, t) {
    var o = {};
    for (var k in a) {
      if (a[k] && a[k].length) {
        o[k] = [lerp(a[k][0], b[k][0], t), lerp(a[k][1], b[k][1], t), lerp(a[k][2], b[k][2], t)];
      } else o[k] = lerp(a[k], b[k], t);
    }
    return o;
  }

  function build() {
    el.scene = document.getElementById('scene');
    el.particles = document.getElementById('particles');
    el.veil = document.getElementById('veil');
    el.veilEnter = document.getElementById('veilEnter');
    el.narrative = document.getElementById('narrative');
    el.sigils = document.getElementById('sigils');
    el.track = document.getElementById('scrollTrack');
    el.hud = document.getElementById('hud');
    el.hudIdx = document.getElementById('hudIdx');
    el.hudTitle = document.getElementById('hudTitle');
    el.hudHint = document.getElementById('hudHint');
    el.hudFill = document.getElementById('hudFill');
    el.hudScroll = document.getElementById('hudScroll');
    el.inscription = document.getElementById('inscription');
    el.soundBtn = document.getElementById('soundBtn');
    el.skipBtn = document.getElementById('skipBtn');
    el.topbar = document.getElementById('topbar');
    el.views = {
      archive: document.getElementById('viewArchive'),
      project: document.getElementById('viewProject')
    };

    // 构建十三幕叙事文字
    var aligns = ['align-center', 'align-center', 'align-left', 'align-right', 'align-left',
      'align-left', 'align-left', 'align-right', 'align-center', 'align-right', 'align-low', 'align-high', 'align-center'];
    for (var i = 0; i < CH.length; i++) {
      var c = CH[i];
      var d = document.createElement('section');
      d.className = 'chapter ' + aligns[i];
      d.setAttribute('data-index', i);
      var finalBlock = (i === 0 || i === 12)
        ? '<div class="ch-final">' + c.verse + '</div>'
        : '<div class="ch-verse">' + c.verse + '</div>';
      if (i === 1) finalBlock += '<div class="ch-final-mark">迎 神</div>';
      if (i === 10) finalBlock += '<div class="ch-final-mark">叩 问 · 断 痕</div>';
      d.innerHTML =
        '<div class="ch-body">' +
          '<div class="ch-meta"><span class="ch-num">' + c.num + '</span><span class="rule"></span><span>' + c.subtitle + '</span></div>' +
          '<h2 class="ch-title">' + c.title + '</h2>' +
          '<div class="ch-en">' + c.en + '</div>' +
          finalBlock +
          '<p class="ch-line">' + c.line + '</p>' +
        '</div>';
      el.narrative.appendChild(d);
      chapterEls.push(d);
    }

    // 构建十一枚场域印记
    for (var j = 1; j <= 11; j++) {
      var b = document.createElement('button');
      b.className = 'sigil';
      b.setAttribute('data-chapter', j);
      b.setAttribute('aria-label', CH[j].title);
      b.innerHTML = '<svg viewBox="0 0 24 24">' + JG.SIGILS[j - 1] + '</svg>' +
        '<span class="tip">' + CH[j].title + ' · ' + CH[j].subtitle + '</span>';
      b.addEventListener('click', function () {
        var idx = parseInt(this.getAttribute('data-chapter'), 10);
        goTo(idx);
      });
      el.sigils.appendChild(b);
      sigilBtns.push(b);
    }

    state.p = lerpParams(CH[0].params, CH[1].params, 0);
    JG.scene = new JG.Scene(el.scene);
    JG.particles = new JG.Particles(el.particles);
  }

  function enter(withSound) {
    if (started) return;
    started = true;
    enterTime = state.time;
    el.veil.classList.add('gone');
    document.body.classList.remove('entering');
    if (withSound && JG.Audio.toggle()) {
      el.soundBtn.classList.add('on');
      el.soundBtn.querySelector('.txt').textContent = '静音';
    }
    JG.Audio.setScene(0, state.p);
  }

  function goTo(idx) {
    var max = document.documentElement.scrollHeight - global.innerHeight;
    var y = (idx / (CH.length - 1)) * max;
    global.scrollTo({ top: y, behavior: 'smooth' });
    if (!started) enter(false);
  }

  function skip() {
    var next = Math.min(CH.length - 1, Math.round(state.target) + 1);
    if (next === Math.round(state.target)) next = 0;
    goTo(next);
  }

  function openView(name) {
    if (name === 'experience') {
      closeViews();
      return;
    }
    closeViews();
    currentView = name;
    el.views[name].classList.add('open');
    document.body.classList.add('locked');
    el.narrative.style.opacity = '0';
    el.sigils.style.opacity = '0';
    el.hud.style.opacity = '0';
    var btns = document.querySelectorAll('.topnav button');
    for (var i = 0; i < btns.length; i++) {
      btns[i].classList.toggle('active', btns[i].getAttribute('data-view') === name);
    }
  }

  function closeViews() {
    currentView = 'experience';
    for (var k in el.views) el.views[k].classList.remove('open');
    document.body.classList.remove('locked');
    el.narrative.style.opacity = '';
    el.sigils.style.opacity = '';
    el.hud.style.opacity = '';
    var btns = document.querySelectorAll('.topnav button');
    for (var i = 0; i < btns.length; i++) {
      btns[i].classList.toggle('active', btns[i].getAttribute('data-view') === 'experience');
    }
  }

  function bind() {
    global.addEventListener('resize', function () {
      JG.scene.resize();
      JG.particles.resize();
    });

    el.veil.addEventListener('click', function (e) {
      if (e.target.closest('#veilEnter')) enter(true);
      else enter(false);
    });

    document.addEventListener('scroll', function () {
      if (!started && global.scrollY > 20) enter(false);
    }, { passive: true });

    global.addEventListener('pointermove', function (e) {
      var w = global.innerWidth, h = global.innerHeight;
      state.tMouse.x = (e.clientX / w) * 2 - 1;
      state.tMouse.y = 1 - (e.clientY / h) * 2;
      if (userDragging && state.index === 7) {
        splitOffset = clamp((e.clientX - dragStartX) / (w * 0.35), -0.8, 0.8);
      }
    }, { passive: true });

    global.addEventListener('pointerdown', function (e) {
      if (currentView !== 'experience' || !started) return;
      var w = global.innerWidth, h = global.innerHeight;
      state.click.x = (e.clientX - w * 0.5) / h;
      state.click.y = (h * 0.5 - e.clientY) / h;
      state.clickT = 0;
      dragStartX = e.clientX;
      if (state.index === 7) userDragging = true;
      JG.Audio.ping();
      if (state.index === 10) {
        el.inscription.classList.add('show');
        state.reveal = 1;
      } else if (state.index === 11) {
        goTo(12);
      }
    }, { passive: true });

    global.addEventListener('pointerup', function () { userDragging = false; }, { passive: true });

    el.soundBtn.addEventListener('click', function () {
      var on = JG.Audio.toggle();
      this.classList.toggle('on', on);
      this.querySelector('.txt').textContent = on ? '静音' : '启声';
    });

    el.skipBtn.addEventListener('click', skip);

    var navBtns = document.querySelectorAll('.topnav button');
    for (var i = 0; i < navBtns.length; i++) {
      navBtns[i].addEventListener('click', function () {
        openView(this.getAttribute('data-view'));
      });
    }
    var closeBtns = document.querySelectorAll('.view-close');
    for (var j = 0; j < closeBtns.length; j++) {
      closeBtns[j].addEventListener('click', closeViews);
    }
    document.querySelectorAll('.restart').forEach(function (btn) {
      btn.addEventListener('click', function () { closeViews(); goTo(0); });
    });

    global.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeViews();
      if (e.key === 'm' || e.key === 'M') el.soundBtn.click();
      if (currentView === 'experience' && started) {
        if (e.key === 'ArrowDown' || e.key === 'PageDown') { e.preventDefault(); goTo(Math.min(12, Math.round(state.target) + 1)); }
        if (e.key === 'ArrowUp' || e.key === 'PageUp') { e.preventDefault(); goTo(Math.max(0, Math.round(state.target) - 1)); }
      }
    });
  }

  function frame(ts) {
    var dt = lastFrame ? Math.min(0.05, (ts - lastFrame) / 1000) : 0.016;
    lastFrame = ts;
    state.time += dt;

    var max = Math.max(1, document.documentElement.scrollHeight - global.innerHeight);
    state.target = stillIndex >= 0 ? stillIndex : clamp((global.scrollY / max) * (CH.length - 1), 0, CH.length - 1);
    state.progress += (state.target - state.progress) * Math.min(1, dt * 5.2);

    var prevMx = state.mouse.x, prevMy = state.mouse.y;
    state.mouse.x += (state.tMouse.x - state.mouse.x) * Math.min(1, dt * 3.4);
    state.mouse.y += (state.tMouse.y - state.mouse.y) * Math.min(1, dt * 3.4);
    var mv = Math.hypot(state.mouse.x - prevMx, state.mouse.y - prevMy) / Math.max(dt, 0.001);
    state.mouseVel += (Math.min(1, mv * 0.35) - state.mouseVel) * Math.min(1, dt * 4);
    state.clickT = Math.min(1, state.clickT + dt * 0.65);

    var i = Math.floor(state.progress);
    var frac = state.progress - i;
    var next = Math.min(CH.length - 1, i + 1);
    var blend = smoothstep(0.12, 0.88, frac);
    state.p = lerpParams(CH[i].params, CH[next].params, blend);
    state.camPush = frac;
    state.index = Math.round(state.progress);

    // 章节特化微调
    if (state.index === 5) {
      state.p.sunY = lerp(0.02, 0.22, frac) - state.mouse.y * 0.03;
    }
    if (state.index === 8) {
      state.p.vortex = CH[8].params.vortex * (0.75 + 0.25 * Math.sin(frac * Math.PI));
    }
    if (state.index === 7) {
      state.p.split = clamp(CH[7].params.split + splitOffset, 0.15, 1.0);
    } else {
      splitOffset *= 0.94;
    }
    if (state.index !== 10) {
      state.reveal *= 0.95;
      el.inscription.classList.remove('show');
    }

    // 章节切换
    var canShow = started && (state.time - enterTime > 0.75);
    for (var a = 0; a < chapterEls.length; a++) {
      chapterEls[a].classList.toggle('show', a === state.index && canShow);
    }
    if (state.index !== state.prevIndex) {
      state.prevIndex = state.index;
      for (var b = 0; b < sigilBtns.length; b++) {
        sigilBtns[b].classList.toggle('active', parseInt(sigilBtns[b].getAttribute('data-chapter'), 10) === state.index);
      }
      var c = CH[state.index];
      el.hudIdx.textContent = c.num + ' / 13';
      el.hudTitle.textContent = c.title + ' · ' + c.subtitle;
      el.hudHint.textContent = c.interaction;
      JG.Audio.setScene(state.index, state.p);
    }

    el.hudFill.style.width = (state.progress / (CH.length - 1) * 100).toFixed(2) + '%';
    el.hudScroll.style.opacity = state.progress > 0.25 ? '0' : '1';

    JG.scene.render(state);
    if (currentView === 'experience') JG.particles.render(state, dt);
    JG.Audio.tick(state.time);
    requestAnimationFrame(frame);
  }

  function init() {
    build();
    bind();
    document.querySelectorAll('.topnav button')[0].classList.add('active');
    var vm = /^#view=(archive|project)$/.exec(global.location.hash || '');
    if (vm) {
      enter(false);
      openView(vm[1]);
    }
    var st = /^#still=(\d+)$/.exec(global.location.hash || '');
    if (st) {
      stillIndex = clamp(parseInt(st[1], 10), 0, CH.length - 1);
      started = true;
      enterTime = -10;
      el.veil.style.display = 'none';
      document.body.classList.remove('entering');
      document.body.classList.add('still');
      state.progress = stillIndex;
      state.target = stillIndex;
      requestAnimationFrame(frame);
      return;
    }
    var m = /^#ch=(\d+)$/.exec(global.location.hash || '');
    if (m) {
      var idx = clamp(parseInt(m[1], 10), 0, CH.length - 1);
      started = true;
      enterTime = -10;
      el.veil.style.display = 'none';
      document.body.classList.remove('entering');
      var max = document.documentElement.scrollHeight - global.innerHeight;
      global.scrollTo(0, (idx / (CH.length - 1)) * max);
      state.progress = idx;
      state.target = idx;
    }
    requestAnimationFrame(frame);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})(window);
