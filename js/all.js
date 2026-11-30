// ============================================================
// HCKIDS 全站共用 JS（CLAUDE.md §2：全站只有一份 all.js）
// 每段為獨立 IIFE，開頭註明用途，進場先判斷頁面有無對應元素
// ============================================================

// 共用區塊載入器：fetch [data-layout] 插槽，完成後派發 layout:loaded
(function () {
  var slots = document.querySelectorAll('[data-layout]');
  if (!slots.length) { return; }

  var tasks = [];
  slots.forEach(function (slot) {
    var src = slot.getAttribute('data-layout');
    tasks.push(
      fetch(src).then(function (res) {
        return res.text();
      }).then(function (html) {
        slot.innerHTML = html;
      })
    );
  });

  Promise.all(tasks).then(function () {
    document.dispatchEvent(new CustomEvent('layout:loaded'));
  });
})();

// 主選單目前頁面高光：比對 <body data-nav> 與 header 靜態選單的 data-unit
(function () {
  function init() {
    var nav = document.getElementById('mainNav');
    var currentUnit = document.body.getAttribute('data-nav');
    if (!nav || !currentUnit) { return; }

    var item = nav.querySelector('[data-unit="' + currentUnit + '"]');
    if (!item) { return; }

    item.classList.add('is-current');
    var btn = item.querySelector('.navBtn');
    if (btn) { btn.setAttribute('aria-current', 'page'); }
  }

  document.addEventListener('layout:loaded', init);
})();

// 字級切換：小／中／大，存 localStorage hcKidsFontSize（design.md §7.12）
(function () {
  var KEY = 'hcKidsFontSize';
  var SCALES = { s: 1, m: 1.15, l: 1.3 };

  function apply(size) {
    document.documentElement.style.setProperty('--font-scale', SCALES[size] || 1);
    document.querySelectorAll('.fontSizeGroup button, .fontSizeRow button').forEach(function (btn) {
      btn.setAttribute('aria-pressed', btn.getAttribute('data-fs') === size ? 'true' : 'false');
    });
    document.dispatchEvent(new CustomEvent('fontsize:changed'));
  }

  function init() {
    var groups = document.querySelectorAll('.fontSizeGroup, .fontSizeRow');
    if (!groups.length) { return; }

    apply(localStorage.getItem(KEY) || 'm');

    groups.forEach(function (group) {
      group.addEventListener('click', function (e) {
        var btn = e.target.closest('button[data-fs]');
        if (!btn) { return; }
        var size = btn.getAttribute('data-fs');
        localStorage.setItem(KEY, size);
        apply(size);
      });
    });
  }

  document.addEventListener('layout:loaded', init);
})();

// Header 黏頂縮合：量測高度寫入 --hd-h，捲動時加 is-stuck／is-compact（切版注意事項.md §1）
(function () {
  function init() {
    var header = document.getElementById('siteHeader');
    if (!header) { return; }

    var root = document.documentElement;

    function measure() {
      root.style.setProperty('--hd-h', header.offsetHeight + 'px');
    }

    function onScroll() {
      header.classList.toggle('is-stuck', window.scrollY > 10);
      header.classList.toggle('is-compact', window.scrollY > 40);
      measure();
    }

    measure();
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', measure);
    document.addEventListener('fontsize:changed', measure);
  }

  document.addEventListener('layout:loaded', init);
})();

// 桌機主選單下拉：點擊展開、點外部或 Esc 收合
(function () {
  function closeAll(nav) {
    nav.querySelectorAll('.navBtn[aria-expanded="true"]').forEach(function (btn) {
      btn.setAttribute('aria-expanded', 'false');
      var panel = document.getElementById(btn.getAttribute('aria-controls'));
      if (panel) { panel.hidden = true; }
    });
  }

  function init() {
    var nav = document.getElementById('mainNav');
    if (!nav) { return; }

    nav.addEventListener('click', function (e) {
      var btn = e.target.closest('.navBtn');
      if (!btn) { return; }
      var panel = document.getElementById(btn.getAttribute('aria-controls'));
      var wasOpen = btn.getAttribute('aria-expanded') === 'true';
      closeAll(nav);
      if (!wasOpen && panel) {
        btn.setAttribute('aria-expanded', 'true');
        panel.hidden = false;
      }
    });

    document.addEventListener('click', function (e) {
      if (!nav.contains(e.target)) { closeAll(nav); }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { closeAll(nav); }
    });
  }

  document.addEventListener('layout:loaded', init);
})();

// 手機選單開關（design.md §5.4）
(function () {
  function init() {
    var openBtn = document.getElementById('menuOpenBtn');
    var closeBtn = document.getElementById('menuCloseBtn');
    var menu = document.getElementById('mobileMenu');
    var backTop = document.getElementById('backTopBtn');
    if (!openBtn || !menu) { return; }

    function openMenu() {
      menu.classList.add('is-open');
      openBtn.setAttribute('aria-expanded', 'true');
      if (backTop) { backTop.classList.add('is-menu-open'); }
      document.body.style.overflow = 'hidden';
      if (closeBtn) { closeBtn.focus(); }
    }

    function closeMenu() {
      menu.classList.remove('is-open');
      openBtn.setAttribute('aria-expanded', 'false');
      if (backTop) { backTop.classList.remove('is-menu-open'); }
      document.body.style.overflow = '';
      openBtn.focus();
    }

    openBtn.addEventListener('click', openMenu);
    if (closeBtn) { closeBtn.addEventListener('click', closeMenu); }

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.classList.contains('is-open')) { closeMenu(); }
    });
  }

  document.addEventListener('layout:loaded', init);
})();

// 手機手風琴選單：單一展開（CLAUDE.md §2，參考 MobileMenu 畫布邏輯）
(function () {
  function init() {
    var accordion = document.getElementById('mobileNav');
    if (!accordion) { return; }

    accordion.addEventListener('click', function (e) {
      var btn = e.target.closest('.navBtn');
      if (!btn) { return; }
      var wasOpen = btn.getAttribute('aria-expanded') === 'true';

      accordion.querySelectorAll('.navBtn[aria-expanded="true"]').forEach(function (b) {
        b.setAttribute('aria-expanded', 'false');
        var p = document.getElementById(b.getAttribute('aria-controls'));
        if (p) { p.hidden = true; }
      });

      if (!wasOpen) {
        btn.setAttribute('aria-expanded', 'true');
        var panel = document.getElementById(btn.getAttribute('aria-controls'));
        if (panel) { panel.hidden = false; }
      }
    });
  }

  document.addEventListener('layout:loaded', init);
})();

