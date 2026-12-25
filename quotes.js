/* Iconic Quotes Collection — Image Grid + Quote Modal + SVG World Map
   Local demo uses sample country counts + localStorage (1 vote per quote per browser,
   persisting across refreshes & revisits). Countries and world map remain hidden
   until the visitor votes on a quote.
   To connect a live Cloudflare Worker + KV/D1 backend later, set QUOTES_API_BASE:
     GET  {API_BASE}/quotes     -> { counts: { [id]: { [cc]: number } }, pressed?: string[], country?: string }
     POST {API_BASE}/quotes/:id -> { id, country, counts: { [cc]: number }, alreadyPressed }
*/
(function () {
  'use strict';

  var QUOTES_API_BASE = '';

  var STORAGE_PRESSED = 'iconic_quotes_pressed_v2';
  var STORAGE_USER_VOTES = 'iconic_quotes_user_votes_v2';
  var STORAGE_DEMO_COUNTRY = 'iconic_quotes_demo_country_v2';

  var COUNTRIES = {
    JP: { name: 'Japan' },
    IN: { name: 'India' },
    US: { name: 'USA' },
    GB: { name: 'UK' },
    DE: { name: 'Germany' },
    CA: { name: 'Canada' },
    BR: { name: 'Brazil' }
  };

  var QUOTES = [
    {
      id: 'alexander-kingdom',
      added: '2026-12-23',
      image: 'images/quotes/alexander-kingdom.jpg',
      tease: 'Ask for thyself another kingdom…',
      text: 'My son, ask for thyself another kingdom, for that which I leave is too small for thee.',
      author: 'Iron Maiden',
      source: '“Alexander the Great”',
      mockCounts: { GB: 14, BR: 11, DE: 9, IN: 5, JP: 4, US: 3 }
    },
    {
      id: 'blake-grain-of-sand',
      added: '2026-12-23',
      image: 'images/quotes/blake-grain-of-sand.jpg',
      tease: 'To see a World in a Grain of Sand…',
      lines: [
        'To see a World in a Grain of Sand',
        'And a Heaven in a Wild Flower,',
        'Hold Infinity in the palm of your hand',
        'And Eternity in an hour.'
      ],
      author: 'William Blake',
      source: 'Auguries of Innocence',
      mockCounts: { JP: 15, GB: 13, US: 6, DE: 5, CA: 4, IN: 3 }
    },
    {
      id: 'mj-limits',
      added: '2026-12-23',
      image: 'images/quotes/mj-limits.jpg',
      tease: 'Limits, like fears…',
      text: 'Limits, like fears, are often just an illusion.',
      author: 'Michael Jordan',
      source: 'Hall of Fame speech, 2009',
      mockCounts: { US: 18, IN: 15, JP: 9, CA: 6, GB: 4, BR: 3 }
    },
    {
      id: 'kipling-triumph',
      added: '2026-12-23',
      image: 'images/quotes/kipling-triumph.jpg',
      tease: 'If you can meet with Triumph and Disaster…',
      lines: [
        'If you can meet with Triumph and Disaster',
        'And treat those two impostors just the same;'
      ],
      author: 'Rudyard Kipling',
      source: '“If—”',
      mockCounts: { GB: 17, IN: 14, CA: 6, US: 5, JP: 4 }
    },
    {
      id: 'gibran-half',
      added: '2026-12-23',
      image: 'images/quotes/gibran-half.jpg',
      tease: 'Half of what I say is meaningless…',
      text: 'Half of what I say is meaningless; but I say it so that the other half may reach you.',
      author: 'Kahlil Gibran',
      source: 'Sand and Foam',
      mockCounts: { IN: 14, GB: 8, CA: 7, US: 5, JP: 4, DE: 2 }
    },
    {
      id: 'maximus-eternity',
      added: '2026-12-23',
      image: 'images/quotes/maximus-eternity.jpg',
      tease: 'What we do in life…',
      text: 'What we do in life, echoes in eternity.',
      author: 'Maximus Decimus Meridius',
      source: 'Gladiator',
      mockCounts: { US: 13, DE: 10, GB: 9, BR: 8, IN: 7, JP: 5 }
    },
    {
      id: 'rhcp-stumble',
      added: '2026-12-23',
      image: 'images/quotes/rhcp-stumble.svg',
      tease: 'Complete the motion if you stumble.',
      text: 'Complete the motion if you stumble.',
      author: 'Red Hot Chili Peppers',
      source: '“Can’t Stop”',
      mockCounts: { US: 11, BR: 9, JP: 8, DE: 6, GB: 4, CA: 3 }
    },
    {
      id: 'durant-habit',
      added: '2026-12-23',
      image: 'images/quotes/durant-habit.jpg',
      tease: 'We are what we repeatedly do…',
      text: 'We are what we repeatedly do. Excellence, then, is not an act, but a habit.',
      author: 'Will Durant',
      mockCounts: { JP: 19, IN: 13, US: 10, CA: 5, DE: 4, GB: 3 }
    },
    {
      id: 'pinky-brain',
      added: '2026-12-23',
      image: 'images/quotes/pinky-brain.jpg',
      tease: 'What are we gonna do tonight?',
      lines: [
        '— Gee, Brain, what are we gonna do tonight?',
        '— The same thing we do every night, Pinky—try to take over the world!'
      ],
      author: 'Pinky and the Brain',
      mockCounts: { US: 16, BR: 12, CA: 8, DE: 6, GB: 5, JP: 4, IN: 3 }
    },
    {
      id: 'wintle-thinking',
      added: '2026-12-23',
      image: 'images/quotes/wintle-thinking.jpg',
      tease: "Life's battles don't always go…",
      lines: [
        "Life's battles don't always go",
        'To the stronger or faster man;',
        'But sooner or later the man who wins',
        'Is the man who thinks he can!'
      ],
      author: 'Walter D. Wintle',
      source: '“Thinking”',
      mockCounts: { IN: 12, JP: 8, US: 7, GB: 4, CA: 2 }
    },
    {
      id: 'kipling-minute',
      added: '2026-12-23',
      image: 'images/quotes/kipling-minute.jpg',
      tease: 'If you can fill the unforgiving minute…',
      lines: [
        'If you can fill the unforgiving minute',
        'With sixty seconds’ worth of distance run,'
      ],
      author: 'Rudyard Kipling',
      source: '“If—”',
      mockCounts: { GB: 16, JP: 14, IN: 11, US: 8, DE: 5, CA: 4 }
    },
    {
      id: 'emmitt-preseason',
      added: '2026-12-23',
      image: 'images/quotes/emmitt-preseason.jpg',
      tease: 'All men are created equal…',
      text: 'All men are created equal, some work harder in preseason.',
      author: 'Emmitt Smith',
      mockCounts: { US: 14, CA: 7, IN: 5, JP: 3, GB: 2 }
    },
    {
      id: 'tupac-wheel',
      added: '2026-12-23',
      image: 'images/quotes/tupac-wheel.jpg',
      tease: 'Life’s a Wheel of Fortune…',
      text: 'Life’s a Wheel of Fortune, here’s my chance to spin it.',
      author: '2Pac',
      source: '“16 on Death Row”',
      mockCounts: { US: 15, BR: 7, CA: 5, IN: 4, DE: 3, GB: 2 }
    },
    {
      id: 'blake-night-morn',
      added: '2026-12-23',
      image: 'images/quotes/blake-night-morn.jpg',
      tease: 'Every Night & every Morn…',
      lines: [
        'Every Night & every Morn',
        'Some to Misery are Born;',
        'Every Morn & every Night',
        'Some are Born to Sweet Delight;',
        'Some are Born to Sweet Delight,',
        'Some are Born to Endless Night.'
      ],
      author: 'William Blake',
      source: 'Auguries of Innocence',
      mockCounts: { GB: 12, JP: 7, DE: 5, US: 3, IN: 2 }
    },
    {
      id: 'arthur-ashe',
      added: '2026-12-23',
      image: 'images/quotes/arthur-ashe.svg',
      tease: 'Start where you are…',
      text: 'Start where you are, use what you have, do what you can.',
      author: 'Arthur Ashe',
      mockCounts: { IN: 11, US: 10, JP: 9, GB: 6, CA: 5, DE: 4, BR: 2 }
    }
  ];

  // Fallback in-memory storage if localStorage is blocked
  var memoryPressed = {};
  var memoryUserVotes = {};
  var memoryDemoCountry = '';

  // Cached world map JSON promise
  var worldMapCache = null;
  var worldMapPromise = null;

  function readJson(key, fallback) {
    try {
      var raw = window.localStorage.getItem(key);
      if (!raw) return fallback;
      var parsed = JSON.parse(raw);
      return (parsed && typeof parsed === 'object') ? parsed : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function writeJson(key, val) {
    try {
      window.localStorage.setItem(key, JSON.stringify(val));
      return true;
    } catch (e) {
      return false;
    }
  }

  function readString(key) {
    try {
      return window.localStorage.getItem(key) || '';
    } catch (e) {
      return '';
    }
  }

  function writeString(key, val) {
    try {
      window.localStorage.setItem(key, val);
    } catch (e) { }
  }

  function guessCountryFromTimezone() {
    try {
      var tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
      if (tz.indexOf('Tokyo') !== -1 || tz.indexOf('Japan') !== -1) return 'JP';
      if (tz.indexOf('Kolkata') !== -1 || tz.indexOf('Calcutta') !== -1 || tz.indexOf('India') !== -1) return 'IN';
      if (tz.indexOf('London') !== -1) return 'GB';
      if (tz.indexOf('Berlin') !== -1 || tz.indexOf('Munich') !== -1) return 'DE';
      if (tz.indexOf('Sao_Paulo') !== -1 || tz.indexOf('Brazil') !== -1 || tz.indexOf('Recife') !== -1) return 'BR';
      if (tz.indexOf('Toronto') !== -1 || tz.indexOf('Vancouver') !== -1 || tz.indexOf('Montreal') !== -1) return 'CA';
      if (tz.indexOf('America/') === 0) return 'US';
    } catch (e) { }
    return 'JP';
  }

  function getCountryMeta(code, fallbackName) {
    if (COUNTRIES[code]) return COUNTRIES[code];
    var name = fallbackName || code;
    try {
      if (typeof Intl !== 'undefined' && Intl.DisplayNames) {
        var dn = new Intl.DisplayNames(['en'], { type: 'region' });
        name = dn.of(code) || name;
      }
    } catch (e) { }
    return { name: name };
  }

  function buildBaseCounts() {
    var base = {};
    QUOTES.forEach(function (q) {
      base[q.id] = QUOTES_API_BASE ? {} : Object.assign({}, q.mockCounts || {});
    });
    return base;
  }

  function loadLocalState() {
    var pressed = readJson(STORAGE_PRESSED, null);
    var userVotes = readJson(STORAGE_USER_VOTES, null);
    var demoCountry = readString(STORAGE_DEMO_COUNTRY) || memoryDemoCountry;
    if (!demoCountry || !COUNTRIES[demoCountry]) {
      demoCountry = guessCountryFromTimezone();
    }
    return {
      pressed: pressed || Object.assign({}, memoryPressed),
      userVotes: userVotes || Object.assign({}, memoryUserVotes),
      demoCountry: demoCountry,
      counts: buildBaseCounts()
    };
  }

  function saveLocalState(state) {
    memoryPressed = Object.assign({}, state.pressed);
    memoryUserVotes = Object.assign({}, state.userVotes);
    memoryDemoCountry = state.demoCountry;
    writeJson(STORAGE_PRESSED, state.pressed);
    writeJson(STORAGE_USER_VOTES, state.userVotes);
    writeString(STORAGE_DEMO_COUNTRY, state.demoCountry);
  }

  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  function formatAddedDate(iso) {
    if (!iso) return '';
    var parts = String(iso).split('-');
    if (parts.length !== 3) return iso;
    var y = parts[0];
    var m = parseInt(parts[1], 10) - 1;
    var d = parseInt(parts[2], 10);
    if (isNaN(m) || isNaN(d) || m < 0 || m > 11) return iso;
    return MONTHS[m] + ' ' + d + ', ' + y;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function loadWorldMap() {
    if (worldMapCache) return Promise.resolve(worldMapCache);
    if (worldMapPromise) return worldMapPromise;
    worldMapPromise = fetch('world-map.json?v=2')
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (data) {
        if (data && Array.isArray(data.countries)) {
          worldMapCache = data;
        }
        return worldMapCache;
      })
      .catch(function () { return null; });
    return worldMapPromise;
  }

  function initQuotesPage() {
    var grid = document.getElementById('quotes-grid');
    var summary = document.getElementById('quotes-summary');
    var filtersEl = document.getElementById('quotes-filters');
    var resetBtn = document.getElementById('quotes-reset-btn');
    var demoNote = document.getElementById('quotes-demo-note');
    var demoSelect = document.getElementById('quotes-demo-country');

    var backdrop = document.getElementById('qm-backdrop');
    var dialog = document.getElementById('qm-dialog');
    var closeBtn = document.getElementById('qm-close');
    var artImg = document.getElementById('qm-art');
    var kickerEl = document.getElementById('qm-kicker');
    var quoteTextEl = document.getElementById('qm-quote-text');
    var authorEl = document.getElementById('qm-author');
    var sourceEl = document.getElementById('qm-source');
    var voteBtn = document.getElementById('qm-vote-btn');
    var voteHint = document.getElementById('qm-vote-hint');
    var mapMetaEl = document.getElementById('qm-map-meta');
    var mapStage = document.getElementById('qm-map-stage');
    var mapCanvas = document.getElementById('qm-map-canvas');
    var mapLock = document.getElementById('qm-map-lock');
    var mapTooltip = document.getElementById('qm-map-tooltip');
    var chipsEl = document.getElementById('qm-country-chips');
    var prevBtn = document.getElementById('qm-prev');
    var nextBtn = document.getElementById('qm-next');
    var counterEl = document.getElementById('qm-counter');

    if (!grid) return;
    if (grid.getAttribute('data-quotes-initialized') === 'true') return;
    grid.setAttribute('data-quotes-initialized', 'true');

    // Portal the modal backdrop onto document.body so it isn't trapped inside
    // <main>'s stacking context (z-index: 1) underneath .site-header (z-index: 40).
    if (backdrop && document.body && backdrop.parentNode !== document.body) {
      var stale = document.body.querySelector(':scope > #qm-backdrop');
      if (stale && stale !== backdrop) stale.parentNode.removeChild(stale);
      document.body.appendChild(backdrop);
    }

    var state = loadLocalState();
    var activeCountry = 'ALL';
    var tileMap = {};
    var openIndex = -1;
    var lastFocusedTile = null;
    var mapPathsByCode = {};
    var mapRendered = false;

    if (QUOTES_API_BASE && demoNote) {
      demoNote.hidden = true;
    }

    function getMergedCounts(id) {
      var merged = Object.assign({}, state.counts[id] || {});
      if (!QUOTES_API_BASE && state.pressed[id]) {
        var cc = state.userVotes[id] || state.demoCountry;
        merged[cc] = (merged[cc] || 0) + 1;
      }
      return merged;
    }

    function getTotalVotes(id) {
      var map = getMergedCounts(id);
      return Object.keys(map).reduce(function (s, cc) { return s + (map[cc] || 0); }, 0);
    }

    function getSortedEntries(map) {
      return Object.keys(map)
        .filter(function (cc) { return map[cc] > 0; })
        .map(function (cc) { return { code: cc, count: map[cc] }; })
        .sort(function (a, b) {
          if (b.count !== a.count) return b.count - a.count;
          return a.code.localeCompare(b.code);
        });
    }

    function getRevealedCount() {
      return QUOTES.reduce(function (n, q) { return n + (state.pressed[q.id] ? 1 : 0); }, 0);
    }

    function getRevealedCountryTotals() {
      var totals = {};
      QUOTES.forEach(function (q) {
        if (!state.pressed[q.id]) return;
        var map = getMergedCounts(q.id);
        Object.keys(map).forEach(function (cc) {
          if (map[cc] > 0) totals[cc] = (totals[cc] || 0) + map[cc];
        });
      });
      return totals;
    }

    function populateDemoSelect() {
      if (!demoSelect) return;
      demoSelect.innerHTML = Object.keys(COUNTRIES).map(function (cc) {
        var meta = COUNTRIES[cc];
        var sel = cc === state.demoCountry ? ' selected' : '';
        return '<option value="' + cc + '"' + sel + '>' + escapeHtml(meta.name) + '</option>';
      }).join('');
    }

    function updateSummary() {
      if (!summary) return;
      var revealed = getRevealedCount();
      if (activeCountry === 'ALL') {
        summary.textContent = QUOTES.length + ' plates \u00b7 ' + revealed + ' revealed by you';
      } else {
        var meta = getCountryMeta(activeCountry);
        var totals = getRevealedCountryTotals();
        var cVotes = totals[activeCountry] || 0;
        var matched = QUOTES.filter(function (q) {
          return state.pressed[q.id] && (getMergedCounts(q.id)[activeCountry] || 0) > 0;
        }).length;
        var qLabel = matched === 1 ? 'plate' : 'plates';
        summary.textContent = meta.name + ' \u00b7 ' + cVotes + ' votes across ' + matched + ' revealed ' + qLabel;
      }
    }

    function renderFilters() {
      if (!filtersEl) return;
      if (getRevealedCount() === 0) {
        activeCountry = 'ALL';
        filtersEl.innerHTML = '<span class="quotes-filters-locked">Vote inside any quote to unlock country filters.</span>';
        return;
      }

      var totals = getRevealedCountryTotals();
      var ordered = getSortedEntries(totals);
      if (activeCountry !== 'ALL' && !totals[activeCountry]) activeCountry = 'ALL';
      var revealedTotal = ordered.reduce(function (s, item) { return s + item.count; }, 0);

      var html =
        '<button type="button" class="quote-filter-pill' + (activeCountry === 'ALL' ? ' is-active' : '') + '" data-country="ALL" aria-pressed="' + (activeCountry === 'ALL') + '">' +
          '<span>All</span><span class="quote-filter-count">' + revealedTotal + '</span>' +
        '</button>';

      ordered.forEach(function (item) {
        var meta = getCountryMeta(item.code);
        var active = activeCountry === item.code;
        html +=
          '<button type="button" class="quote-filter-pill' + (active ? ' is-active' : '') + '" data-country="' + escapeHtml(item.code) + '" aria-pressed="' + active + '">' +
            '<span>' + escapeHtml(item.code) + '</span>' +
            '<span class="quote-filter-count">' + item.count + '</span>' +
          '</button>';
      });

      filtersEl.innerHTML = html;
      Array.prototype.forEach.call(filtersEl.querySelectorAll('.quote-filter-pill'), function (pill) {
        pill.addEventListener('click', function () {
          var cc = pill.getAttribute('data-country') || 'ALL';
          if (cc === activeCountry) return;
          activeCountry = cc;
          renderFilters();
          updateAllTiles();
          updateSummary();
        });
      });
    }

    function updateTile(quoteId) {
      var tile = tileMap[quoteId];
      if (!tile) return;
      var pressed = Boolean(state.pressed[quoteId]);
      var map = getMergedCounts(quoteId);
      var countryVotes = activeCountry !== 'ALL' ? (map[activeCountry] || 0) : 0;

      tile.classList.toggle('is-revealed', pressed);
      tile.classList.toggle('is-dimmed', activeCountry !== 'ALL' && (!pressed || countryVotes === 0));

      var statusEl = tile.querySelector('.quote-tile-status');
      if (!statusEl) return;
      if (pressed && activeCountry !== 'ALL' && countryVotes > 0) {
        statusEl.textContent = activeCountry + ' ' + countryVotes;
        statusEl.hidden = false;
      } else {
        statusEl.textContent = '';
        statusEl.hidden = true;
      }
    }

    function updateAllTiles() {
      QUOTES.forEach(function (q) { updateTile(q.id); });
    }

    function buildGrid() {
      grid.innerHTML = '';
      tileMap = {};

      QUOTES.forEach(function (q, idx) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'quote-tile';
        btn.setAttribute('role', 'listitem');
        btn.setAttribute('data-quote-id', q.id);
        btn.setAttribute('aria-label', 'Plate ' + (idx + 1) + ': ' + q.author + '. Open quote.');

        var fullQuoteHtml;
        var totalChars = 0;
        var lineCount = 1;
        if (Array.isArray(q.lines) && q.lines.length) {
          lineCount = q.lines.length;
          totalChars = q.lines.join(' ').length;
          fullQuoteHtml = q.lines.map(function (line) {
            return '<span class="quote-tile-line">' + escapeHtml(line) + '</span>';
          }).join('');
        } else {
          totalChars = (q.text || '').length;
          fullQuoteHtml = '<span class="quote-tile-line">' + escapeHtml(q.text) + '</span>';
        }
        var densityCls = (totalChars > 110 || lineCount >= 4)
          ? ' is-long'
          : (totalChars > 55 || lineCount >= 2 ? ' is-medium' : '');

        var addedLabel = formatAddedDate(q.added);
        var addedTileHtml = addedLabel
          ? '<span class="quote-tile-date">Added ' + escapeHtml(addedLabel) + '</span>'
          : '';

        btn.innerHTML =
          '<img class="quote-tile-img" src="' + escapeHtml(q.image) + '" alt="Illustration for quote by ' + escapeHtml(q.author) + '" loading="lazy" decoding="async" width="600" height="600">' +
          '<span class="quote-tile-index" aria-hidden="true">' + String(idx + 1).padStart(2, '0') + '</span>' +
          '<span class="quote-tile-status" aria-hidden="true" hidden></span>' +
          '<span class="quote-tile-overlay' + densityCls + '" aria-hidden="true">' +
            '<span class="quote-tile-full">' + fullQuoteHtml + '</span>' +
            '<span class="quote-tile-author">\u2014 ' + escapeHtml(q.author) + '</span>' +
            addedTileHtml +
          '</span>';

        btn.addEventListener('click', function () {
          openModal(idx, btn);
        });

        grid.appendChild(btn);
        tileMap[q.id] = btn;
      });

      populateDemoSelect();
      renderFilters();
      updateAllTiles();
      updateSummary();
    }

    /* ---------- SVG World Map ---------- */
    function hideTooltip() {
      if (mapTooltip) mapTooltip.hidden = true;
    }

    function showTooltipFor(cc, name, event) {
      if (!mapTooltip || !mapStage || openIndex < 0) return;
      var q = QUOTES[openIndex];
      if (!state.pressed[q.id]) return;

      var map = getMergedCounts(q.id);
      var total = getTotalVotes(q.id);
      var votes = map[cc] || 0;
      var meta = getCountryMeta(cc, name);

      if (votes > 0 && total > 0) {
        var pct = Math.round((votes / total) * 100);
        var vWord = votes === 1 ? 'vote' : 'votes';
        mapTooltip.innerHTML = '<strong>' + escapeHtml(meta.name) + '</strong> \u00b7 ' + votes + ' ' + vWord + ' (' + pct + '%)';
      } else {
        mapTooltip.innerHTML = escapeHtml(meta.name) + ' \u00b7 0 votes yet';
      }

      mapTooltip.hidden = false;

      if (event && mapStage.getBoundingClientRect) {
        var rect = mapStage.getBoundingClientRect();
        var x = (event.clientX - rect.left);
        var y = (event.clientY - rect.top) - 14;
        var clampedX = Math.max(76, Math.min(rect.width - 76, x));
        var clampedY = Math.max(26, y);
        mapTooltip.style.left = clampedX + 'px';
        mapTooltip.style.top = clampedY + 'px';
      }
    }

    function ensureWorldMap() {
      if (mapRendered || !mapCanvas) return Promise.resolve();
      mapCanvas.innerHTML = '<p class="qm-map-loading">Loading world map\u2026</p>';
      return loadWorldMap().then(function (data) {
        if (!data || mapRendered) return;
        var svgNS = 'http://www.w3.org/2000/svg';
        var svg = document.createElementNS(svgNS, 'svg');
        svg.setAttribute('viewBox', data.viewBox || '0 0 960 460');
        svg.setAttribute('class', 'qm-world-svg');
        svg.setAttribute('role', 'img');
        svg.setAttribute('aria-label', 'World map of votes by country');

        mapPathsByCode = {};

        data.countries.forEach(function (c) {
          var path = document.createElementNS(svgNS, 'path');
          path.setAttribute('d', c.d);
          path.setAttribute('data-cc', c.id);
          path.setAttribute('data-name', c.name);
          path.setAttribute('class', 'qm-country');

          path.addEventListener('pointerenter', function (e) { showTooltipFor(c.id, c.name, e); });
          path.addEventListener('pointermove', function (e) { showTooltipFor(c.id, c.name, e); });
          path.addEventListener('pointerleave', hideTooltip);
          path.addEventListener('click', function (e) { showTooltipFor(c.id, c.name, e); });

          svg.appendChild(path);
          if (!mapPathsByCode[c.id]) mapPathsByCode[c.id] = [];
          mapPathsByCode[c.id].push(path);
        });

        mapCanvas.innerHTML = '';
        mapCanvas.appendChild(svg);
        mapRendered = true;
      });
    }

    function setCountryHoverHighlight(cc, on) {
      var list = mapPathsByCode[cc];
      if (!list) return;
      list.forEach(function (p) { p.classList.toggle('is-chip-hover', Boolean(on)); });
    }

    function paintWorldMap(quoteId, justVoted) {
      var pressed = Boolean(state.pressed[quoteId]);
      if (mapLock) mapLock.hidden = pressed;
      if (mapStage) mapStage.classList.toggle('is-unlocked', pressed);
      hideTooltip();

      var map = getMergedCounts(quoteId);
      var entries = getSortedEntries(map);
      var maxVotes = entries.length ? entries[0].count : 0;
      var total = entries.reduce(function (s, item) { return s + item.count; }, 0);
      var votedCountry = state.userVotes[quoteId] || '';

      if (mapMetaEl) {
        if (!pressed) {
          mapMetaEl.textContent = 'Hidden until you vote';
        } else {
          var cWord = entries.length === 1 ? 'country' : 'countries';
          mapMetaEl.textContent = total + ' votes across ' + entries.length + ' ' + cWord;
        }
      }

      // Color countries ONLY when unlocked
      Object.keys(mapPathsByCode).forEach(function (cc) {
        var paths = mapPathsByCode[cc];
        var votes = (pressed && map[cc]) ? map[cc] : 0;
        var intensity = (votes > 0 && maxVotes > 0) ? (0.28 + 0.72 * Math.sqrt(votes / maxVotes)) : 0;
        paths.forEach(function (p) {
          p.classList.toggle('is-lit', votes > 0);
          p.classList.toggle('is-mine', pressed && cc === votedCountry);
          p.classList.remove('is-chip-hover');
          if (votes > 0) {
            p.style.setProperty('--heat', intensity.toFixed(3));
            if (justVoted) {
              p.classList.remove('just-lit');
              void p.getBBox;
              p.classList.add('just-lit');
            }
          } else {
            p.style.removeProperty('--heat');
            p.classList.remove('just-lit');
          }
        });
      });

      // Country chips under map
      if (chipsEl) {
        if (!pressed) {
          chipsEl.innerHTML = '';
        } else if (entries.length === 0) {
          chipsEl.innerHTML = '<span class="quote-country-empty">No votes yet</span>';
        } else {
          chipsEl.innerHTML = entries.map(function (item) {
            var meta = getCountryMeta(item.code);
            var isMine = item.code === votedCountry;
            var pct = total > 0 ? Math.round((item.count / total) * 100) : 0;
            return (
              '<button type="button" class="qm-chip' + (isMine ? ' is-mine' : '') + '" data-cc="' + escapeHtml(item.code) + '" title="' + escapeHtml(meta.name + ': ' + pct + '%') + '">' +
                '<span>' + escapeHtml(meta.name) + '</span>' +
                '<strong>' + item.count + '</strong>' +
              '</button>'
            );
          }).join('');

          Array.prototype.forEach.call(chipsEl.querySelectorAll('.qm-chip'), function (chip) {
            var cc = chip.getAttribute('data-cc');
            chip.addEventListener('pointerenter', function () { setCountryHoverHighlight(cc, true); });
            chip.addEventListener('pointerleave', function () { setCountryHoverHighlight(cc, false); });
            chip.addEventListener('focus', function () { setCountryHoverHighlight(cc, true); });
            chip.addEventListener('blur', function () { setCountryHoverHighlight(cc, false); });
          });
        }
      }
    }

    /* ---------- Quote Modal ---------- */
    function renderModal(idx, justVoted) {
      var q = QUOTES[idx];
      if (!q) return;
      openIndex = idx;

      if (artImg) {
        artImg.src = q.image;
        artImg.alt = 'Illustration for quote by ' + q.author;
      }
      if (kickerEl) {
        var addedText = formatAddedDate(q.added);
        kickerEl.textContent = 'Plate ' + String(idx + 1).padStart(2, '0') + (addedText ? ' \u00b7 Added ' + addedText : '');
      }
      if (quoteTextEl) {
        if (Array.isArray(q.lines) && q.lines.length) {
          quoteTextEl.innerHTML = q.lines.map(function (line) {
            return '<span class="quote-line">' + escapeHtml(line) + '</span>';
          }).join('');
        } else {
          quoteTextEl.innerHTML = '<span class="quote-line">' + escapeHtml(q.text) + '</span>';
        }
      }
      if (authorEl) authorEl.textContent = q.author;
      if (sourceEl) {
        sourceEl.textContent = q.source ? ' \u00b7 ' + q.source : '';
        sourceEl.hidden = !q.source;
      }

      var pressed = Boolean(state.pressed[q.id]);
      var total = getTotalVotes(q.id);
      var votedCountry = state.userVotes[q.id] || '';

      if (voteBtn) {
        voteBtn.disabled = pressed;
        voteBtn.setAttribute('aria-pressed', pressed ? 'true' : 'false');
        voteBtn.classList.toggle('is-pressed', pressed);
        if (pressed) {
          var meta = votedCountry ? getCountryMeta(votedCountry) : null;
          voteBtn.innerHTML = 'Voted' + (meta ? ' \u00b7 ' + escapeHtml(votedCountry) : '') + ' <span class="qm-vote-total">' + total + '</span>';
        } else {
          voteBtn.innerHTML = '\u25B2 Resonate &amp; reveal map <span class="qm-vote-total">' + total + '</span>';
        }
      }
      if (voteHint) {
        voteHint.textContent = pressed
          ? 'Saved in this browser (1 vote per quote)'
          : '1 click per quote \u2014 unlocks countries below';
      }

      if (counterEl) counterEl.textContent = (idx + 1) + ' of ' + QUOTES.length;
      if (prevBtn) prevBtn.disabled = (idx <= 0);
      if (nextBtn) nextBtn.disabled = (idx >= QUOTES.length - 1);

      var qmBody = dialog ? dialog.querySelector('.qm-body') : null;
      if (qmBody && !justVoted) qmBody.scrollTop = 0;

      ensureWorldMap().then(function () {
        if (openIndex === idx) paintWorldMap(q.id, justVoted);
      });
    }

    function openModal(idx, triggerEl) {
      if (!backdrop || !dialog) return;
      lastFocusedTile = triggerEl || null;
      backdrop.hidden = false;
      document.body.classList.add('qm-open');
      renderModal(idx, false);
      requestAnimationFrame(function () {
        backdrop.classList.add('is-open');
        dialog.focus();
      });
    }

    function closeModal() {
      if (!backdrop || backdrop.hidden) return;
      hideTooltip();
      backdrop.classList.remove('is-open');
      document.body.classList.remove('qm-open');
      backdrop.hidden = true;
      openIndex = -1;
      if (lastFocusedTile && typeof lastFocusedTile.focus === 'function') {
        lastFocusedTile.focus();
      }
    }

    function handleModalVote() {
      if (openIndex < 0) return;
      var q = QUOTES[openIndex];
      if (!q || state.pressed[q.id]) return;

      var voterCountry = state.demoCountry || 'JP';
      state.pressed[q.id] = true;
      state.userVotes[q.id] = voterCountry;
      saveLocalState(state);

      renderModal(openIndex, true);
      renderFilters();
      updateAllTiles();
      updateSummary();

      if (QUOTES_API_BASE) {
        fetch(QUOTES_API_BASE.replace(/\/$/, '') + '/quotes/' + encodeURIComponent(q.id), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' }
        })
          .then(function (r) { return r.ok ? r.json() : null; })
          .then(function (data) {
            if (!data || !data.counts) return;
            state.counts[q.id] = data.counts;
            state.pressed[q.id] = true;
            if (data.country) state.userVotes[q.id] = data.country;
            saveLocalState(state);
            if (openIndex >= 0 && QUOTES[openIndex].id === q.id) {
              renderModal(openIndex, false);
            }
            renderFilters();
            updateAllTiles();
            updateSummary();
          })
          .catch(function () { });
      }
    }

    if (voteBtn) voteBtn.addEventListener('click', handleModalVote);
    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    if (backdrop) {
      backdrop.addEventListener('click', function (e) {
        if (e.target === backdrop) closeModal();
      });
    }
    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        if (openIndex > 0) renderModal(openIndex - 1, false);
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        if (openIndex < QUOTES.length - 1) renderModal(openIndex + 1, false);
      });
    }

    document.addEventListener('keydown', function (e) {
      if (!backdrop || backdrop.hidden) return;
      if (e.key === 'Escape') {
        closeModal();
      } else if (e.key === 'ArrowLeft' && openIndex > 0) {
        renderModal(openIndex - 1, false);
      } else if (e.key === 'ArrowRight' && openIndex < QUOTES.length - 1) {
        renderModal(openIndex + 1, false);
      }
    });

    if (demoSelect) {
      demoSelect.addEventListener('change', function () {
        if (COUNTRIES[demoSelect.value]) {
          state.demoCountry = demoSelect.value;
          saveLocalState(state);
        }
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        state.pressed = {};
        state.userVotes = {};
        state.counts = buildBaseCounts();
        activeCountry = 'ALL';
        saveLocalState(state);
        renderFilters();
        updateAllTiles();
        updateSummary();
        if (openIndex >= 0) renderModal(openIndex, false);
      });
    }

    buildGrid();

    if (QUOTES_API_BASE) {
      fetch(QUOTES_API_BASE.replace(/\/$/, '') + '/quotes')
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (data) {
          if (!data || !data.counts) return;
          state.counts = data.counts;
          if (Array.isArray(data.pressed)) {
            data.pressed.forEach(function (id) { state.pressed[id] = true; });
          }
          if (data.country && COUNTRIES[data.country]) {
            state.demoCountry = data.country;
          }
          saveLocalState(state);
          renderFilters();
          updateAllTiles();
          updateSummary();
          if (openIndex >= 0) renderModal(openIndex, false);
        })
        .catch(function () { });
    }
  }

  window.initQuotesPage = initQuotesPage;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initQuotesPage);
  } else {
    initQuotesPage();
  }
})();
