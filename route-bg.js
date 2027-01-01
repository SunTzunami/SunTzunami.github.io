/* Route Grid Background ("Palette BG")
   - Pure ambient background wallpaper (Option A: pointer-events: none, no hover/tooltips to interfere with content).
   - Shows all runs of the year arranged in a subtle responsive grid.
   - Each route outline is colored with Garmin speed heatmap coloring.
   - Bottom-left badge links cleanly to the Running Tapestry on personal.html.
   - Jumping ᕕ( ᐛ )ᕗ emoticon used as a clean, delightful initial loading indicator.
*/
(function () {
  'use strict';

  // 1. Geometric Vector Runner Loading Indicator
  var loader = null;
  var showTime = performance.now();
  var prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var P_V1 = 'M422 135Q472 135 501.0 165.5Q530 196 530 230Q530 274 497.0 307.0Q464 340 420 340Q370 340 340.0 317.0Q310 294 310 230Q310 182 340.0 158.5Q370 135 422 135ZM191 457 586 1493H815L1384 0H1174L700 1294L410 496Q536 488 615.5 410.0Q695 332 695 230Q695 115 611.5 42.5Q528 -30 422 -30Q326 -31 238.0 47.0Q150 125 150 230Q150 351 191 457Z';
  var P_PL = 'M635 1554Q501 1324 436.0 1099.0Q371 874 371 643Q371 412 436.5 185.5Q502 -41 635 -270H475Q325 -35 250.5 192.0Q176 419 176 643Q176 866 250.0 1092.0Q324 1318 475 1554Z';
  var P_FC = 'M217 1547H421V1342H217ZM715 1871H919V1666H715ZM1204 1218 273 746 1204 272ZM1374 0 119 632V860L1374 1493Z';
  var P_PR = 'M164 1554H324Q474 1318 548.5 1092.0Q623 866 623 643Q623 419 548.5 192.0Q474 -35 324 -270H164Q297 -41 362.5 185.5Q428 412 428 643Q428 874 362.5 1099.0Q297 1324 164 1554Z';
  var P_V2 = 'M349 989Q399 989 428.0 1019.5Q457 1050 457 1084Q457 1128 424.0 1161.0Q391 1194 347 1194Q297 1194 267.0 1171.0Q237 1148 237 1084Q237 1036 267.0 1012.5Q297 989 349 989ZM621 1048Q609 951 527.0 887.5Q445 824 349 824Q240 824 158.5 904.5Q77 985 77 1084Q77 1226 164.0 1290.5Q251 1355 322 1355Q387 1355 461 1318L1368 860V632L113 0V182L1214 746Z';

  var LOADER_SVG =
    '<svg class="site-loader-svg" viewBox="0 0 7363 2180" aria-hidden="true" focusable="false">' +
      '<g transform="translate(0, 1890) scale(1, -1)" fill="currentColor">' +
        '<g class="runner-pose-a">' +
          '<path d="' + P_V1 + '" />' +
          '<path d="' + P_PL + '" transform="translate(1401, 0)" />' +
          '<path d="' + P_FC + '" transform="translate(2851, 0)" />' +
          '<path d="' + P_PR + '" transform="translate(5077, 0)" />' +
          '<path d="' + P_V2 + '" transform="translate(5876, 0)" />' +
        '</g>' +
        '<g class="runner-pose-b">' +
          '<path d="' + P_V2 + '" />' +
          '<path d="' + P_PL + '" transform="translate(1487, 0)" />' +
          '<path d="' + P_FC + '" transform="translate(2937, 0)" />' +
          '<path d="' + P_PR + '" transform="translate(5163, 0)" />' +
          '<path d="' + P_V1 + '" transform="translate(5962, 0)" />' +
        '</g>' +
      '</g>' +
    '</svg>';

  function buildKaomojiSvg(color) {
    var c = color || 'currentColor';
    return '<g class="run-m-kaomoji" role="img" aria-label="ᕕ( ᐛ )ᕗ" transform="translate(8, 59) scale(0.0116, -0.0116)" fill="' + c + '">' +
      '<g class="runner-pose-a">' +
        '<path class="kaomoji-glyph" d="' + P_V1 + '" style="fill:' + c + '; stroke:none;" />' +
        '<path class="kaomoji-glyph" d="' + P_PL + '" transform="translate(1401, 0)" style="fill:' + c + '; stroke:none;" />' +
        '<path class="kaomoji-glyph" d="' + P_FC + '" transform="translate(2851, 0)" style="fill:' + c + '; stroke:none;" />' +
        '<path class="kaomoji-glyph" d="' + P_PR + '" transform="translate(5077, 0)" style="fill:' + c + '; stroke:none;" />' +
        '<path class="kaomoji-glyph" d="' + P_V2 + '" transform="translate(5876, 0)" style="fill:' + c + '; stroke:none;" />' +
      '</g>' +
      '<g class="runner-pose-b">' +
        '<path class="kaomoji-glyph" d="' + P_V2 + '" style="fill:' + c + '; stroke:none;" />' +
        '<path class="kaomoji-glyph" d="' + P_PL + '" transform="translate(1487, 0)" style="fill:' + c + '; stroke:none;" />' +
        '<path class="kaomoji-glyph" d="' + P_FC + '" transform="translate(2937, 0)" style="fill:' + c + '; stroke:none;" />' +
        '<path class="kaomoji-glyph" d="' + P_PR + '" transform="translate(5163, 0)" style="fill:' + c + '; stroke:none;" />' +
        '<path class="kaomoji-glyph" d="' + P_V1 + '" transform="translate(5962, 0)" style="fill:' + c + '; stroke:none;" />' +
      '</g>' +
    '</g>';
  }

  if (!window.buildKaomojiSvg) {
    window.buildKaomojiSvg = buildKaomojiSvg;
  }

  function initLoader() {
    if (prefersReduced) return;
    loader = document.getElementById('site-loader');
    if (!loader) {
      loader = document.createElement('div');
      loader.id = 'site-loader';
      loader.className = 'site-loader';
      loader.setAttribute('aria-label', 'Loading');
      loader.innerHTML =
        '<div class="site-loader-box">' +
          '<div class="site-loader-walker">' + LOADER_SVG + '</div>' +
          '<div class="site-loader-shadow"></div>' +
        '</div>';
      if (document.body) {
        document.body.prepend(loader);
      }
    }
    showTime = performance.now();
  }

  function dismissLoader(callback) {
    if (!loader) {
      if (typeof callback === 'function') callback();
      return;
    }
    var elapsed = performance.now() - showTime;
    // 560ms provides exactly 1 full balanced running stride (0.28s x 2)
    var minVisibleTime = 560;
    var remaining = Math.max(0, minVisibleTime - elapsed);
    setTimeout(function () {
      if (!loader) {
        if (typeof callback === 'function') callback();
        return;
      }
      loader.classList.add('loaded');
      // Clean up the exit animation state after transition completes
      setTimeout(function () {
        if (loader) loader.style.display = 'none';
        if (typeof callback === 'function') callback();
      }, 420);
    }, remaining);
  }

  /* Seamless Client-Side Navigation Engine */
  var isNavigating = false;
  var loadedScripts = {};

  function markLoadedScripts() {
    Array.prototype.forEach.call(document.querySelectorAll('script[src]'), function (s) {
      var src = s.getAttribute('src');
      if (src) loadedScripts[src.split('?')[0]] = true;
    });
  }
  markLoadedScripts();

  function loadScript(src) {
    return new Promise(function (resolve) {
      var cleanSrc = src.split('?')[0];
      if (loadedScripts[cleanSrc]) {
        resolve();
        return;
      }
      var script = document.createElement('script');
      script.src = src;
      script.onload = function () {
        loadedScripts[cleanSrc] = true;
        resolve();
      };
      script.onerror = function () {
        resolve(); // Continue even if optional script fails
      };
      document.body.appendChild(script);
    });
  }

  function getPageName(urlStr) {
    try {
      var p = new URL(urlStr, window.location.origin).pathname;
      var f = p.split('/').pop() || 'index.html';
      return (f === '' || f === '/') ? 'index.html' : f;
    } catch (e) {
      return 'index.html';
    }
  }

  var currentPageName = getPageName(window.location.href);

  function updateNavActive(destUrl) {
    var fileName = getPageName(destUrl);

    var navLinks = document.querySelectorAll('.nav-links a');
    navLinks.forEach(function (a) {
      var aFileName = getPageName(a.href);

      if (aFileName === fileName) {
        a.setAttribute('aria-current', 'page');
      } else {
        a.removeAttribute('aria-current');
      }
    });
  }

  function navigateTo(dest, push) {
    if (isNavigating) return;
    if (prefersReduced) {
      window.location.href = dest;
      return;
    }

    isNavigating = true;
    initLoader();
    if (loader) {
      loader.style.display = 'flex';
      loader.classList.remove('loaded');
    }
    var navStartTime = performance.now();

    fetch(dest)
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.text();
      })
      .then(function (html) {
        var parser = new DOMParser();
        var newDoc = parser.parseFromString(html, 'text/html');
        var newMain = newDoc.getElementById('main');
        if (!newMain) throw new Error('Target document missing #main');

        // 1. Swap main content immediately behind active loader
        var currentMain = document.getElementById('main');
        if (currentMain) {
          currentMain.innerHTML = newMain.innerHTML;
        }

        // 2. Update metadata
        document.title = newDoc.title;
        var newPage = newDoc.body.getAttribute('data-page') || '';
        document.body.setAttribute('data-page', newPage);
        currentPageName = getPageName(dest);

        // 3. Update navigation active state
        updateNavActive(dest);

        // 4. Update browser history
        if (push) {
          history.pushState({ path: dest }, '', dest);
        }

        // 5. Scroll handling
        var urlObj = new URL(dest, window.location.origin);
        if (urlObj.hash) {
          var targetEl = document.querySelector(urlObj.hash);
          if (targetEl) targetEl.scrollIntoView();
          else window.scrollTo(0, 0);
        } else {
          window.scrollTo(0, 0);
        }

        // Load page-specific scripts on the freshly updated DOM
        var newScripts = Array.prototype.slice.call(newDoc.querySelectorAll('script[src]'));
        var scriptPromises = newScripts.map(function (s) {
          var src = s.getAttribute('src');
          return src ? loadScript(src) : Promise.resolve();
        });

        // Ensure loader runs for at least 1 full stride (560ms) before fading out
        var elapsed = performance.now() - navStartTime;
        var minWait = Math.max(0, 560 - elapsed);

        return Promise.all([
          Promise.all(scriptPromises),
          new Promise(function (resolve) { setTimeout(resolve, minWait); })
        ]).then(function () {
          // 6. Execute page initializers (wrapped so errors can't lock isNavigating)
          try {
            if (newPage === 'personal') {
              if (window.initPersonalPage) window.initPersonalPage();
            }
            if (newPage === 'quotes') {
              if (window.initQuotesPage) window.initQuotesPage();
            }
            if (window.initModalReader) {
              window.initModalReader();
            }
          } catch (initErr) {
            console.warn('Page initializer error (non-fatal):', initErr);
          }

          // 7. Dismiss loader with smooth sprint exit
          dismissLoader(function () {
            isNavigating = false;
          });
        });
      })
      .catch(function (err) {
        console.warn('Seamless navigation fallback to hard navigation:', err);
        isNavigating = false;
        window.location.href = dest;
      });
  }

  // Intercept internal link clicks for seamless runner transition
  document.addEventListener('click', function (e) {
    if (prefersReduced) return;
    var link = e.target.closest('a');
    if (!link) return;

    var href = link.getAttribute('href');
    if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:') || link.target === '_blank') return;
    if (link.hasAttribute('download')) return;
    if (link.origin && link.origin !== window.location.origin) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

    // Skip same-page anchors and same-page links
    if (getPageName(link.href) === currentPageName && link.search === window.location.search) return;

    e.preventDefault();
    navigateTo(link.href, true);
  });

  // Handle browser Back/Forward (popstate)
  // If a modal is open, let the modal handler handle the Back press (close modal, don't navigate).
  // Also skip navigation when staying on the same page (hash change, modal dismissal, anchor jump).
  window.addEventListener('popstate', function (e) {
    var m1 = document.getElementById('reading-modal');
    if (m1 && m1.classList.contains('active')) return;
    var m2 = document.getElementById('run-detail-modal');
    if (m2 && m2.classList.contains('active')) return;
    if (e.state && (e.state.modalOpen || e.state.runDetailOpen)) return;

    var destPage = getPageName(window.location.href);
    if (destPage === currentPageName) {
      // Staying on the same HTML page — never re-fetch or show the kaomoji loader
      return;
    }

    navigateTo(window.location.href, false);
  });

  // Handle browser Back/Forward (bfcache)
  window.addEventListener('pageshow', function (e) {
    if (e.persisted && loader) {
      loader.classList.add('loaded');
      loader.style.display = 'none';
    }
  });

  // Safety fallback: never keep loader up more than 2.8s even if offline or slow
  setTimeout(function () { dismissLoader(); isNavigating = false; }, 2800);

  function init() {
    initLoader();

    if (document.body && document.body.getAttribute('data-page') === 'moti') {
      dismissLoader();
      return;
    }
    if (document.getElementById('route-bg')) {
      dismissLoader();
      return;
    }

    var jsonUrl = (window.location.protocol === 'file:') ? 'runs-grid.json' : '/runs-grid.json';

    fetch(jsonUrl)
      .then(function (r) {
        if (!r.ok) {
          return fetch('runs-grid.json').then(function (r2) {
            return r2.ok ? r2.json() : Promise.reject(r2.status);
          });
        }
        return r.json();
      })
      .then(function (runs) {
        dismissLoader();

        if (!runs || !runs.length || document.getElementById('route-bg')) return;

        var totalRuns = runs.length;
        var totalKm = runs.reduce(function (sum, r) { return sum + (r.dist || 0); }, 0);
        var gridYear = (runs[0] && runs[0].date) ? runs[0].date.slice(0, 4) : String(new Date().getFullYear());

        // Ambient Background Grid Palette (Option A: Pure wallpaper, pointer-events: none)
        var container = document.createElement('div');
        container.id = 'route-bg';
        container.className = 'route-bg';
        container.setAttribute('aria-hidden', 'true');

        var resizeRaf = 0;
        function updateLayout() {
          if (resizeRaf) return;
          resizeRaf = requestAnimationFrame(function () {
            resizeRaf = 0;
            var vw = window.innerWidth;
            var vh = window.innerHeight;
            var aspect = vw / vh;
            var cols = Math.max(8, Math.round(Math.sqrt(runs.length * aspect * 1.05)));
            container.style.gridTemplateColumns = 'repeat(' + cols + ', 1fr)';
          });
        }

        updateLayout();
        window.addEventListener('resize', updateLayout);

        var frag = document.createDocumentFragment();
        runs.forEach(function (r) {
          var tile = document.createElement('div');
          tile.className = 'route-bg-tile';
          tile.setAttribute('data-id', r.id);
          var runColor = r.color || '#22c55e';
          tile.style.color = runColor;

          var isTreadmill = Boolean(r.is_track || (r.path && r.path.indexOf('A 26 26') !== -1));
          var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
          svg.setAttribute('viewBox', '0 0 100 100');
          svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');

          if (isTreadmill) {
            tile.classList.add('treadmill-tile');
            svg.innerHTML = buildKaomojiSvg(runColor);
          } else if (r.path) {
            var path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
            path.setAttribute('d', r.path);
            svg.appendChild(path);
          }

          tile.appendChild(svg);
          frag.appendChild(tile);
        });

        container.appendChild(frag);
        document.body.prepend(container);

        // Bottom-left Indicator Badge (links cleanly to personal.html running tapestry)
        var badge = document.createElement('a');
        badge.id = 'route-bg-badge';
        badge.className = 'route-bg-badge';
        badge.href = 'personal.html#running-tapestry';
        badge.setAttribute('title', 'Explore all ' + totalRuns + ' runs on the Personal page');
        badge.innerHTML =
          '<span class="route-bg-dot"></span>' +
          '<span class="route-bg-text">' +
            '<strong>' + gridYear + ' Running Grid:</strong> ' + totalRuns + ' runs \u00b7 ' + Math.round(totalKm).toLocaleString() + ' km' +
          '</span>';
        document.body.appendChild(badge);
      })
      .catch(function () {
        dismissLoader();
      });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