// 回到頂部：捲動 400px 後顯示，點擊回頂並將焦點移至跳轉連結（ACCESSIBILITY.md §8）
(function () {
  function init() {
    var btn = document.getElementById('backTopBtn');
    if (!btn) { return; }

    var skipLink = document.querySelector('a.focusable[href="#goCenter"]');

    function onScroll() {
      btn.classList.toggle('is-visible', window.scrollY > 400);
    }

    btn.addEventListener('click', function () {
      var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
      if (skipLink) { skipLink.focus(); }
    });

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  document.addEventListener('layout:loaded', init);
})();

// 首頁主視覺輪播（design.md §7.13、ACCESSIBILITY.md §7）
(function () {
  function init() {
    var carousel = document.getElementById('heroCarousel');
    if (!carousel) { return; }

    var slides = Array.prototype.slice.call(carousel.querySelectorAll('.slide'));
    var prevBtn = carousel.querySelector('[data-hero-prev]');
    var nextBtn = carousel.querySelector('[data-hero-next]');
    var pauseBtn = carousel.querySelector('[data-hero-pause]');
    var counter = carousel.querySelector('[data-hero-counter]');
    var status = carousel.querySelector('[data-hero-status]');
    if (!slides.length || !prevBtn || !nextBtn || !pauseBtn || !counter || !status) { return; }

    var index = 0;
    var timer = null;
    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var playing = !reduceMotion;

    var playIcon = '<svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M8 5v14"></path><path d="M16 5v14"></path></svg>暫停';
    var pauseIcon = '<svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M6 4l15 8-15 8V4z"></path></svg>播放';

    function render() {
      slides.forEach(function (slide, i) {
        slide.classList.toggle('is-active', i === index);
      });
      counter.textContent = (index + 1) + ' / ' + slides.length;
    }

    function go(step, announce) {
      index = (index + step + slides.length) % slides.length;
      render();
      if (announce) {
        status.textContent = slides[index].getAttribute('aria-label');
      }
    }

    function stop() {
      if (timer) { clearInterval(timer); timer = null; }
    }

    function start() {
      if (reduceMotion) { return; }
      stop();
      timer = setInterval(function () { go(1); }, 6000);
    }

    function setPlaying(next) {
      playing = next;
      pauseBtn.innerHTML = playing ? playIcon : pauseIcon;
      pauseBtn.setAttribute('aria-label', playing ? '暫停輪播' : '播放輪播');
      if (playing) { start(); } else { stop(); }
    }

    prevBtn.addEventListener('click', function () { go(-1, true); });
    nextBtn.addEventListener('click', function () { go(1, true); });
    pauseBtn.addEventListener('click', function () { setPlaying(!playing); });

    carousel.addEventListener('mouseenter', stop);
    carousel.addEventListener('mouseleave', function () { if (playing) { start(); } });
    carousel.addEventListener('focusin', stop);
    carousel.addEventListener('focusout', function () { if (playing) { start(); } });

    render();
    setPlaying(playing);
  }

  document.addEventListener('DOMContentLoaded', init);
})();

// 首頁最新公告分類篩選
(function () {
  function init() {
    var tabs = document.querySelector('.rowSplit-main .tabsPill');
    var list = document.getElementById('newsList');
    if (!tabs || !list) { return; }

    var rows = Array.prototype.slice.call(list.querySelectorAll('.dottedRow'));
    var chips = Array.prototype.slice.call(tabs.querySelectorAll('.chip'));

    function selectChip(btn) {
      var cat = btn.getAttribute('data-news-tab');

      chips.forEach(function (chip) {
        var selected = chip === btn;
        chip.setAttribute('aria-selected', selected ? 'true' : 'false');
        chip.setAttribute('tabindex', selected ? '0' : '-1');
      });

      rows.forEach(function (row) {
        var match = cat === '全部' || row.getAttribute('data-news-cat') === cat;
        row.style.display = match ? '' : 'none';
      });
    }

    tabs.addEventListener('click', function (e) {
      var btn = e.target.closest('.chip');
      if (!btn) { return; }
      selectChip(btn);
    });

    tabs.addEventListener('keydown', function (e) {
      var tab = e.target.closest('.chip');
      if (!tab) { return; }
      var i = chips.indexOf(tab);
      var next;
      if (e.key === 'ArrowRight') {
        next = chips[(i + 1) % chips.length];
      } else if (e.key === 'ArrowLeft') {
        next = chips[(i - 1 + chips.length) % chips.length];
      } else if (e.key === 'Home') {
        next = chips[0];
      } else if (e.key === 'End') {
        next = chips[chips.length - 1];
      } else {
        return;
      }
      e.preventDefault();
      selectChip(next);
      next.focus();
    });
  }

  document.addEventListener('DOMContentLoaded', init);
})();

// 首頁服務專區：身分頁籤＋次分類頁籤雙層切換（design.md §5.2、§7.2）
(function () {
  function init() {
    var zone = document.querySelector('.panelIdentity');
    var tabs = document.querySelector('.panelIdentity .tabsIdentity');
    var panel = document.getElementById('zonePanel');
    var subTabs = document.getElementById('zoneSubTabs');
    var itemsBox = document.getElementById('zoneItems');
    var moreBtn = document.getElementById('zoneMoreBtn');
    if (!zone || !tabs || !panel || !subTabs || !itemsBox || !moreBtn) { return; }

    var zoneBtns = Array.prototype.slice.call(tabs.querySelectorAll('button[data-zone]'));

    var DATES = ['2026.11.12', '2026.11.05', '2026.10.28', '2026.10.20'];

    var ZONES = [
      { key: 'parent', name: '家長專區', subs: {
        '招生': ['116 學年度公立及非營利幼兒園招生簡章', '招生登記系統操作影片', '各階段缺額表', '招生常見問題 Q&A'],
        '補助': ['育兒津貼加碼補助實施計畫', '育兒津貼入帳公告', '補助申復表下載', '準公共幼兒園收費說明'],
        '查園': ['立案幼兒園查詢', '教保服務機構名冊', '幼兒園基礎評鑑結果', '違反幼教法令裁罰清冊']
      } },
      { key: 'admin', name: '行政專區', subs: {
        '園務': ['學前行政手冊', '監視錄影設備注意事項', '公共安全自主檢查表', '課後留園申請說明'],
        '填報': ['全國幼生管理系統填報時程', '校園食材登錄提醒', '人事資訊上傳說明', '收費調整報備表'],
        '設變': ['立案及變更申請流程', '變更及兼辦業務表件', '交通車申請表', '廢止立案公告']
      } },
      { key: 'teacher', name: '教保服務人員專區', subs: {
        '研習': ['115 學年度教保研習一覽', '教師研習護照使用說明', '研習講義下載', '研習報名'],
        '進修': ['實習輔導說明', '契約進用教保人員甄選簡章', '甄選結果公告', '網路教學資源'],
        '教學': ['優良課程案例電子書', '正向管教處理流程', '教保輔導團活動紀錄', '教保 Q&A 懶人包']
      } },
      { key: 'special', name: '學前特殊教育專區', subs: {
        '鑑定': ['學前特教鑑定流程', '鑑定申請表件', '鑑定說明會時程', '特教通報網'],
        '安置': ['安置結果公告', '巡迴輔導服務說明', '安置申請表', '學前特教班一覽'],
        '支持': ['特教資源中心', '專業團隊服務申請', '助理員申請說明', '家長支持資源']
      } }
    ];

    var zi = 0;
    var si = 0;

    function render() {
      var z = ZONES[zi];
      var subKeys = Object.keys(z.subs);
      if (si >= subKeys.length) { si = 0; }
      var subKey = subKeys[si];
      var items = z.subs[subKey];

      zoneBtns.forEach(function (btn) {
        var selected = btn.getAttribute('data-zone') === z.key;
        btn.setAttribute('aria-selected', selected ? 'true' : 'false');
        btn.setAttribute('tabindex', selected ? '0' : '-1');
      });
      panel.setAttribute('aria-labelledby', 'homeZoneTab-' + z.key);

      subTabs.setAttribute('aria-label', z.name + ' 分類');
      subTabs.innerHTML = subKeys.map(function (k, i) {
        return '<button type="button" id="homeSubTab-' + i + '" role="tab" aria-selected="' + (i === si ? 'true' : 'false') + '" tabindex="' + (i === si ? '0' : '-1') + '" aria-controls="zoneItems" data-sub-index="' + i + '">' + k + '</button>';
      }).join('');

      itemsBox.innerHTML = items.map(function (title, i) {
        return (
          '<a class="dottedRow" href="service.html">' +
            '<span class="date">' + DATES[i] + '</span>' +
            '<span class="title">' + title + '</span>' +
          '</a>'
        );
      }).join('');

      moreBtn.innerHTML = '前往' + z.name + '，看全部' + subKey + '資料' +
        '<svg aria-hidden="true" class="arrow" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9.5 6l6 6-6 6"></path></svg>';
    }

    function selectZone(btn) {
      var idx = ZONES.findIndex(function (z) { return z.key === btn.getAttribute('data-zone'); });
      if (idx === -1) { return; }
      zi = idx;
      si = 0;
      render();
    }

    tabs.addEventListener('click', function (e) {
      var btn = e.target.closest('button[data-zone]');
      if (!btn) { return; }
      selectZone(btn);
    });

    tabs.addEventListener('keydown', function (e) {
      var tab = e.target.closest('button[data-zone]');
      if (!tab) { return; }
      var i = zoneBtns.indexOf(tab);
      var next;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        next = zoneBtns[(i + 1) % zoneBtns.length];
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        next = zoneBtns[(i - 1 + zoneBtns.length) % zoneBtns.length];
      } else if (e.key === 'Home') {
        next = zoneBtns[0];
      } else if (e.key === 'End') {
        next = zoneBtns[zoneBtns.length - 1];
      } else {
        return;
      }
      e.preventDefault();
      selectZone(next);
      next.focus();
    });

    subTabs.addEventListener('click', function (e) {
      var btn = e.target.closest('button[data-sub-index]');
      if (!btn) { return; }
      si = Number(btn.getAttribute('data-sub-index'));
      render();
    });

    subTabs.addEventListener('keydown', function (e) {
      var tab = e.target.closest('button[data-sub-index]');
      if (!tab) { return; }
      var subBtns = Array.prototype.slice.call(subTabs.querySelectorAll('button[data-sub-index]'));
      var i = subBtns.indexOf(tab);
      var next;
      if (e.key === 'ArrowRight') {
        next = subBtns[(i + 1) % subBtns.length];
      } else if (e.key === 'ArrowLeft') {
        next = subBtns[(i - 1 + subBtns.length) % subBtns.length];
      } else if (e.key === 'Home') {
        next = subBtns[0];
      } else if (e.key === 'End') {
        next = subBtns[subBtns.length - 1];
      } else {
        return;
      }
      e.preventDefault();
      si = Number(next.getAttribute('data-sub-index'));
      render();
      var focusBtn = subTabs.querySelector('button[data-sub-index="' + si + '"]');
      if (focusBtn) { focusBtn.focus(); }
    });

    render();
  }

  document.addEventListener('DOMContentLoaded', init);
})();

// 首頁業務主題：每次 hover／focus 時隨機決定皮卡從圓的左側或右側探頭（design.md §8.2）
(function () {
  function init() {
    var cards = document.querySelectorAll('.gridCircle .cardCircle');
    if (!cards.length) { return; }

    cards.forEach(function (card) {
      var peek = card.querySelector('.pikaPeek');
      if (!peek) { return; }

      function pickSide() {
        var side = Math.random() < 0.5 ? 'left' : 'right';
        peek.classList.remove('left', 'right');
        peek.classList.add(side);
      }

      card.addEventListener('mouseenter', pickSide);
      card.addEventListener('focus', pickSide);
    });
  }

  document.addEventListener('DOMContentLoaded', init);
})();

