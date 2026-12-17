/* ============================================================
   TERMINAL THEME — 首页交互终端动画
   适用于 Hexo + Butterfly，通过 inject.bottom 注入
   ============================================================ */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 1. 全站 CRT 扫描线覆盖层 ---------- */
  function addOverlay() {
    if (document.querySelector('.crt-overlay')) return;
    var overlay = document.createElement('div');
    overlay.className = 'crt-overlay';
    document.body.appendChild(overlay);
  }

  /* ---------- 2. 导航栏标题改成终端风格 ---------- */
  function stylizeNav() {
    var siteName = document.querySelector('#nav .site-name');
    if (siteName) siteName.textContent = 'kian@security-lab:~$';
    var seo = document.querySelector('#page-header h1.title-seo');
    if (seo) seo.style.display = 'none';
  }

  /* ---------- 3. 判断是否首页 ---------- */
  function isHome() {
    var p = window.location.pathname;
    return p === '/' || p === '/index.html';
  }

  /* ---------- 4. 终端内容：每行由若干片段组成 ---------- */
  // 片段类型: prompt(绿暗) / cmd(青) / out(绿) / accent(黄) / dim(暗绿)
  var PROMPT = 'kian@security-lab:~$';
  var LINES = [
    [{ t: 'dim', s: 'Last login: today on ttys001' }],
    [],
    [{ t: 'prompt', s: PROMPT }, { t: 'cmd', s: ' whoami' }],
    [{ t: 'out', s: '> 网络安全学习者 / CTF Player / 渗透测试爱好者' }],
    [],
    [{ t: 'prompt', s: PROMPT }, { t: 'cmd', s: ' cat /etc/motd' }],
    [{ t: 'out', s: '> 记录网络安全学习笔记、技术文章与生活随笔' }],
    [],
    [{ t: 'prompt', s: PROMPT }, { t: 'cmd', s: ' ls ./blog' }],
    [{ t: 'out', s: '> CTF · Web安全 · 二进制 · 编程开发 · 更多' }],
    [],
    [{ t: 'prompt', s: PROMPT }, { t: 'cmd', s: ' ./start.sh' }],
    [{ t: 'accent', s: '[ OK ] 系统就绪，欢迎来到我的博客。' }],
    [],
    [{ t: 'prompt', s: PROMPT }, { 'cursor-after': true }]
  ];

  /* ---------- 5. 构建终端 DOM ---------- */
  function buildWindow() {
    var hero = document.createElement('div');
    hero.className = 'term-hero';
    hero.innerHTML =
      '<div class="term-window">' +
        '<div class="term-titlebar">' +
          '<span class="term-dot d1"></span>' +
          '<span class="term-dot d2"></span>' +
          '<span class="term-dot d3"></span>' +
          '<span class="term-title">kian@security-lab — bash — 80×24</span>' +
        '</div>' +
        '<div class="term-body"><div class="term-lines"></div></div>' +
      '</div>';

    // 作为 #content-inner 的兄弟节点插入到它前面，彻底脱离三栏布局
    var main = document.getElementById('content-inner');
    if (main && main.parentNode) {
      main.parentNode.insertBefore(hero, main);
    } else {
      document.body.appendChild(hero);
    }
    return hero.querySelector('.term-lines');
  }

  /* ---------- 6. 打字机 ---------- */
  function typeWriter(container) {
    var lineIndex = 0;   // 当前行
    var segIndex = 0;    // 当前片段
    var charIndex = 0;   // 当前字符
    var rowEl = null;    // 当前行的 DOM
    var segEl = null;    // 当前片段的 DOM
    var skip = false;
    var timer = null;

    var cursor = document.createElement('span');
    cursor.className = 'term-cursor';

    function classOf(t) { return 'term-seg ' + (t || 'out'); }

    // 完整渲染（跳过 / 无障碍降级）
    function renderAll() {
      container.innerHTML = '';
      LINES.forEach(function (segs) {
        var row = document.createElement('div');
        row.className = 'term-line';
        segs.forEach(function (seg) {
          if (seg['cursor-after']) return;
          var s = document.createElement('span');
          s.className = classOf(seg.t);
          s.textContent = seg.s;
          row.appendChild(s);
        });
        container.appendChild(row);
      });
      var lastRow = document.createElement('div');
      lastRow.className = 'term-line';
      lastRow.appendChild(cursor);
      container.appendChild(lastRow);
      addHint();
    }

    function addHint() {
      if (container.querySelector('.term-hint')) return;
      var hint = document.createElement('div');
      hint.className = 'term-hint';
      hint.innerHTML = '// 点击任意位置跳过动画 · 向下滚动浏览文章 ↓';
      container.appendChild(hint);
    }

    function finish() {
      var lastRow = document.createElement('div');
      lastRow.className = 'term-line';
      lastRow.appendChild(cursor);
      container.appendChild(lastRow);
      addHint();
    }

    // 开始新的一行
    function beginLine() {
      rowEl = document.createElement('div');
      rowEl.className = 'term-line';
      container.appendChild(rowEl);
      segIndex = 0;
      charIndex = 0;
      typeSeg();
    }

    // 打字当前片段
    function typeSeg() {
      if (skip) return renderAll();
      var line = LINES[lineIndex];

      if (!line || segIndex >= line.length) {
        lineIndex++;
        segIndex = 0;
        charIndex = 0;
        if (lineIndex >= LINES.length) { timer = setTimeout(finish, 120); return; }
        timer = setTimeout(beginLine, 180);
        return;
      }

      var seg = line[segIndex];

      // 纯光标标记
      if (seg['cursor-after']) {
        rowEl.appendChild(cursor);
        segIndex++;
        timer = setTimeout(typeSeg, 60);
        return;
      }

      // 新建片段 DOM
      if (charIndex === 0) {
        segEl = document.createElement('span');
        segEl.className = classOf(seg.t);
        rowEl.appendChild(segEl);
      }

      if (charIndex < seg.s.length) {
        segEl.textContent += seg.s.charAt(charIndex);
        charIndex++;
        var speed = (seg.t === 'prompt' || seg.t === 'cmd') ? 38 : 20;
        timer = setTimeout(typeSeg, speed);
      } else {
        segIndex++;
        charIndex = 0;
        timer = setTimeout(typeSeg, 30);
      }
    }

    // 点击跳过
    document.addEventListener('click', function once() {
      if (skip) return;
      skip = true;
      if (timer) clearTimeout(timer);
      renderAll();
      document.removeEventListener('click', once);
    });

    if (reduceMotion) {
      renderAll();
    } else {
      beginLine();
    }
  }

  /* ---------- 7. 启动 ---------- */
  function init() {
    addOverlay();
    stylizeNav();
    if (isHome()) {
      var container = buildWindow();
      if (container) typeWriter(container);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
