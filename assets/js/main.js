/* ========================================
   刘凯个人主页 — 高级交互脚本
   鼠标追踪光晕 · 3D倾斜卡片 · 故障文字 · 增强粒子
   ======================================== */
(function () {
  'use strict';

  var mouseX = -1000, mouseY = -1000;

  // ---- 鼠标追踪 ----
  document.addEventListener('mousemove', function (e) {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });

  // ---- 滚动处理 ----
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

    // 淡入
    document.querySelectorAll('.fade-in:not(.visible)').forEach(function (el) {
      var top = el.getBoundingClientRect().top + window.scrollY;
      if (scrollY > top + 60) el.classList.add('visible');
    });

    // 导航阴影
    var header = document.querySelector('.site-header');
    if (header) {
      header.classList.toggle('scrolled', window.scrollY > 10);
    }

    // 返回顶部
    var btt = document.querySelector('.back-to-top');
    if (btt) {
      btt.classList.toggle('visible', window.scrollY > 500);
    }
  }

  /* ========================================
     粒子动画 — 增强版（多色 + 连线 + 脉冲）
     ======================================== */
  function initParticles() {
    var canvas = document.getElementById('particles-canvas');
    if (!canvas) return;

    var ctx = canvas.getContext('2d');
    var particles = [];
    var maxParticles = 70;
    var w, h;

    function resize() {
      var section = canvas.parentElement;
      w = section.offsetWidth;
      h = section.offsetHeight;
      canvas.width = w;
      canvas.height = h;
    }

    function create() {
      particles = [];
      var colors = [
        'rgba(99, 102, 241, ALPHA)',
        'rgba(168, 85, 247, ALPHA)',
        'rgba(6, 182, 212, ALPHA)',
        'rgba(255, 255, 255, ALPHA)'
      ];
      for (var i = 0; i < maxParticles; i++) {
        var colorTemplate = colors[Math.floor(Math.random() * colors.length)];
        particles.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.6,
          vy: (Math.random() - 0.5) * 0.6,
          r: Math.random() * 2 + 0.8,
          alpha: Math.random() * 0.5 + 0.2,
          color: colorTemplate,
          pulse: Math.random() * Math.PI * 2
        });
      }
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);

      var time = Date.now() * 0.001;

      for (var i = 0; i < particles.length; i++) {
        var p = particles[i];
        p.pulse += 0.02;
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < -10) p.x = w + 10;
        if (p.x > w + 10) p.x = -10;
        if (p.y < -10) p.y = h + 10;
        if (p.y > h + 10) p.y = -10;

        var pulseAlpha = p.alpha + Math.sin(p.pulse) * 0.15;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.color.replace('ALPHA', Math.max(0, Math.min(1, pulseAlpha)));
        ctx.fill();
      }

      // 连线（仅对近的粒子）
      for (var i = 0; i < particles.length; i++) {
        for (var j = i + 1; j < particles.length; j++) {
          var dx = particles[i].x - particles[j].x;
          var dy = particles[i].y - particles[j].y;
          var dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 120) {
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            var lineAlpha = 0.06 * (1 - dist / 120);
            ctx.strokeStyle = 'rgba(99, 102, 241, ' + lineAlpha + ')';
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
      create();
    });
  }

  /* ========================================
     Hero 鼠标追踪光晕
     ======================================== */
  function initHeroGlow() {
    var hero = document.querySelector('.hero-section');
    if (!hero) return;

    var glow = document.createElement('div');
    glow.className = 'hero-glow';
    hero.appendChild(glow);

    hero.addEventListener('mousemove', function (e) {
      var rect = hero.getBoundingClientRect();
      var x = e.clientX - rect.left;
      var y = e.clientY - rect.top;
      glow.style.left = x + 'px';
      glow.style.top = y + 'px';
      glow.style.opacity = '1';
    });

    hero.addEventListener('mouseleave', function () {
      glow.style.opacity = '0';
    });

    // 如果没有鼠标移动，默认显示光晕在头像位置
    hero.addEventListener('mouseenter', function () {
      if (glow.style.opacity === '0' || !glow.style.left) {
        glow.style.left = '50%';
        glow.style.top = '35%';
        glow.style.opacity = '0.6';
      }
    });
  }

  /* ========================================
     3D 卡片倾斜效果
     ======================================== */
  function init3DTilt() {
    document.querySelectorAll('.project-card').forEach(function (card) {
      card.addEventListener('mousemove', function (e) {
        var rect = card.getBoundingClientRect();
        var x = e.clientX - rect.left;
        var y = e.clientY - rect.top;
        var centerX = rect.width / 2;
        var centerY = rect.height / 2;
        var rotateX = ((y - centerY) / centerY) * -8;
        var rotateY = ((x - centerX) / centerX) * 8;

        card.style.transform = 'perspective(800px) rotateX(' + rotateX + 'deg) rotateY(' + rotateY + 'deg) scale3d(1.02, 1.02, 1.02)';
      });

      card.addEventListener('mouseleave', function () {
        card.style.transform = 'perspective(800px) rotateY(0deg) rotateX(0deg) scale3d(1, 1, 1)';
      });
    });
  }

  /* ========================================
     故障文字效果 — 间歇触发
     ======================================== */
  function initGlitch() {
    var glitchEl = document.querySelector('.glitch-text');
    if (!glitchEl) return;

    var text = glitchEl.textContent.trim();
    glitchEl.setAttribute('data-text', text);

    function triggerGlitch() {
      glitchEl.classList.add('glitching');
      setTimeout(function () {
        glitchEl.classList.remove('glitching');
      }, 200);
    }

    // 每 3~6 秒随机触发一次
    function scheduleNext() {
      var delay = 3000 + Math.random() * 4000;
      setTimeout(function () {
        triggerGlitch();
        scheduleNext();
      }, delay);
    }

    scheduleNext();
  }

  /* ========================================
     打字机效果
     ======================================== */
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
        setTimeout(type, speed + Math.random() * 50);
      } else {
        cursor.style.animation = 'blink 0.8s step-end infinite';
      }
    }

    target.textContent = '';
    type();
  }

  /* ========================================
     返回顶部按钮
     ======================================== */
  function initBackToTop() {
    if (document.querySelector('.back-to-top')) return;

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

  /* ========================================
     初始化
     ======================================== */
  window.addEventListener('DOMContentLoaded', function () {
    initParticles();
    initHeroGlow();
    init3DTilt();
    initGlitch();
    initTypewriter();
    initBackToTop();
    onScroll();
  });

  window.addEventListener('scroll', onScroll, { passive: true });
})();