// 關於我們：本頁內容跳轉導覽，黏頂狀態＋捲動中目前區塊 aria-current（design.md §5.3）
(function () {
  function init() {
    var jumpNav = document.querySelector('[data-jump-nav]');
    if (!jumpNav) { return; }

    var links = Array.prototype.slice.call(jumpNav.querySelectorAll('a[href^="#"]'));
    var sections = links.map(function (link) {
      return document.getElementById(link.getAttribute('href').slice(1));
    }).filter(Boolean);
    if (!sections.length) { return; }

    function onScroll() {
      var top = jumpNav.getBoundingClientRect().top;
      var stuckTop = parseFloat(getComputedStyle(jumpNav).top) || 0;
      // jumpNav 用負 margin-top 疊在頁首照片上，黏頂判定要扣掉自身高度，
      // 否則顏色／陰影要晚一個頁籤高度的捲動距離才會變化
      jumpNav.classList.toggle('is-stuck', top <= stuckTop + jumpNav.offsetHeight);
    }

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) { return; }
        links.forEach(function (link) {
          var current = link.getAttribute('href') === '#' + entry.target.id;
          link.setAttribute('aria-current', current ? 'true' : 'false');
          // roving tabindex：只有目前區塊對應的連結留在 Tab 順序裡，
          // 讓 Tab 直接往下進入該區塊內容，不會先經過另外兩個連結
          link.setAttribute('tabindex', current ? '0' : '-1');
        });
      });
    }, { rootMargin: '-45% 0px -45% 0px' });

    sections.forEach(function (section) { observer.observe(section); });

    jumpNav.addEventListener('keydown', function (e) {
      var link = e.target.closest('a');
      if (!link || links.indexOf(link) === -1) { return; }

      if (e.key === 'Tab' && !e.shiftKey) {
        // 離開頁籤列才算「確定選這個」：對應區塊是 tabindex="-1" 的
        // <section>，.click() 會跳轉錨點並把 focus 直接帶進該區塊
        // （跟跳過導覽 skip link 同一招），下一個 Tab 就會進入該區塊內容
        e.preventDefault();
        link.click();
        return;
      }

      var i = links.indexOf(link);
      var next;
      if (e.key === 'ArrowRight') {
        next = links[(i + 1) % links.length];
      } else if (e.key === 'ArrowLeft') {
        next = links[(i - 1 + links.length) % links.length];
      } else if (e.key === 'Home') {
        next = links[0];
      } else if (e.key === 'End') {
        next = links[links.length - 1];
      } else {
        return;
      }
      e.preventDefault();
      // 方向鍵只移動 focus，不跳轉；使用者可以在三個頁籤之間自由移動，
      // 直到真的按 Tab 離開才算確定選擇
      next.focus();
    });

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
  }

  document.addEventListener('layout:loaded', init);
})();

// 關於我們：承辦業務關鍵字搜尋＋分類膠囊篩選（design.md §6/§7.3/§7.7）
(function () {
  function init() {
    var grid = document.querySelector('[data-staff-grid]');
    var input = document.getElementById('staffSearch');
    var clearBtn = document.querySelector('[data-clear-search]');
    var chipsBox = document.querySelector('[data-duty-chips]');
    var panel = document.querySelector('[data-duty-panel]');
    var resultText = document.querySelector('[data-result-text]');
    var emptyBox = document.querySelector('[data-staff-empty]');
    if (!grid || !input || !chipsBox || !resultText) { return; }

    var cards = Array.prototype.slice.call(grid.querySelectorAll('.cardStaff'));
    var chips = Array.prototype.slice.call(chipsBox.querySelectorAll('.chip'));
    var mq = window.matchMedia('(max-width: 900px)');
    var activeChip = chipsBox.querySelector('.chip[data-chip-label="全部"]');

    function clearHighlight(card) {
      card.querySelectorAll('.dutyList .t[data-text]').forEach(function (t) {
        t.textContent = t.getAttribute('data-text');
      });
    }

    function highlight(card, term) {
      var re = new RegExp('(' + term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'gi');
      card.querySelectorAll('.dutyList .t[data-text]').forEach(function (t) {
        var text = t.getAttribute('data-text');
        t.innerHTML = term ? text.replace(re, '<mark>$1</mark>') : text;
      });
    }

    function cardMatches(card, terms) {
      if (!terms.length) { return true; }
      var summary = card.querySelector('.staffSummary').textContent;
      var dutyTexts = Array.prototype.map.call(card.querySelectorAll('.dutyList .t[data-text]'), function (t) {
        return t.getAttribute('data-text');
      }).join('\n');
      var haystack = (summary + '\n' + dutyTexts).toLowerCase();
      return terms.some(function (term) { return haystack.indexOf(term.toLowerCase()) !== -1; });
    }

    function setDetailsOpen(card, open) {
      var details = card.querySelector('.dutyDetails');
      if (details) { details.open = open; }
    }

    function render() {
      var typed = input.value.trim();
      var terms = typed ? [typed] : (activeChip && activeChip.getAttribute('data-terms') ? activeChip.getAttribute('data-terms').split(',') : []);
      var filtering = terms.length > 0;
      var visibleCount = 0;

      cards.forEach(function (card) {
        var match = cardMatches(card, terms);
        card.hidden = !match;
        if (match) {
          visibleCount += 1;
          clearHighlight(card);
          if (typed) { highlight(card, typed); }
          setDetailsOpen(card, filtering || !mq.matches);
        }
      });

      if (emptyBox) { emptyBox.hidden = visibleCount > 0; }

      if (!filtering) {
        resultText.textContent = '共 ' + cards.length + ' 位承辦人。';
      } else if (typed) {
        resultText.textContent = '符合「' + typed + '」，共 ' + visibleCount + ' 位承辦人。';
      } else {
        resultText.textContent = '「' + activeChip.getAttribute('data-chip-label') + '」相關，共 ' + visibleCount + ' 位承辦人。';
      }

      if (clearBtn) { clearBtn.hidden = !typed; }
    }

    input.addEventListener('input', render);

    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        input.value = '';
        input.focus();
        render();
      });
    }

    function selectChip(btn) {
      if (!btn || btn === activeChip) { return; }
      activeChip = btn;
      chips.forEach(function (chip) {
        var selected = chip === btn;
        chip.setAttribute('aria-selected', selected ? 'true' : 'false');
        chip.setAttribute('tabindex', selected ? '0' : '-1');
      });
      if (panel) { panel.setAttribute('aria-labelledby', btn.id); }
      input.value = '';
      render();
    }

    chipsBox.addEventListener('click', function (e) {
      var btn = e.target.closest('.chip');
      if (!btn) { return; }
      selectChip(btn);
    });

    chipsBox.addEventListener('keydown', function (e) {
      var tab = e.target.closest('.chip');
      if (!tab) { return; }
      var i = chips.indexOf(tab);
      var next;
      if (e.key === 'ArrowRight') {
        next = chips[(i + 1) % chips.length];
      } else if (e.key === 'ArrowLeft') {
        next = chips[(i - 1 + chips.length) % chips.length];
      } else if (e.key === 'Home') {
        next = chips[0];
      } else if (e.key === 'End') {
        next = chips[chips.length - 1];
      } else {
        return;
      }
      e.preventDefault();
      selectChip(next);
      next.focus();
    });

    mq.addEventListener('change', render);
    render();
  }

  document.addEventListener('DOMContentLoaded', init);
})();

// 通報專區：主視覺 CTA 錨點捲動並將焦點移至目標區塊（ACCESSIBILITY.md §8）
(function () {
  function init() {
    var links = document.querySelectorAll('[data-jump]');
    if (!links.length) { return; }

    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    links.forEach(function (link) {
      link.addEventListener('click', async function (e) {
        var target = document.getElementById(link.getAttribute('data-jump'));
        if (!target) { return; }
        e.preventDefault();
        // scrollIntoView() 回傳 Promise（不支援的瀏覽器回傳 undefined，await 直接繼續),
        // 等捲動結束才移焦，避免焦點在畫面捲動途中跳走
        await target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
        try { target.focus({ preventScroll: true }); } catch (_) {}
      });
    });
  }

  document.addEventListener('DOMContentLoaded', init);
})();

// 通報專區：處理流程只在手機收合，桌機一律展開（design.md §5.4）
// <details> 預設無 open 屬性時，瀏覽器會把除 summary 外的內容隱藏（content-visibility），
// 桌機版 .flowSummary 又用 CSS 隱藏，若不補 open 屬性桌機會整個流程區塊都看不到
(function () {
  function init() {
    var details = document.querySelector('.flowDetails');
    if (!details) { return; }

    var mq = window.matchMedia('(max-width: 900px)');

    function syncForBreakpoint() {
      details.open = !mq.matches;
    }

    mq.addEventListener('change', syncForBreakpoint);
    syncForBreakpoint();
  }

  document.addEventListener('DOMContentLoaded', init);
})();

