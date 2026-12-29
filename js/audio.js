/* 《九歌·玄籁》Web Audio 生成式音景 */
(function (global) {
  'use strict';
  var JG = global.JG = global.JG || {};

  var Audio = {
    ctx: null,
    on: false,
    scene: 0,
    lastBeat: 0,
    lastChime: 0,
    master: null,
    reverb: null,
    droneA: null,
    droneB: null,
    droneGain: null,
    noiseGain: null,
    noiseFilter: null,
    droneFreq: 55,
    noiseLevel: 0.02,
    beatInterval: 3.2,

    init: function () {
      if (this.ctx) return;
      var AC = global.AudioContext || global.webkitAudioContext;
      if (!AC) return;
      var ctx = this.ctx = new AC();

      this.master = ctx.createGain();
      this.master.gain.value = 0.0;
      this.master.connect(ctx.destination);

      // 空间混响（生成脉冲响应）
      var conv = ctx.createConvolver();
      var sr = ctx.sampleRate, len = Math.floor(sr * 3.0);
      var buf = ctx.createBuffer(2, len, sr);
      for (var c = 0; c < 2; c++) {
        var d = buf.getChannelData(c);
        for (var i = 0; i < len; i++) {
          var env = Math.pow(1 - i / len, 2.7);
          d[i] = (Math.random() * 2 - 1) * env * 0.55;
        }
      }
      conv.buffer = buf;
      this.reverb = conv;
      var wet = ctx.createGain();
      wet.gain.value = 0.42;
      conv.connect(wet);
      wet.connect(this.master);
      this.wet = wet;

      // 低频持续共鸣
      this.droneGain = ctx.createGain();
      this.droneGain.gain.value = 0.14;
      var lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 320;
      lp.Q.value = 0.7;
      this.droneGain.connect(lp);
      lp.connect(this.master);
      lp.connect(conv);

      this.droneA = ctx.createOscillator();
      this.droneA.type = 'sine';
      this.droneA.frequency.value = 55;
      this.droneA.connect(this.droneGain);
      this.droneA.start();

      this.droneB = ctx.createOscillator();
      this.droneB.type = 'triangle';
      this.droneB.frequency.value = 82.5;
      var bg = ctx.createGain();
      bg.gain.value = 0.28;
      this.droneB.connect(bg);
      bg.connect(this.droneGain);
      this.droneB.start();

      // 气 / 风 / 水声
      var nbuf = ctx.createBuffer(1, sr * 2, sr);
      var nd = nbuf.getChannelData(0);
      for (var k = 0; k < nd.length; k++) nd[k] = Math.random() * 2 - 1;
      var noise = ctx.createBufferSource();
      noise.buffer = nbuf;
      noise.loop = true;
      var bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 480;
      bp.Q.value = 0.9;
      this.noiseFilter = bp;
      this.noiseGain = ctx.createGain();
      this.noiseGain.gain.value = 0.015;
      noise.connect(bp);
      bp.connect(this.noiseGain);
      this.noiseGain.connect(this.master);
      this.noiseGain.connect(conv);
      noise.start();

      // 气息缓变 LFO
      var lfo = ctx.createOscillator();
      lfo.frequency.value = 0.07;
      var lfoGain = ctx.createGain();
      lfoGain.gain.value = 180;
      lfo.connect(lfoGain);
      lfoGain.connect(bp.frequency);
      lfo.start();
    },

    toggle: function () {
      this.init();
      if (!this.ctx) return false;
      if (this.ctx.state === 'suspended') this.ctx.resume();
      this.on = !this.on;
      var now = this.ctx.currentTime;
      this.master.gain.cancelScheduledValues(now);
      this.master.gain.setTargetAtTime(this.on ? 0.72 : 0.0, now, 0.55);
      if (this.on) this.chime(0.6);
      return this.on;
    },

    setScene: function (index, p) {
      this.scene = index;
      if (!this.ctx) return;
      var now = this.ctx.currentTime;
      // 调性：五声音阶基底
      var roots = [49.0, 55.0, 61.74, 58.27, 65.41, 73.42, 51.91, 55.0, 46.25, 61.74, 43.65, 65.41, 49.0];
      var f = roots[index] || 55;
      this.droneFreq = f;
      this.droneA.frequency.setTargetAtTime(f, now, 1.2);
      this.droneB.frequency.setTargetAtTime(f * 1.5, now, 1.2);
      var nl = 0.008 + p.fog * 0.026 + p.water * 0.018 + p.rain * 0.015;
      this.noiseGain.gain.setTargetAtTime(nl, now, 1.0);
      this.noiseFilter.frequency.setTargetAtTime(240 + p.fog * 520 + p.water * 360, now, 1.2);
      this.beatInterval = index === 10 ? 1.7 : (index === 1 || index === 5 ? 2.4 : 3.6);
      this.chime(0.45);
    },

    drum: function (strength) {
      if (!this.on || !this.ctx) return;
      var ctx = this.ctx, now = ctx.currentTime;
      var o = ctx.createOscillator();
      var g = ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(96, now);
      o.frequency.exponentialRampToValueAtTime(38, now + 0.42);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime((strength || 0.5) * 0.32, now + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.85);
      o.connect(g);
      g.connect(this.master);
      g.connect(this.reverb);
      o.start(now);
      o.stop(now + 0.9);
    },

    chime: function (strength) {
      if (!this.on || !this.ctx) return;
      var ctx = this.ctx, now = ctx.currentTime;
      var scale = [392, 440, 523.25, 587.33, 659.25, 783.99];
      var base = scale[this.scene % scale.length];
      var partials = [1, 2.01, 2.98];
      for (var i = 0; i < partials.length; i++) {
        var o = ctx.createOscillator();
        var g = ctx.createGain();
        o.type = 'sine';
        o.frequency.value = base * partials[i];
        var amp = (strength || 0.4) * (0.09 / (i + 1));
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(amp, now + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 2.6 - i * 0.4);
        o.connect(g);
        g.connect(this.reverb);
        g.connect(this.master);
        o.start(now);
        o.stop(now + 2.8);
      }
    },

    ping: function () {
      if (!this.on || !this.ctx) return;
      this.chime(0.25);
    },

    tick: function (time) {
      if (!this.on || !this.ctx) return;
      if (time - this.lastBeat > this.beatInterval) {
        this.lastBeat = time;
        var s = this.scene;
        if (s === 0 || s === 12) this.drum(0.18);
        else if (s === 10) this.drum(0.85);
        else if (s === 1 || s === 5) this.drum(0.55);
        else this.drum(0.28);
      }
    }
  };

  JG.Audio = Audio;
})(window);
