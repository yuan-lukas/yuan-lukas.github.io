/* ========================================
   刘凯个人主页 — 交互脚本
   粒子动画 + 打字机 + 滚动动画 + 返回顶部
   ======================================== */

(function () {
  'use strict';

  // ---- 滚动监听：进度条动画 + 淡入动画 ----
  function onScroll() {
    var scrollY = window.scrollY + window.innerHeight;

    // 技能进度条
    document.querySelectorAll('.skill-bar-fill').forEach(function (bar) {
      var parent = bar.closest('.skill-card');
      if (!parent) return;
      var top = parent.getBoundingClientRect().top + window.scrollY;
      if (scrollY > top + 60 && !bar.classList.contains('filled')) {
        bar.classList.add('filled');
        bar.style.width = bar.getAttribute('data-width') || '0%';
      }
    });

    // 淡入元素
    document.querySelectorAll('.fade-in:not(.visible)').forEach(function (el) {
      var top = el.getBoundingClientRect().top + window.scrollY;
      if (scrollY > top + 40) {
        el.classList.add('visible');
      }
    });

    // 导航阴影
    var header = document.querySelector('.site-header');
    if (header) {
      if (window.scrollY > 10) {
        header.classList.add('scrolled');
      } else {
        header.classList.remove('scrolled');
      }
    }

    // 返回顶部按钮
    var btt = document.querySelector('.back-to-top');
    if (btt) {
      if (window.scrollY > 500) {
        btt.classList.add('visible');
      } else {
        btt.classList.remove('visible');
      }
    }
  }

  // ---- 粒子动画 ----
  function initParticles() {
    var canvas = document.getElementById('particles-canvas');
    if (!canvas) return;

    var ctx = canvas.getContext('2d');
    var particles = [];
    var maxParticles = 60;
    var w, h;

    function resize() {
      var section = canvas.parentElement;
      w = section.offsetWidth;
      h = section.offsetHeight;
      canvas.width = w;
      canvas.height = h;
    }

    function create() {
      for (var i = 0; i < maxParticles; i++) {
        particles.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.5,
          vy: (Math.random() - 0.5) * 0.5,
          r: Math.random() * 1.5 + 0.5,
          alpha: Math.random() * 0.5 + 0.2
        });
      }
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);

      for (var i = 0; i < particles.length; i++) {
        var p = particles[i];

        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,255,255,' + p.alpha + ')';
        ctx.fill();
      }

      // 连线
      for (var i = 0; i < particles.length; i++) {
        for (var j = i + 1; j < particles.length; j++) {
          var dx = particles[i].x - particles[j].x;
          var dy = particles[i].y - particles[j].y;
          var dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 100) {
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = 'rgba(255,255,255,' + (0.08 * (1 - dist / 100)) + ')';
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }

      requestAnimationFrame(draw);
    }

    resize();
    create();
    draw();
    window.addEventListener('resize', function () {
      resize();
      particles = [];
      create();
    });
  }

  // ---- 打字机效果 ----
  function initTypewriter() {
    var target = document.querySelector('.typewriter-target');
    var cursor = document.querySelector('.typewriter-cursor');
    if (!target || !cursor) return;

    var text = target.getAttribute('data-text') || '';
    var speed = parseInt(target.getAttribute('data-speed')) || 100;
    var index = 0;

    function type() {
      if (index < text.length) {
        target.textContent += text.charAt(index);
        index++;
        setTimeout(type, speed + Math.random() * 60);
      } else {
        cursor.style.animation = 'blink 0.8s step-end infinite';
      }
    }

    target.textContent = '';
    type();
  }

  // ---- 返回顶部按钮 ----
  function initBackToTop() {
    var existing = document.querySelector('.back-to-top');
    if (existing) return;

    var btn = document.createElement('a');
    btn.className = 'back-to-top';
    btn.href = '#';
    btn.innerHTML = '&#8593;';
    btn.title = '返回顶部';
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    document.body.appendChild(btn);
  }

  // ---- 初始化 ----
  window.addEventListener('DOMContentLoaded', function () {
    initParticles();
    initTypewriter();
    initBackToTop();
    onScroll();
  });

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
})();