// 首頁常用系統：手機手風琴展開／收合，桌機一律展開（design.md §5.4）
(function () {
  function init() {
    var buttons = document.querySelectorAll('.cardGroup .headBtn');
    if (!buttons.length) { return; }

    var mq = window.matchMedia('(max-width: 900px)');

    function syncForBreakpoint() {
      buttons.forEach(function (btn) {
        var panel = document.getElementById(btn.getAttribute('aria-controls'));
        if (!panel) { return; }
        var expanded = !mq.matches;
        btn.setAttribute('aria-expanded', String(expanded));
        btn.disabled = expanded;
        panel.hidden = !expanded;
      });
    }

    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var panel = document.getElementById(btn.getAttribute('aria-controls'));
        if (!panel) { return; }
        var expanded = btn.getAttribute('aria-expanded') === 'true';
        btn.setAttribute('aria-expanded', String(!expanded));
        panel.hidden = expanded;
      });
    });

    mq.addEventListener('change', syncForBreakpoint);
    syncForBreakpoint();
  }

  document.addEventListener('DOMContentLoaded', init);
})();

// ============================================================
// 最新公告：news.html／news-detail.html 頁面邏輯
// ============================================================

// news.html：公告分類頁籤黏頂（is-stuck），公式同關於我們本頁跳轉導覽
(function () {
  function init() {
    var jumpNav = document.querySelector('[data-news-tabs]');
    if (!jumpNav) { return; }

    function onScroll() {
      var top = jumpNav.getBoundingClientRect().top;
      var stuckTop = parseFloat(getComputedStyle(jumpNav).top) || 0;
      jumpNav.classList.toggle('is-stuck', top <= stuckTop + jumpNav.offsetHeight);
    }

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
  }

  document.addEventListener('layout:loaded', init);
})();

// news.html：分類頁籤（網址 hash 驅動，ACCESSIBILITY.md §13.3 三處同步）＋
// 關鍵字搜尋＋分頁（置頂公告固定顯示在第 1 頁，一般公告每頁 10 筆）
(function () {
  function init() {
    var tabsNav = document.querySelector('[data-news-tabs]');
    var list = document.querySelector('[data-news-list]');
    var search = document.querySelector('[data-news-search]');
    var clearBtn = document.querySelector('[data-clear-search]');
    var resultText = document.querySelector('[data-result-text]');
    var emptyBox = document.querySelector('[data-news-empty]');
    var pagination = document.querySelector('[data-news-pagination]');
    if (!tabsNav || !list || !search || !resultText || !pagination) { return; }

    var firstBtn = pagination.querySelector('[data-page-first]');
    var prevBtn = pagination.querySelector('[data-page-prev]');
    var nextBtn = pagination.querySelector('[data-page-next]');
    var lastBtn = pagination.querySelector('[data-page-last]');
    var pageNumbersBox = pagination.querySelector('[data-page-numbers]');
    if (!firstBtn || !prevBtn || !nextBtn || !lastBtn || !pageNumbersBox) { return; }

    var PAGE_SIZE = 10;
    var tabs = Array.prototype.slice.call(tabsNav.querySelectorAll('a[role="tab"]'));
    var defaultTabId = tabs.length ? tabs[0].id : null;
    var crumb = document.querySelector('[data-news-crumb]');

    function tabLabel(tab) {
      var clone = tab.cloneNode(true);
      var count = clone.querySelector('.count');
      if (count) { count.remove(); }
      return clone.textContent.trim();
    }

    var rows = Array.prototype.map.call(list.querySelectorAll('.dottedRow'), function (el) {
      return {
        el: el,
        cat: el.getAttribute('data-news-cat'),
        pinned: el.getAttribute('data-pin') === 'true',
        title: (el.querySelector('.title') || {}).textContent || ''
      };
    });

    var state = { cat: '全部', page: 1 };

    function getFiltered() {
      var term = search.value.trim().toLowerCase();
      return rows.filter(function (row) {
        var catMatch = state.cat === '全部' || row.cat === state.cat;
        var termMatch = !term || row.title.toLowerCase().indexOf(term) !== -1;
        return catMatch && termMatch;
      });
    }

    function renderPagination(totalPages) {
      pageNumbersBox.innerHTML = '';
      for (var i = 1; i <= totalPages; i++) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'pageBtn';
        btn.setAttribute('aria-current', i === state.page ? 'page' : 'false');
        btn.setAttribute('aria-label', '第 ' + i + ' 頁');
        btn.setAttribute('data-page-num', String(i));
        btn.textContent = String(i);
        pageNumbersBox.appendChild(btn);
      }

      var atFirst = state.page <= 1;
      var atLast = state.page >= totalPages;
      [firstBtn, prevBtn].forEach(function (btn) {
        btn.disabled = atFirst;
        btn.setAttribute('aria-disabled', String(atFirst));
      });
      [nextBtn, lastBtn].forEach(function (btn) {
        btn.disabled = atLast;
        btn.setAttribute('aria-disabled', String(atLast));
      });
    }

    function render() {
      var filtered = getFiltered();
      var pinned = filtered.filter(function (row) { return row.pinned; });
      var normal = filtered.filter(function (row) { return !row.pinned; });
      var totalPages = Math.max(1, Math.ceil(normal.length / PAGE_SIZE));
      if (state.page > totalPages) { state.page = totalPages; }
      if (state.page < 1) { state.page = 1; }

      var visible = state.page === 1
        ? pinned.concat(normal.slice(0, PAGE_SIZE))
        : normal.slice((state.page - 1) * PAGE_SIZE, state.page * PAGE_SIZE);

      rows.forEach(function (row) {
        row.el.style.display = visible.indexOf(row) !== -1 ? '' : 'none';
      });

      if (emptyBox) { emptyBox.hidden = filtered.length > 0; }
      resultText.innerHTML = '共 <strong>' + filtered.length + '</strong> 筆，第 <strong>' + state.page + '</strong> / <strong>' + totalPages + '</strong> 頁';
      if (clearBtn) { clearBtn.hidden = !search.value.trim(); }

      renderPagination(totalPages);
    }

    function switchTab(id) {
      var tab = tabsNav.querySelector('#' + id + '[role="tab"]');
      if (!tab) { return; }

      state.cat = tab.getAttribute('data-cat');
      state.page = 1;

      tabs.forEach(function (a) {
        var selected = a === tab;
        a.setAttribute('aria-selected', String(selected));
        a.setAttribute('tabindex', selected ? '0' : '-1');
      });

      if (crumb) { crumb.textContent = tabLabel(tab); }

      render();
    }

    function hashToTabId(hash) {
      var id = hash.replace('#', '');
      return id && tabsNav.querySelector('#' + id + '[role="tab"]') ? id : null;
    }

    function applyHash() {
      switchTab(hashToTabId(location.hash) || defaultTabId);
    }

    tabsNav.addEventListener('click', function (e) {
      var tab = e.target.closest('a[role="tab"]');
      if (!tab) { return; }
      e.preventDefault();
      var hash = '#' + tab.id;
      if (location.hash !== hash) { history.pushState(null, '', hash); }
      switchTab(tab.id);
    });

    tabsNav.addEventListener('keydown', function (e) {
      var tab = e.target.closest('a[role="tab"]');
      if (!tab) { return; }
      var currentIndex = tabs.indexOf(tab);
      var newIndex;
      if (e.key === 'ArrowRight') {
        newIndex = (currentIndex + 1) % tabs.length;
      } else if (e.key === 'ArrowLeft') {
        newIndex = (currentIndex - 1 + tabs.length) % tabs.length;
      } else if (e.key === 'Home') {
        newIndex = 0;
      } else if (e.key === 'End') {
        newIndex = tabs.length - 1;
      } else {
        return;
      }
      e.preventDefault();
      var newTab = tabs[newIndex];
      var hash = '#' + newTab.id;
      if (location.hash !== hash) { history.pushState(null, '', hash); }
      switchTab(newTab.id);
      newTab.focus();
    });

    window.addEventListener('hashchange', applyHash);

    search.addEventListener('input', function () {
      state.page = 1;
      render();
    });

    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        search.value = '';
        state.page = 1;
        search.focus();
        render();
      });
    }

    pageNumbersBox.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-page-num]');
      if (!btn) { return; }
      state.page = Number(btn.getAttribute('data-page-num'));
      render();
    });

    firstBtn.addEventListener('click', function () { state.page = 1; render(); });
    prevBtn.addEventListener('click', function () { state.page -= 1; render(); });
    nextBtn.addEventListener('click', function () { state.page += 1; render(); });
    lastBtn.addEventListener('click', function () { state.page = Infinity; render(); });

    applyHash();
  }

  document.addEventListener('DOMContentLoaded', init);
})();

// news-detail.html：公告分類頁籤黏頂（is-stuck），公式同關於我們本頁跳轉導覽
(function () {
  function init() {
    var jumpNav = document.querySelector('[data-news-detail-tabs]');
    if (!jumpNav) { return; }

    function onScroll() {
      var top = jumpNav.getBoundingClientRect().top;
      var stuckTop = parseFloat(getComputedStyle(jumpNav).top) || 0;
      jumpNav.classList.toggle('is-stuck', top <= stuckTop + jumpNav.offsetHeight);
    }

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
  }

  document.addEventListener('layout:loaded', init);
})();

