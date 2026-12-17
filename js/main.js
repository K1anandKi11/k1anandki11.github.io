(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  /* ================= 通用：入场 / 微光 / 数字 / 时钟 / 日历 / 热力图 ================= */

  // 错落入场
  var items = $$('.bar,.nav,.widget,.bio,.section,.page-box,.foot');
  items.forEach(function (el, i) {
    el.classList.add('rise');
    el.style.animationDelay = (i * 0.035).toFixed(3) + 's';
  });

  // 统计数字滚动
  $$('.stats .num').forEach(function (n) {
    var raw = n.textContent, target = parseInt(raw, 10);
    if (isNaN(target)) return;
    var pad2 = raw.length === 2 && raw.charAt(0) === '0';
    var t0 = null, dur = 900;
    function step(ts) {
      if (t0 === null) t0 = ts;
      var k = Math.min(1, (ts - t0) / dur);
      var e = 1 - Math.pow(1 - k, 3);
      var v = Math.round(target * e);
      n.textContent = pad2 && v < 10 ? '0' + v : String(v);
      if (k < 1) requestAnimationFrame(step); else n.textContent = raw;
    }
    n.textContent = pad2 ? '00' : '0';
    requestAnimationFrame(step);
    setTimeout(function () { n.textContent = raw; }, 1200);
  });

  // 一言：每次刷新随机一句，且不与上一次重复
  var quoteEl = $('quoteText');
  if (quoteEl) {
    var QUOTES = [
      '保持好奇，保持深耕。<br>把时间花在让你变强的事情上。',
      '读过的书会忘，踩过的坑不会。<br>所以多动手，少空想。',
      '慢就是快。<br>把一件事做透，胜过十件事做过。',
      '今天的笔记，是明天自己的答案。<br>写下来，就算存档成功。',
      '别急着找捷径。<br>先搞清楚它为什么会这样。',
      '所有的「突然懂了」，<br>都是长期盯着同一个问题的结果。',
      '漏洞不在工具里，在思路的缝隙里。<br>换个角度再看一遍。',
      '保持输出，比保持完美更重要。<br>先写，再改。',
      '把复杂的东西讲清楚，<br>才算真的学会。',
      '好奇心是最好的调试器。<br>再问一个为什么。',
      '不积跬步，无以至千里。<br>今天也往前挪一点。',
      '记录不是为了展示，<br>是为了让未来的自己少走弯路。',
      '保持耐心，保持手感。<br>手感是练出来的，不是等出来的。'
    ];
    var last = -1;
    try { last = parseInt(localStorage.getItem('ma_quote_idx'), 10); } catch (e) {}
    if (isNaN(last) || last < 0 || last >= QUOTES.length) last = -1;
    var qi = Math.floor(Math.random() * QUOTES.length);
    if (QUOTES.length > 1 && qi === last) qi = (qi + 1 + Math.floor(Math.random() * (QUOTES.length - 1))) % QUOTES.length;
    quoteEl.innerHTML = QUOTES[qi];
    try { localStorage.setItem('ma_quote_idx', String(qi)); } catch (e) {}
  }

  // 时钟
  var clk = $('clk'), dt = $('dt');
  if (clk && dt) {
    function pad(n) { return n < 10 ? '0' + n : '' + n; }
    function tick() {
      var d = new Date();
      clk.textContent = pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds());
      var w = ['日','一','二','三','四','五','六'][d.getDay()];
      dt.textContent = d.getFullYear() + '.' + pad(d.getMonth() + 1) + '.' + pad(d.getDate()) + '  星期' + w;
    }
    tick(); setInterval(tick, 1000);
  }

  // 贡献热力：按真实文章日期映射到过去 20 周（7 行=星期，20 列=周，与 GitHub 贡献图一致）
  var heat = $('heat');
  if (heat) {
    var today = new Date(); today.setHours(0, 0, 0, 0);
    var endSun = new Date(today); endSun.setDate(endSun.getDate() - endSun.getDay()); // 本周周日
    var start = new Date(endSun); start.setDate(start.getDate() - 19 * 7);          // 往前 19 周

    var keyOf = function (d) {
      return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
    };
    // 真实文章按天计数（p.d 形如 2026.12.17）
    var byDay = {};
    (window.__POSTS__ || []).forEach(function (p) {
      var m = /^(\d{4})\.(\d{2})\.(\d{2})$/.exec(p.d || '');
      if (!m) return;
      var k = m[1] + '-' + m[2] + '-' + m[3];
      byDay[k] = (byDay[k] || 0) + 1;
    });

    var cells = [], inWindow = 0;
    // grid 按行填充：row=星期几(0=日)，col=第几周(0..19)
    for (var row = 0; row < 7; row++) {
      for (var col = 0; col < 20; col++) {
        var d = new Date(start); d.setDate(d.getDate() + col * 7 + row);
        var key = keyOf(d), future = d.getTime() > today.getTime();
        var n = future ? 0 : (byDay[key] || 0);
        if (!future) inWindow += n;
        // 0 篇=h1(空)，1=h2，2=h3，3=h4，>=4=h5
        var lv = n === 0 ? 0 : n === 1 ? 1 : n === 2 ? 2 : n === 3 ? 3 : 4;
        var cell = document.createElement('i');
        cell.className = 'h' + (lv + 1) + (future ? ' void' : '');
        cell.title = key.replace(/-/g, '.') + ' · ' + (future ? '未到' : n + ' 篇');
        heat.appendChild(cell);
        cells.push(cell);
      }
    }
    // 逐格点亮，保留原有动效
    cells.forEach(function (c, k) {
      setTimeout(function () { c.classList.add('on'); }, 260 + k * 5);
    });
    var cap = $('heatCap');
    if (cap) cap.textContent = '过去 20 周 · ' + inWindow + ' 篇';
  }

  // 漂浮微光点
  var sparks = $('sparks');
  if (sparks) {
    for (var s = 0; s < 18; s++) {
      var sp = document.createElement('span');
      sp.className = 'spark';
      sp.style.left = (Math.random() * 100).toFixed(2) + '%';
      sp.style.bottom = (-10 - Math.random() * 30).toFixed(2) + 'px';
      var dur = 12 + Math.random() * 14;
      sp.style.animationDuration = dur.toFixed(2) + 's';
      sp.style.animationDelay = (-Math.random() * dur).toFixed(2) + 's';
      var sz = 1.5 + Math.random() * 1.8;
      sp.style.width = sz.toFixed(1) + 'px';
      sp.style.height = sz.toFixed(1) + 'px';
      sparks.appendChild(sp);
    }
  }

  /* ================= 首页：列表 / 搜索 / 翻页 / 覆盖层详情 ================= */
  var POSTS = window.__POSTS__ || [];
  var listEl = $('postList');

  // 阅读进度 + 目录高亮（覆盖层 & 独立页通用）—— 目录项动态取
  function bindScroll(scrollEl) {
    if (!scrollEl) return;
    scrollEl.addEventListener('scroll', function () {
      var max = scrollEl.scrollHeight - scrollEl.clientHeight;
      var pct = max > 0 ? (scrollEl.scrollTop / max * 100) : 100;
      var pctRound = Math.round(pct);
      var p = $('prog'); if (p) p.style.width = pct.toFixed(1) + '%';
      var pp = $('progPct'); if (pp) pp.textContent = pctRound;
      var pb = $('progBar'); if (pb) pb.style.width = pct.toFixed(1) + '%';
      var ps = $('progStatus'); if (ps) ps.textContent = pctRound >= 100 ? '已读完' : pctRound < 5 ? '开始阅读' : '阅读中';
      var active = '';
      $$('#toc a').forEach(function (a) {
        var el = $(a.getAttribute('data-t'));
        if (el && el.getBoundingClientRect().top < 220) active = a.getAttribute('data-t');
      });
      $$('#toc a').forEach(function (a) {
        a.classList.toggle('on', a.getAttribute('data-t') === active);
      });
    }, { passive: true });
  }

  if (listEl) {
    var PS = 10, page = 1;
    var pagerEl = $('pager'), qEl = $('q'), cntEl = $('postCount'), labelEl = $('cmdLabel');

    function render() {
      var q = qEl.value.trim().toLowerCase();
      var filtered = POSTS.filter(function (p) {
        return !q || (p.t + ' ' + p.g + ' ' + p.tags.join(' ') + ' ' + p.s + ' ' + p.d).toLowerCase().indexOf(q) >= 0;
      });
      var pages = Math.max(1, Math.ceil(filtered.length / PS));
      if (page > pages) page = pages;
      if (page < 1) page = 1;
      var start = (page - 1) * PS;
      var slice = filtered.slice(start, start + PS);
      var html = slice.map(function (p, i) {
        return '<li class="rise" style="animation-delay:' + (i * 0.045).toFixed(3) + 's">' +
          '<a href="' + p.u + '" data-idx="' + POSTS.indexOf(p) + '"><span class="date">' + p.d + '</span>' +
          '<span class="title">' + p.t + ' <span class="arrow">→</span></span>' +
          '<span class="tag">' + p.g + '</span>' +
          '<span class="sub">' + p.s + '</span></a></li>';
      }).join('');
      if (!slice.length) html = '<li class="empty">没有匹配的文章，换个关键词试试</li>';
      listEl.innerHTML = html;
      cntEl.textContent = q ? filtered.length + ' results' : filtered.length + ' entries';
      labelEl.textContent = q ? 'grep -i "' + qEl.value.trim() + '" ./posts' : 'ls ./posts';
      var ph = '<button type="button" data-p="prev"' + (page === 1 ? ' disabled' : '') + '>[&lt;]</button>';
      for (var i = 1; i <= pages; i++) {
        ph += '<button type="button" data-p="' + i + '"' + (i === page ? ' class="on"' : '') + '>' + i + '</button>';
      }
      ph += '<button type="button" data-p="next"' + (page === pages ? ' disabled' : '') + '>[&gt;]</button>';
      ph += '<span class="info">第 ' + page + ' / ' + pages + ' 页</span>';
      pagerEl.innerHTML = ph;
    }

    qEl.addEventListener('input', function () { page = 1; render(); });
    $('clr').addEventListener('click', function () { qEl.value = ''; page = 1; render(); qEl.focus(); });
    pagerEl.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b || b.disabled) return;
      var p = b.getAttribute('data-p');
      if (p === 'prev') page--; else if (p === 'next') page++; else page = parseInt(p, 10);
      render();
      var sec = $('posts');
      window.scrollTo({ top: sec.getBoundingClientRect().top + window.pageYOffset - 92, behavior: 'smooth' });
    });
    document.addEventListener('keydown', function (e) {
      var typing = document.activeElement === qEl;
      if ((e.key === '/' && !typing) || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k')) {
        e.preventDefault(); qEl.focus(); qEl.select();
      } else if (e.key === 'Escape' && typing) {
        qEl.value = ''; page = 1; render(); qEl.blur();
      }
    });
    render();

    /* ============ 首页覆盖层：文章详情 ============ */
    var AV = $('articleView');
    var tocIds = [];

    function openArticle(idx) {
      if (!AV || idx < 0 || idx >= POSTS.length) return;
      var p = POSTS[idx];
      $('crumbTag').textContent = p.g;
      $('postTitle').textContent = p.t;
      $('postMeta').innerHTML =
        '<span class="m">' + p.d + '</span><span class="m">' + p.g + '</span>' +
        '<span>约 ' + p.words + ' 字</span><span>阅读约 ' + p.read + ' 分钟</span>';
      var bodyEl = $('postBody');
      bodyEl.innerHTML = p.c; // 真实正文
      // 正文缓慢错落浮现（仅前若干元素设延迟，避免长文等待过久）
      Array.prototype.slice.call(bodyEl.children).forEach(function (el, i) {
        el.style.animationDelay = (0.2 + Math.min(i, 11) * 0.06).toFixed(3) + 's';
      });
      // 从真实正文生成目录
      tocIds = [];
      var tocHtml = '';
      $$('h2,h3', bodyEl).forEach(function (h, i) {
        var id = 'vsec-' + i;
        h.id = id;
        var text = h.textContent.replace(/^\$\s*/, '').replace(/^#\s*/, '').trim();
        tocIds.push(id);
        tocHtml += '<a data-t="' + id + '" style="padding-left:' + (h.tagName === 'H3' ? 22 : 10) + 'px">' + text + '</a>';
      });
      $('toc').innerHTML = tocHtml || '<a href="javascript:;">本文无小标题</a>';
      $('postTags').innerHTML = p.tags.length
        ? p.tags.map(function (t) { return '<span>#' + t + '</span>'; }).join('')
        : '<span>' + p.g + '</span>';
      // 上一篇 / 下一篇
      var prev = POSTS[idx - 1], next = POSTS[idx + 1];
      $('postNav').innerHTML =
        (prev ? '<a data-go="' + (idx - 1) + '"><small>← 上一篇</small>' + prev.t + '</a>' : '<a><small>← 上一篇</small>已经是第一篇</a>') +
        (next ? '<a data-go="' + (idx + 1) + '"><small>下一篇 →</small>' + next.t + '</a>' : '<a><small>下一篇 →</small>已经是最后一篇</a>');
      // 左栏档案
      $('fDate').textContent = p.d;
      $('fCat').textContent = p.g;
      $('fWords').textContent = '约 ' + p.words + ' 字';
      $('fRead').textContent = '约 ' + p.read + ' 分钟';
      $('fViews').textContent = (1280 + idx * 137) + ' 次';
      $('sideTags').innerHTML = p.tags.length
        ? p.tags.map(function (t) { return '<a>#' + t + '</a>'; }).join('')
        : '<a>' + p.g + '</a>';
      // 快捷跳转
      var jp = $('jumpPrev'), jn = $('jumpNext');
      jp.setAttribute('data-go', prev ? (idx - 1) : idx); jp.querySelector('span').textContent = prev ? prev.t : '已是第一篇';
      jn.setAttribute('data-go', next ? (idx + 1) : idx); jn.querySelector('span').textContent = next ? next.t : '已是最后一篇';
      // 进度归零
      $('progPct').textContent = '0'; $('progBar').style.width = '0%';
      $('progStatus').textContent = '开始阅读'; $('progWords').textContent = '约 ' + p.words + ' 字';
      $('prog').style.width = '0%';
      // 相关文章：优先同标签/分类
      var others = POSTS.filter(function (x, i) {
        return i !== idx && (x.g === p.g || x.tags.some(function (t) { return p.tags.indexOf(t) >= 0; }));
      }).slice(0, 2);
      if (!others.length) others = POSTS.filter(function (x, i) { return i !== idx; }).slice(0, 2);
      ['rel1', 'rel2'].forEach(function (id, i) {
        var a = $(id);
        if (others[i]) { a.textContent = others[i].t; a.setAttribute('data-go', POSTS.indexOf(others[i])); a.style.display = 'block'; }
        else a.style.display = 'none';
      });
      AV.scrollTop = 0;
      AV.classList.add('open');
      document.body.style.overflow = 'hidden';
    }
    function closeArticle() {
      if (!AV) return;
      AV.classList.remove('open');
      document.body.style.overflow = '';
    }

    // 点击列表文章打开（真实链接：拦截站内导航，改为覆盖层展示）
    listEl.addEventListener('click', function (e) {
      var a = e.target.closest('a[href]');
      if (!a) return;
      e.preventDefault();
      var href = a.getAttribute('href');
      var idx = POSTS.findIndex(function (p) { return p.u === href; });
      if (idx >= 0) openArticle(idx);
      else window.location.href = href;
    });
    var backTopEl = $('backTop');
    if (backTopEl) backTopEl.addEventListener('click', closeArticle);
    $('toc').addEventListener('click', function (e) {
      var a = e.target.closest('a[data-t]');
      if (!a) return;
      var target = $(a.getAttribute('data-t'));
      if (target) AV.scrollTo({ top: target.offsetTop - 110, behavior: 'smooth' });
    });
    AV.addEventListener('click', function (e) {
      var a = e.target.closest('[data-go]');
      if (a) { openArticle(parseInt(a.getAttribute('data-go'), 10)); return; }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && AV.classList.contains('open')) closeArticle();
    });
    bindProgress(AV, function () { return tocIds; });
  }

  /* ============ 独立文章页：进度条 + 目录 ============ */
  var standalone = document.querySelector('.article-view.standalone');
  if (standalone) {
    var tocEl = $('toc');
    if (tocEl) tocEl.addEventListener('click', function (e) {
      var a = e.target.closest('a[data-t]');
      if (!a) return;
      var t = $(a.getAttribute('data-t'));
      if (t) window.scrollTo({ top: t.getBoundingClientRect().top + window.pageYOffset - 110, behavior: 'smooth' });
    });
    bindStandaloneProgress(standalone);
  }

  /* ============ 阅读进度（覆盖层：容器滚动） ============ */
  function bindProgress(container, getTocIds) {
    container.addEventListener('scroll', function () {
      var max = container.scrollHeight - container.clientHeight;
      var pct = max > 0 ? (container.scrollTop / max * 100) : 100;
      updateProgress(pct);
      highlightToc(getTocIds(), function (id) { return $(id); });
    }, { passive: true });
  }

  /* ============ 阅读进度（独立页：窗口滚动） ============ */
  function bindStandaloneProgress(container) {
    window.addEventListener('scroll', function () {
      var h = document.documentElement;
      var max = h.scrollHeight - h.clientHeight;
      var pct = max > 0 ? (h.scrollTop / max * 100) : 100;
      updateProgress(pct);
      highlightToc($$('#toc a').map(function (a) { return a.getAttribute('data-t'); }), function (id) { return $(id); });
    }, { passive: true });
  }

  function updateProgress(pct) {
    var r = Math.round(pct);
    if ($('prog')) $('prog').style.width = pct.toFixed(1) + '%';
    if ($('progPct')) $('progPct').textContent = r;
    if ($('progBar')) $('progBar').style.width = pct.toFixed(1) + '%';
    if ($('progStatus')) $('progStatus').textContent = r >= 100 ? '已读完' : r < 5 ? '开始阅读' : '阅读中';
  }

  function highlightToc(ids, resolver) {
    if (!ids || !ids.length) return;
    var active = ids[0];
    ids.forEach(function (id) {
      var el = resolver(id);
      if (el && el.getBoundingClientRect().top < 220) active = id;
    });
    $$('#toc a').forEach(function (a) {
      a.classList.toggle('on', a.getAttribute('data-t') === active);
    });
  }
})();