// news-detail.html：按「跳到主要內容區」直接進入公告內容，不經過上方分類頁籤
(function () {
  function init() {
    var jumpNav = document.querySelector('[data-news-detail-tabs]');
    var target = document.getElementById('art-h');
    if (!jumpNav || !target) { return; }

    var skipLink = document.querySelector('a[href="#goCenter"]');
    if (!skipLink) { return; }

    skipLink.setAttribute('href', '#art-h');
  }

  document.addEventListener('layout:loaded', init);
})();

// news-detail.html：列印、複製連結
(function () {
  function init() {
    var printBtn = document.querySelector('[data-print-btn]');
    var copyBtn = document.querySelector('[data-copy-btn]');
    if (!printBtn && !copyBtn) { return; }

    if (printBtn) {
      printBtn.addEventListener('click', function () { window.print(); });
    }

    if (copyBtn) {
      var textEl = copyBtn.querySelector('[data-copy-text]');
      var resetTimer = null;

      copyBtn.addEventListener('click', function () {
        if (!navigator.clipboard || !textEl) { return; }
        navigator.clipboard.writeText(location.href).then(function () {
          clearTimeout(resetTimer);
          textEl.textContent = '已複製連結';
          resetTimer = setTimeout(function () {
            textEl.textContent = '複製連結';
          }, 2000);
        }).catch(function () {});
      });
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();

// topic.html：主題導覽切換（桌機側欄／手機橫向捲動）、hash 深連結與黏頂偵測（design.md §5.3、§10）
(function () {
  function init() {
    var layout = document.querySelector('[data-topic-layout]');
    var nav = document.querySelector('[data-topic-nav]');
    var content = document.querySelector('[data-topic-content]');
    if (!layout || !nav || !content) { return; }

    var buttons = Array.prototype.slice.call(nav.querySelectorAll('.topicBtn'));
    var panels = Array.prototype.slice.call(content.querySelectorAll('.topicPanel'));
    var crumb = document.querySelector('[data-topic-crumb]');
    var navList = nav.querySelector('ul');
    var defaultSlug = buttons.length ? buttons[0].getAttribute('data-topic') : null;
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var mobileQuery = window.matchMedia('(max-width: 900px)');

    function findButton(slug) {
      return buttons.filter(function (b) { return b.getAttribute('data-topic') === slug; })[0] || null;
    }

    function findPanel(slug) {
      return panels.filter(function (p) { return p.getAttribute('data-topic-panel') === slug; })[0] || null;
    }

    function centerChip(btn, instant) {
      if (!navList || navList.scrollWidth <= navList.clientWidth) { return; }
      var left = btn.offsetLeft - (navList.clientWidth - btn.offsetWidth) / 2;
      navList.scrollTo({
        left: Math.max(0, left),
        behavior: (reduce || instant) ? 'auto' : 'smooth'
      });
    }

    function switchTopic(slug, fromClick) {
      var btn = findButton(slug);
      var panel = findPanel(slug);
      if (!btn || !panel) { return; }

      buttons.forEach(function (b) {
        var selected = (b === btn);
        b.setAttribute('aria-selected', String(selected));
        b.setAttribute('tabindex', selected ? '0' : '-1');
      });
      panels.forEach(function (p) {
        p.hidden = (p !== panel);
      });
      if (crumb) { crumb.textContent = btn.querySelector('.name').textContent; }

      centerChip(btn, !fromClick);

      if (fromClick && mobileQuery.matches && nav.classList.contains('is-stuck')) {
        var heading = panel.querySelector('.topicHead h2');
        if (heading) {
          var targetTop = heading.getBoundingClientRect().top + window.scrollY - nav.offsetHeight - 16;
          window.scrollTo({ top: Math.max(0, targetTop), behavior: reduce ? 'auto' : 'smooth' });
        }
      }
    }

    function hashToSlug(hash) {
      var slug = hash.replace('#', '');
      return slug && findButton(slug) ? slug : null;
    }

    function applyHash(fromClick) {
      switchTopic(hashToSlug(location.hash) || defaultSlug, fromClick);
    }

    function activate(btn) {
      var slug = btn.getAttribute('data-topic');
      var hash = '#' + slug;
      if (location.hash !== hash) { history.pushState(null, '', hash); }
      switchTopic(slug, true);
    }

    nav.addEventListener('click', function (e) {
      var btn = e.target.closest('.topicBtn');
      if (!btn) { return; }
      activate(btn);
    });

    nav.addEventListener('keydown', function (e) {
      var tab = e.target.closest('.topicBtn');
      if (!tab) { return; }
      var i = buttons.indexOf(tab);
      var next;
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
        next = buttons[(i + 1) % buttons.length];
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
        next = buttons[(i - 1 + buttons.length) % buttons.length];
      } else if (e.key === 'Home') {
        next = buttons[0];
      } else if (e.key === 'End') {
        next = buttons[buttons.length - 1];
      } else {
        return;
      }
      e.preventDefault();
      activate(next);
      next.focus();
    });

    window.addEventListener('hashchange', function () { applyHash(false); });

    function onScroll() {
      var top = nav.getBoundingClientRect().top;
      var stuckTop = parseFloat(getComputedStyle(nav).top) || 0;
      nav.classList.toggle('is-stuck', top <= stuckTop);
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    onScroll();

    applyHash(false);
  }

  document.addEventListener('layout:loaded', init);
})();

// 法規查詢（law.html）：關鍵字搜尋＋法規層級頁籤篩選（design.md §7.2/§7.7，切換面板下方列表）
(function () {
  function init() {
    var filterBox = document.querySelector('[data-law-filter]');
    var list = document.querySelector('[data-law-list]');
    var search = document.querySelector('[data-law-search]');
    var clearBtn = document.querySelector('[data-law-clear]');
    var resultText = document.querySelector('[data-law-result]');
    var emptyBox = document.querySelector('[data-law-empty]');
    if (!filterBox || !list || !search || !resultText) { return; }

    var rows = Array.prototype.map.call(list.querySelectorAll('.lawRow'), function (el) {
      return {
        el: el,
        level: el.getAttribute('data-level'),
        title: (el.querySelector('.title') || {}).textContent || ''
      };
    });

    var tabs = Array.prototype.slice.call(filterBox.querySelectorAll('.chip'));
    var activeTab = filterBox.querySelector('.chip[data-level="全部"]');

    function getFiltered() {
      var term = search.value.trim().toLowerCase();
      var level = activeTab ? activeTab.getAttribute('data-level') : '全部';
      return rows.filter(function (row) {
        var levelMatch = level === '全部' || row.level === level;
        var termMatch = !term || row.title.toLowerCase().indexOf(term) !== -1;
        return levelMatch && termMatch;
      });
    }

    function render() {
      var filtered = getFiltered();
      var level = activeTab ? activeTab.getAttribute('data-level') : '全部';

      rows.forEach(function (row) {
        row.el.style.display = filtered.indexOf(row) !== -1 ? '' : 'none';
      });

      if (emptyBox) { emptyBox.hidden = filtered.length > 0; }
      resultText.innerHTML = level + '｜共 <strong>' + filtered.length + '</strong> 筆法規';
      if (clearBtn) { clearBtn.hidden = !search.value.trim(); }
    }

    function selectTab(tab) {
      if (!tab || tab === activeTab) { return; }
      activeTab = tab;
      tabs.forEach(function (t) {
        var selected = t === tab;
        t.setAttribute('aria-selected', String(selected));
        t.setAttribute('tabindex', selected ? '0' : '-1');
      });
      list.setAttribute('aria-labelledby', tab.id);
      render();
    }

    search.addEventListener('input', render);

    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        search.value = '';
        search.focus();
        render();
      });
    }

    filterBox.addEventListener('click', function (e) {
      var btn = e.target.closest('.chip');
      if (!btn) { return; }
      selectTab(btn);
    });

    filterBox.addEventListener('keydown', function (e) {
      var tab = e.target.closest('.chip');
      if (!tab) { return; }
      var i = tabs.indexOf(tab);
      var next;
      if (e.key === 'ArrowRight') {
        next = tabs[(i + 1) % tabs.length];
      } else if (e.key === 'ArrowLeft') {
        next = tabs[(i - 1 + tabs.length) % tabs.length];
      } else if (e.key === 'Home') {
        next = tabs[0];
      } else if (e.key === 'End') {
        next = tabs[tabs.length - 1];
      } else {
        return;
      }
      e.preventDefault();
      selectTab(next);
      next.focus();
    });

    render();
  }

  document.addEventListener('DOMContentLoaded', init);
})();

// links.html：相關網站／常用系統頁籤黏頂（is-stuck），公式同關於我們本頁跳轉導覽
(function () {
  function init() {
    var jumpNav = document.querySelector('[data-links-tabs]');
    if (!jumpNav) { return; }

    function onScroll() {
      var top = jumpNav.getBoundingClientRect().top;
      var stuckTop = parseFloat(getComputedStyle(jumpNav).top) || 0;
      jumpNav.classList.toggle('is-stuck', top <= stuckTop + jumpNav.offsetHeight);
    }

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
  }

  document.addEventListener('layout:loaded', init);
})();

// links.html：相關網站／常用系統頁籤（網址 hash 驅動，ACCESSIBILITY.md §13.3 三處同步）＋
// 共用搜尋框、提醒框文字切換＋關鍵字搜尋（依分類群組隱藏整欄，共用查無資料狀態）
(function () {
  function init() {
    var tabsNav = document.querySelector('[data-links-tabs]');
    var panels = Array.prototype.slice.call(document.querySelectorAll('[data-links-panel]'));
    var search = document.querySelector('[data-links-search]');
    var searchLabel = document.querySelector('[data-links-search-label]');
    var clearBtn = document.querySelector('[data-links-clear]');
    var emptyBox = document.querySelector('[data-links-empty]');
    var heading = document.querySelector('[data-links-heading]');
    var desc = document.querySelector('[data-links-desc]');
    var crumb = document.querySelector('[data-links-crumb]');
    var tipTitle = document.querySelector('[data-links-tip-title]');
    var tipText = document.querySelector('[data-links-tip-text]');
    if (!tabsNav || !panels.length || !search) { return; }

    var tabs = Array.prototype.slice.call(tabsNav.querySelectorAll('a[role="tab"]'));
    var defaultTabId = tabs.length ? tabs[0].id : null;

    function tabLabel(tab) {
      var clone = tab.cloneNode(true);
      var count = clone.querySelector('.count');
      if (count) { count.remove(); }
      return clone.textContent.trim();
    }

    function findPanel(tab) {
      var id = tab.getAttribute('aria-controls');
      return panels.filter(function (p) { return p.id === id; })[0] || null;
    }

    function activePanel() {
      return panels.filter(function (p) { return !p.hidden; })[0] || null;
    }

    function render() {
      var panel = activePanel();
      if (!panel) { return; }

      var term = search.value.trim().toLowerCase();
      var cols = Array.prototype.slice.call(panel.querySelectorAll('.lkCol'));
      var anyMatch = false;

      cols.forEach(function (col) {
        var rows = Array.prototype.slice.call(col.querySelectorAll('.lineRow'));
        var colMatch = false;
        rows.forEach(function (row) {
          var name = (row.querySelector('span:not(.bar)') || {}).textContent || '';
          var match = !term || name.toLowerCase().indexOf(term) !== -1;
          row.style.display = match ? '' : 'none';
          if (match) { colMatch = true; }
        });
        col.hidden = !colMatch;
        if (colMatch) { anyMatch = true; }
      });

      if (emptyBox) { emptyBox.hidden = anyMatch; }
      if (clearBtn) { clearBtn.hidden = !search.value.trim(); }
    }

    function switchTab(id) {
      var tab = tabsNav.querySelector('#' + id + '[role="tab"]');
      if (!tab) { return; }
      var panel = findPanel(tab);
      if (!panel) { return; }

      tabs.forEach(function (a) {
        var selected = a === tab;
        a.setAttribute('aria-selected', String(selected));
        a.setAttribute('tabindex', selected ? '0' : '-1');
      });
      panels.forEach(function (p) { p.hidden = (p !== panel); });

      if (crumb) { crumb.textContent = tabLabel(tab); }
      if (heading) { heading.textContent = tabLabel(tab); }
      if (desc) { desc.textContent = tab.getAttribute('data-desc') || ''; }
      if (tipTitle) { tipTitle.textContent = tab.getAttribute('data-tip-title') || ''; }
      if (tipText) { tipText.textContent = tab.getAttribute('data-tip-text') || ''; }

      var searchText = tab.getAttribute('data-search') || '';
      search.value = '';
      search.placeholder = searchText;
      if (searchLabel) { searchLabel.textContent = searchText; }

      render();
    }

    function hashToTabId(hash) {
      var id = hash.replace('#', '');
      return id && tabsNav.querySelector('#' + id + '[role="tab"]') ? id : null;
    }

    function applyHash() {
      switchTab(hashToTabId(location.hash) || defaultTabId);
    }

    tabsNav.addEventListener('click', function (e) {
      var tab = e.target.closest('a[role="tab"]');
      if (!tab) { return; }
      e.preventDefault();
      var hash = '#' + tab.id;
      if (location.hash !== hash) { history.pushState(null, '', hash); }
      switchTab(tab.id);
    });

    tabsNav.addEventListener('keydown', function (e) {
      var tab = e.target.closest('a[role="tab"]');
      if (!tab) { return; }
      var currentIndex = tabs.indexOf(tab);
      var newIndex;
      if (e.key === 'ArrowRight') {
        newIndex = (currentIndex + 1) % tabs.length;
      } else if (e.key === 'ArrowLeft') {
        newIndex = (currentIndex - 1 + tabs.length) % tabs.length;
      } else if (e.key === 'Home') {
        newIndex = 0;
      } else if (e.key === 'End') {
        newIndex = tabs.length - 1;
      } else {
        return;
      }
      e.preventDefault();
      var newTab = tabs[newIndex];
      var hash = '#' + newTab.id;
      if (location.hash !== hash) { history.pushState(null, '', hash); }
      switchTab(newTab.id);
      newTab.focus();
    });

    window.addEventListener('hashchange', applyHash);

    search.addEventListener('input', render);

    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        search.value = '';
        search.focus();
        render();
      });
    }

    applyHash();
  }

  document.addEventListener('DOMContentLoaded', init);
})();

// 服務專區（service.html）：身分頁籤頁面捲動黏頂（is-stuck），公式同常用連結頁籤
(function () {
  function init() {
    var jumpNav = document.querySelector('[data-service-tabs]');
    if (!jumpNav) { return; }

    function onScroll() {
      var top = jumpNav.getBoundingClientRect().top;
      var stuckTop = parseFloat(getComputedStyle(jumpNav).top) || 0;
      jumpNav.classList.toggle('is-stuck', top <= stuckTop + jumpNav.offsetHeight);
    }

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
  }

  document.addEventListener('layout:loaded', init);
})();

// 服務專區（service.html）：身分頁籤（網址 hash 驅動）＋各專區搜尋／次分類篩選／結果筆數／查無資料
(function () {
  function initTabs() {
    var tabsNav = document.querySelector('[data-service-tabs]');
    var panels = Array.prototype.slice.call(document.querySelectorAll('[data-svc-panel]'));
    var crumb = document.querySelector('[data-svc-crumb]');
    if (!tabsNav || !panels.length) { return; }

    var tabs = Array.prototype.slice.call(tabsNav.querySelectorAll('a[role="tab"]'));
    var defaultTabId = tabs.length ? tabs[0].id : null;

    function tabLabel(tab) {
      var full = tab.querySelector('.full');
      return full ? full.textContent.trim() : tab.textContent.trim();
    }

    function findPanel(tab) {
      var id = tab.getAttribute('aria-controls');
      return panels.filter(function (p) { return p.id === id; })[0] || null;
    }

    function switchTab(id) {
      var tab = tabsNav.querySelector('#' + id + '[role="tab"]');
      if (!tab) { return; }
      var panel = findPanel(tab);
      if (!panel) { return; }

      tabs.forEach(function (a) {
        var selected = a === tab;
        a.setAttribute('aria-selected', String(selected));
        a.setAttribute('tabindex', selected ? '0' : '-1');
      });
      panels.forEach(function (p) { p.hidden = (p !== panel); });

      if (crumb) { crumb.textContent = tabLabel(tab); }
    }

    function hashToTabId(hash) {
      var id = hash.replace('#', '');
      return id && tabsNav.querySelector('#' + id + '[role="tab"]') ? id : null;
    }

    function applyHash() {
      switchTab(hashToTabId(location.hash) || defaultTabId);
    }

    tabsNav.addEventListener('click', function (e) {
      var tab = e.target.closest('a[role="tab"]');
      if (!tab) { return; }
      e.preventDefault();
      var hash = '#' + tab.id;
      if (location.hash !== hash) { history.pushState(null, '', hash); }
      switchTab(tab.id);
    });

    tabsNav.addEventListener('keydown', function (e) {
      var tab = e.target.closest('a[role="tab"]');
      if (!tab) { return; }
      var currentIndex = tabs.indexOf(tab);
      var newIndex;
      if (e.key === 'ArrowRight') {
        newIndex = (currentIndex + 1) % tabs.length;
      } else if (e.key === 'ArrowLeft') {
        newIndex = (currentIndex - 1 + tabs.length) % tabs.length;
      } else if (e.key === 'Home') {
        newIndex = 0;
      } else if (e.key === 'End') {
        newIndex = tabs.length - 1;
      } else {
        return;
      }
      e.preventDefault();
      var newTab = tabs[newIndex];
      var hash = '#' + newTab.id;
      if (location.hash !== hash) { history.pushState(null, '', hash); }
      switchTab(newTab.id);
      newTab.focus();
    });

    window.addEventListener('hashchange', applyHash);

    applyHash();
  }

  function initPanelFilter(panel) {
    var list = panel.querySelector('[data-svc-list]');
    var subs = panel.querySelector('[data-svc-subs]');
    var search = panel.querySelector('[data-svc-search]');
    var clearBtn = panel.querySelector('[data-svc-clear]');
    var resultText = panel.querySelector('[data-svc-result]');
    var emptyBox = panel.querySelector('[data-svc-empty]');
    if (!list || !subs || !search || !resultText) { return; }

    var rows = Array.prototype.map.call(list.querySelectorAll('.dottedRow'), function (el) {
      return {
        el: el,
        sub: el.getAttribute('data-sub'),
        title: (el.querySelector('.title') || {}).textContent || ''
      };
    });

    var tabs = Array.prototype.slice.call(subs.querySelectorAll('.chip'));
    var activeTab = subs.querySelector('.chip[data-sub="全部"]');

    function getFiltered() {
      var term = search.value.trim().toLowerCase();
      var sub = activeTab ? activeTab.getAttribute('data-sub') : '全部';
      return rows.filter(function (row) {
        var subMatch = sub === '全部' || row.sub === sub;
        var termMatch = !term || row.title.toLowerCase().indexOf(term) !== -1;
        return subMatch && termMatch;
      });
    }

    function render() {
      var filtered = getFiltered();
      var sub = activeTab ? activeTab.getAttribute('data-sub') : '全部';

      rows.forEach(function (row) {
        row.el.style.display = filtered.indexOf(row) !== -1 ? '' : 'none';
      });

      if (emptyBox) { emptyBox.hidden = filtered.length > 0; }
      resultText.innerHTML = sub + '｜共 <strong>' + filtered.length + '</strong> 筆';
      if (clearBtn) { clearBtn.hidden = !search.value.trim(); }
    }

    function selectTab(tab) {
      if (!tab || tab === activeTab) { return; }
      activeTab = tab;
      tabs.forEach(function (t) {
        var selected = t === tab;
        t.setAttribute('aria-selected', String(selected));
        t.setAttribute('tabindex', selected ? '0' : '-1');
      });
      list.setAttribute('aria-labelledby', tab.id);
      render();
    }

    search.addEventListener('input', render);

    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        search.value = '';
        search.focus();
        render();
      });
    }

    subs.addEventListener('click', function (e) {
      var btn = e.target.closest('.chip');
      if (!btn) { return; }
      selectTab(btn);
    });

    subs.addEventListener('keydown', function (e) {
      var tab = e.target.closest('.chip');
      if (!tab) { return; }
      var i = tabs.indexOf(tab);
      var next;
      if (e.key === 'ArrowRight') {
        next = tabs[(i + 1) % tabs.length];
      } else if (e.key === 'ArrowLeft') {
        next = tabs[(i - 1 + tabs.length) % tabs.length];
      } else if (e.key === 'Home') {
        next = tabs[0];
      } else if (e.key === 'End') {
        next = tabs[tabs.length - 1];
      } else {
        return;
      }
      e.preventDefault();
      selectTab(next);
      next.focus();
    });

    render();
  }

  function init() {
    initTabs();
    Array.prototype.forEach.call(document.querySelectorAll('[data-svc-panel]'), initPanelFilter);
  }

  document.addEventListener('DOMContentLoaded', init);
})();

// 表件下載（forms.html）：身分頁籤頁面捲動黏頂（is-stuck），公式同服務專區
(function () {
  function init() {
    var jumpNav = document.querySelector('[data-forms-tabs]');
    if (!jumpNav) { return; }

    function onScroll() {
      var top = jumpNav.getBoundingClientRect().top;
      var stuckTop = parseFloat(getComputedStyle(jumpNav).top) || 0;
      jumpNav.classList.toggle('is-stuck', top <= stuckTop + jumpNav.offsetHeight);
    }

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
  }

  document.addEventListener('layout:loaded', init);
})();

// 表件下載（forms.html）：身分頁籤（網址 hash 驅動）＋各身分搜尋／業務分類篩選／結果筆數／查無資料
(function () {
  function initTabs() {
    var tabsNav = document.querySelector('[data-forms-tabs]');
    var panels = Array.prototype.slice.call(document.querySelectorAll('[data-forms-panel]'));
    var crumb = document.querySelector('[data-forms-crumb]');
    if (!tabsNav || !panels.length) { return; }

    var tabs = Array.prototype.slice.call(tabsNav.querySelectorAll('a[role="tab"]'));
    var defaultTabId = tabs.length ? tabs[0].id : null;

    function tabLabel(tab) {
      var full = tab.querySelector('.full');
      return full ? full.textContent.trim() : tab.textContent.trim();
    }

    function findPanel(tab) {
      var id = tab.getAttribute('aria-controls');
      return panels.filter(function (p) { return p.id === id; })[0] || null;
    }

    function switchTab(id) {
      var tab = tabsNav.querySelector('#' + id + '[role="tab"]');
      if (!tab) { return; }
      var panel = findPanel(tab);
      if (!panel) { return; }

      tabs.forEach(function (a) {
        var selected = a === tab;
        a.setAttribute('aria-selected', String(selected));
        a.setAttribute('tabindex', selected ? '0' : '-1');
      });
      panels.forEach(function (p) { p.hidden = (p !== panel); });

      if (crumb) { crumb.textContent = tabLabel(tab); }
    }

    function hashToTabId(hash) {
      var id = hash.replace('#', '');
      return id && tabsNav.querySelector('#' + id + '[role="tab"]') ? id : null;
    }

    function applyHash() {
      switchTab(hashToTabId(location.hash) || defaultTabId);
    }

    tabsNav.addEventListener('click', function (e) {
      var tab = e.target.closest('a[role="tab"]');
      if (!tab) { return; }
      e.preventDefault();
      var hash = '#' + tab.id;
      if (location.hash !== hash) { history.pushState(null, '', hash); }
      switchTab(tab.id);
    });

    tabsNav.addEventListener('keydown', function (e) {
      var tab = e.target.closest('a[role="tab"]');
      if (!tab) { return; }
      var currentIndex = tabs.indexOf(tab);
      var newIndex;
      if (e.key === 'ArrowRight') {
        newIndex = (currentIndex + 1) % tabs.length;
      } else if (e.key === 'ArrowLeft') {
        newIndex = (currentIndex - 1 + tabs.length) % tabs.length;
      } else if (e.key === 'Home') {
        newIndex = 0;
      } else if (e.key === 'End') {
        newIndex = tabs.length - 1;
      } else {
        return;
      }
      e.preventDefault();
      var newTab = tabs[newIndex];
      var hash = '#' + newTab.id;
      if (location.hash !== hash) { history.pushState(null, '', hash); }
      switchTab(newTab.id);
      newTab.focus();
    });

    window.addEventListener('hashchange', applyHash);

    applyHash();
  }

  function initPanelFilter(panel) {
    var list = panel.querySelector('[data-forms-list]');
    var panelRegion = panel.querySelector('.tableCardWrap');
    var subs = panel.querySelector('[data-forms-subs]');
    var search = panel.querySelector('[data-forms-search]');
    var clearBtn = panel.querySelector('[data-forms-clear]');
    var resultText = panel.querySelector('[data-forms-result]');
    var emptyBox = panel.querySelector('[data-forms-empty]');
    if (!list || !subs || !search || !resultText) { return; }

    var rows = Array.prototype.map.call(list.querySelectorAll('tbody tr'), function (el) {
      return {
        el: el,
        sub: el.getAttribute('data-sub'),
        title: (el.querySelector('.rowTitle') || {}).textContent || ''
      };
    });

    var tabs = Array.prototype.slice.call(subs.querySelectorAll('.chip'));
    var activeTab = subs.querySelector('.chip[data-sub="全部"]');

    function getFiltered() {
      var term = search.value.trim().toLowerCase();
      var sub = activeTab ? activeTab.getAttribute('data-sub') : '全部';
      return rows.filter(function (row) {
        var subMatch = sub === '全部' || row.sub === sub;
        var termMatch = !term || row.title.toLowerCase().indexOf(term) !== -1;
        return subMatch && termMatch;
      });
    }

    function render() {
      var filtered = getFiltered();
      var sub = activeTab ? activeTab.getAttribute('data-sub') : '全部';

      rows.forEach(function (row) {
        row.el.style.display = filtered.indexOf(row) !== -1 ? '' : 'none';
      });

      if (emptyBox) { emptyBox.hidden = filtered.length > 0; }
      resultText.innerHTML = sub + '｜共 <strong>' + filtered.length + '</strong> 份表件';
      if (clearBtn) { clearBtn.hidden = !search.value.trim(); }
    }

    function selectTab(tab) {
      if (!tab || tab === activeTab) { return; }
      activeTab = tab;
      tabs.forEach(function (t) {
        var selected = t === tab;
        t.setAttribute('aria-selected', String(selected));
        t.setAttribute('tabindex', selected ? '0' : '-1');
      });
      if (panelRegion) { panelRegion.setAttribute('aria-labelledby', tab.id); }
      render();
    }

    search.addEventListener('input', render);

    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        search.value = '';
        search.focus();
        render();
      });
    }

    subs.addEventListener('click', function (e) {
      var btn = e.target.closest('.chip');
      if (!btn) { return; }
      selectTab(btn);
    });

    subs.addEventListener('keydown', function (e) {
      var tab = e.target.closest('.chip');
      if (!tab) { return; }
      var i = tabs.indexOf(tab);
      var next;
      if (e.key === 'ArrowRight') {
        next = tabs[(i + 1) % tabs.length];
      } else if (e.key === 'ArrowLeft') {
        next = tabs[(i - 1 + tabs.length) % tabs.length];
      } else if (e.key === 'Home') {
        next = tabs[0];
      } else if (e.key === 'End') {
        next = tabs[tabs.length - 1];
      } else {
        return;
      }
      e.preventDefault();
      selectTab(next);
      next.focus();
    });

    render();
  }

  function init() {
    initTabs();
    Array.prototype.forEach.call(document.querySelectorAll('[data-forms-panel]'), initPanelFilter);
  }

  document.addEventListener('DOMContentLoaded', init);
})();

// 表件下載（forms.html）：表格 data-row-prefix 屬性寫入編號前綴（P/T/K），讓 .tableCard 元件維持通用、不綁死業務前綴
(function () {
  function init() {
    var tables = document.querySelectorAll('.tableCard[data-row-prefix]');
    Array.prototype.forEach.call(tables, function (table) {
      var prefix = table.getAttribute('data-row-prefix');
      if (!prefix) { return; }
      Array.prototype.forEach.call(table.querySelectorAll('td.colNo'), function (cell) {
        var span = cell.querySelector('span') || cell;
        span.textContent = prefix + '-' + span.textContent.trim();
      });
    });
  }

  if (!document.querySelector('.tableCard[data-row-prefix]')) { return; }
  document.addEventListener('DOMContentLoaded', init);
})();

// 常見問題（faq.html）：問題分類頁籤頁面捲動黏頂（is-stuck），公式同服務專區／表件下載
(function () {
  function init() {
    var jumpNav = document.querySelector('[data-faq-tabs]');
    if (!jumpNav) { return; }

    function onScroll() {
      var top = jumpNav.getBoundingClientRect().top;
      var stuckTop = parseFloat(getComputedStyle(jumpNav).top) || 0;
      jumpNav.classList.toggle('is-stuck', top <= stuckTop + jumpNav.offsetHeight);
    }

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
  }

  document.addEventListener('layout:loaded', init);
})();

// 常見問題（faq.html）：問題分類頁籤（網址 hash 驅動）＋各分類搜尋／全部展開收合／查無資料
(function () {
  function initTabs() {
    var tabsNav = document.querySelector('[data-faq-tabs]');
    var panels = Array.prototype.slice.call(document.querySelectorAll('[data-faq-panel]'));
    var crumb = document.querySelector('[data-faq-crumb]');
    if (!tabsNav || !panels.length) { return; }

    var tabs = Array.prototype.slice.call(tabsNav.querySelectorAll('a[role="tab"]'));
    var defaultTabId = tabs.length ? tabs[0].id : null;

    function tabLabel(tab) {
      var full = tab.querySelector('.full');
      return full ? full.textContent.trim() : tab.textContent.trim();
    }

    function findPanel(tab) {
      var id = tab.getAttribute('aria-controls');
      return panels.filter(function (p) { return p.id === id; })[0] || null;
    }

    function switchTab(id) {
      var tab = tabsNav.querySelector('#' + id + '[role="tab"]');
      if (!tab) { return; }
      var panel = findPanel(tab);
      if (!panel) { return; }

      tabs.forEach(function (a) {
        var selected = a === tab;
        a.setAttribute('aria-selected', String(selected));
        a.setAttribute('tabindex', selected ? '0' : '-1');
      });
      panels.forEach(function (p) { p.hidden = (p !== panel); });

      if (crumb) { crumb.textContent = tabLabel(tab); }
    }

    function hashToTabId(hash) {
      var id = hash.replace('#', '');
      return id && tabsNav.querySelector('#' + id + '[role="tab"]') ? id : null;
    }

    function applyHash() {
      switchTab(hashToTabId(location.hash) || defaultTabId);
    }

    tabsNav.addEventListener('click', function (e) {
      var tab = e.target.closest('a[role="tab"]');
      if (!tab) { return; }
      e.preventDefault();
      var hash = '#' + tab.id;
      if (location.hash !== hash) { history.pushState(null, '', hash); }
      switchTab(tab.id);
    });

    tabsNav.addEventListener('keydown', function (e) {
      var tab = e.target.closest('a[role="tab"]');
      if (!tab) { return; }
      var currentIndex = tabs.indexOf(tab);
      var newIndex;
      if (e.key === 'ArrowRight') {
        newIndex = (currentIndex + 1) % tabs.length;
      } else if (e.key === 'ArrowLeft') {
        newIndex = (currentIndex - 1 + tabs.length) % tabs.length;
      } else if (e.key === 'Home') {
        newIndex = 0;
      } else if (e.key === 'End') {
        newIndex = tabs.length - 1;
      } else {
        return;
      }
      e.preventDefault();
      var newTab = tabs[newIndex];
      var hash = '#' + newTab.id;
      if (location.hash !== hash) { history.pushState(null, '', hash); }
      switchTab(newTab.id);
      newTab.focus();
    });

    window.addEventListener('hashchange', applyHash);

    applyHash();
  }

  function initPanelFilter(panel) {
    var list = panel.querySelector('[data-faq-list]');
    var search = panel.querySelector('[data-faq-search]');
    var clearBtn = panel.querySelector('[data-faq-clear]');
    var resultText = panel.querySelector('[data-faq-result]');
    var emptyBox = panel.querySelector('[data-faq-empty]');
    var toggleBtn = panel.querySelector('[data-faq-toggle-all]');
    if (!list || !search || !resultText) { return; }

    var items = Array.prototype.map.call(list.querySelectorAll('.faqItem'), function (el) {
      return { el: el, text: el.textContent.toLowerCase() };
    });

    function getFiltered() {
      var term = search.value.trim().toLowerCase();
      return items.filter(function (item) {
        return !term || item.text.indexOf(term) !== -1;
      });
    }

    function updateToggleBtn(filtered) {
      if (!toggleBtn) { return; }
      var anyClosed = filtered.some(function (item) { return !item.el.open; });
      var label = toggleBtn.querySelector('.label');
      var icon = toggleBtn.querySelector('path');
      if (label) { label.textContent = anyClosed ? '全部展開' : '全部收合'; }
      if (icon) { icon.setAttribute('d', anyClosed ? 'M6 9l6 6 6-6' : 'M6 15l6-6 6 6'); }
      toggleBtn.hidden = filtered.length === 0;
    }

    function render() {
      var filtered = getFiltered();
      var term = search.value.trim();

      items.forEach(function (item) {
        item.el.hidden = filtered.indexOf(item) === -1;
      });

      if (emptyBox) { emptyBox.hidden = filtered.length > 0; }
      resultText.innerHTML = term
        ? '已搜尋「' + term + '」｜共 <strong>' + filtered.length + '</strong> 題'
        : '共 <strong>' + filtered.length + '</strong> 題';
      if (clearBtn) { clearBtn.hidden = !term; }
      updateToggleBtn(filtered);
    }

    search.addEventListener('input', render);

    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        search.value = '';
        search.focus();
        render();
      });
    }

    if (toggleBtn) {
      toggleBtn.addEventListener('click', function () {
        var filtered = getFiltered();
        var anyClosed = filtered.some(function (item) { return !item.el.open; });
        filtered.forEach(function (item) { item.el.open = anyClosed; });
        updateToggleBtn(filtered);
      });
    }

    list.addEventListener('toggle', function (e) {
      if (e.target.classList && e.target.classList.contains('faqItem')) {
        updateToggleBtn(getFiltered());
      }
    }, true);

    render();
  }

  function init() {
    initTabs();
    Array.prototype.forEach.call(document.querySelectorAll('[data-faq-panel]'), initPanelFilter);
  }

  document.addEventListener('DOMContentLoaded', init);
})();

// 首頁開場動畫（積木堆疊），只在 index.html 有 #intro 時執行，規格見 img/dc頁面/首頁載入動畫/開場動畫規格.md
(function () {
  var html = document.documentElement;
  var el = document.getElementById('intro');
  if (!el || !html.classList.contains('intro-on')) { return; }

  try { sessionStorage.setItem('hcKidsIntroSeen', '1'); } catch (e) {}

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) { el.classList.add('is-reduced'); }

  var MIN = reduce ? 900 : 3250; // 堆疊完成 + 停留 500ms
  var CAP = 5500; // 最晚一定收，避免網路慢時卡住
  var OUT = reduce ? 350 : 1150; // 往上收所需時間
  var t0 = performance.now();
  var loaded = document.readyState === 'complete';
  var gone = false;

  // 播放期間鎖住遮罩後面的其他內容，鍵盤 Tab 不會穿到看不見的 header／main／footer
  var lockedEls = Array.prototype.filter.call(document.body.children, function (child) {
    return child !== el;
  });
  lockedEls.forEach(function (child) { child.setAttribute('inert', ''); });

  function exit() {
    if (gone) { return; }
    gone = true;
    el.classList.add('is-out');
    setTimeout(function () {
      if (el.contains(document.activeElement)) { document.activeElement.blur(); }
      lockedEls.forEach(function (child) { child.removeAttribute('inert'); });
      el.remove();
      html.classList.remove('intro-on');
    }, OUT);
  }

  function tryExit() {
    if (loaded && performance.now() - t0 >= MIN) { exit(); }
  }

  window.addEventListener('load', function () {
    loaded = true;
    tryExit();
  });
  setTimeout(tryExit, MIN);
  setTimeout(exit, CAP);

  var skipBtn = el.querySelector('.intro__skip');
  if (skipBtn) { skipBtn.addEventListener('click', exit); }
})();
