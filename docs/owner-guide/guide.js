(function () {
  var byId = function (id) { return document.getElementById(id); };

  var groups = window.GUIDE_GROUPS || [];
  var screens = window.GUIDE_SCREENS || {};
  var flatPages = [];
  var pageMap = new Map();

  groups.forEach(function (g) {
    g.pages.forEach(function (p) {
      var entry = Object.assign({}, p, { group: g.group });
      flatPages.push(entry);
      pageMap.set(p.id, entry);
    });
  });

  var sidebar = byId('sidebar');
  var backdrop = byId('sidebar-backdrop');
  var nav = byId('navigation');
  var navSearch = byId('nav-search');
  var topicTabs = byId('topic-tabs');
  var stepList = byId('step-list');
  var mockScreen = byId('mock-screen');
  var screenStage = byId('screen-stage');
  var guideCursor = byId('guide-cursor');
  var clickRipple = byId('click-ripple');
  var targetCallout = byId('target-callout');
  var slideDots = byId('slide-dots');
  var autoplayBar = byId('autoplay-bar');
  var autoplayStatus = byId('autoplay-status');

  var btnPrev = byId('btn-prev');
  var btnNext = byId('btn-next');
  var btnAutoplay = byId('btn-autoplay');
  var btnSpeed = byId('btn-speed');
  var btnReplay = byId('btn-replay');
  var btnPresent = byId('btn-present');
  var btnPresentBar = byId('btn-present-bar');
  var btnExitPresent = byId('btn-exit-present');
  var btnPrint = byId('btn-print');
  var mobileMenuBtn = byId('mobile-menu-btn');
  var closeSidebarBtn = byId('close-sidebar-btn');

  var speeds = [
    { label: 'ความเร็ว: ปกติ', ms: 4200 },
    { label: 'ความเร็ว: ช้า', ms: 6000 },
    { label: 'ความเร็ว: เร็ว', ms: 2800 }
  ];

  var activePage = flatPages[0];
  var lessonIndex = 0;
  var stepIndex = 0;
  var speedIdx = 0;
  var autoplayTimer = null;
  var isAutoplaying = false;
  var rippleTimer = null;

  var actionLabels = {
    click: 'กดปุ่ม / เลือกรายการ',
    type: 'กรอกข้อมูล / ค้นหา',
    view: 'ตรวจสอบข้อมูล'
  };

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function renderNav(filterText) {
    var query = (filterText || '').trim().toLowerCase();
    nav.replaceChildren();
    var anyMatch = false;

    groups.forEach(function (g) {
      var matching = g.pages.filter(function (p) {
        if (!query) return true;
        var hay = (
          p.title + ' ' +
          p.description + ' ' +
          p.lessons.map(function (l) { return l.title; }).join(' ')
        ).toLowerCase();
        return hay.indexOf(query) !== -1;
      });

      if (!matching.length) return;
      anyMatch = true;

      var sec = el('section', 'nav-group');
      sec.append(el('h2', 'nav-heading', g.group));
      matching.forEach(function (p) {
        var link = el('a', 'nav-link');
        link.href = '#' + p.id;
        link.append(el('span', '', p.title));
        link.append(el('span', 'nav-count', p.lessons.length + ' งาน'));
        if (activePage && p.id === activePage.id) {
          link.setAttribute('aria-current', 'page');
        }
        sec.append(link);
      });
      nav.append(sec);
    });

    if (!anyMatch) {
      nav.append(el('p', 'nav-empty', 'ไม่พบเมนูที่ค้นหา ลองพิมพ์คำอื่น เช่น POS, สต็อก, ขาย'));
    }
  }

  function openMobileNav() {
    sidebar.classList.add('open');
    backdrop.hidden = false;
    mobileMenuBtn.setAttribute('aria-expanded', 'true');
  }

  function closeMobileNav() {
    sidebar.classList.remove('open');
    backdrop.hidden = true;
    mobileMenuBtn.setAttribute('aria-expanded', 'false');
  }

  function stopAutoplay() {
    isAutoplaying = false;
    if (autoplayTimer) {
      clearTimeout(autoplayTimer);
      autoplayTimer = null;
    }
    autoplayBar.classList.remove('running');
    autoplayStatus.hidden = true;
    btnAutoplay.classList.remove('is-playing');
    btnAutoplay.innerHTML =
      '<svg viewBox="0 0 24 24" fill="currentColor" width="15" height="15" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>' +
      '<span>เล่นอัตโนมัติ</span>';
  }

  function startAutoplayCycle() {
    if (!isAutoplaying) return;
    if (autoplayTimer) clearTimeout(autoplayTimer);
    var ms = speeds[speedIdx].ms;
    autoplayBar.style.setProperty('--autoplay-ms', ms + 'ms');
    autoplayBar.classList.remove('running');
    void autoplayBar.offsetWidth;
    autoplayBar.classList.add('running');

    autoplayTimer = setTimeout(function () {
      var steps = activePage.lessons[lessonIndex].steps;
      if (stepIndex < steps.length - 1) {
        stepIndex += 1;
        renderSlide(true);
        startAutoplayCycle();
      } else {
        stopAutoplay();
      }
    }, ms);
  }

  function toggleAutoplay() {
    if (isAutoplaying) {
      stopAutoplay();
      return;
    }
    var steps = activePage.lessons[lessonIndex].steps;
    if (stepIndex >= steps.length - 1) {
      stepIndex = 0;
      renderSlide(true);
    }
    isAutoplaying = true;
    autoplayStatus.hidden = false;
    btnAutoplay.classList.add('is-playing');
    btnAutoplay.innerHTML =
      '<svg viewBox="0 0 24 24" fill="currentColor" width="15" height="15" aria-hidden="true"><path d="M6 5h4v14H6zm8 0h4v14h-4z"/></svg>' +
      '<span>หยุดเล่น</span>';
    startAutoplayCycle();
  }

  function animatePointerToTarget(animateMove, replayStart) {
    if (rippleTimer) {
      clearTimeout(rippleTimer);
      rippleTimer = null;
    }
    clickRipple.classList.remove('active');
    guideCursor.classList.remove('clicking');

    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        var targetEl = mockScreen.querySelector('[data-active-target="true"]');
        if (!targetEl) {
          guideCursor.classList.remove('visible');
          targetCallout.classList.remove('visible');
          return;
        }

        var stageRect = screenStage.getBoundingClientRect();
        var rect = targetEl.getBoundingClientRect();
        if (!stageRect.width || !rect.width) return;

        var cx = rect.left - stageRect.left + Math.min(rect.width * 0.65, rect.width - 10);
        var cy = rect.top - stageRect.top + rect.height * 0.58;
        cx = Math.max(12, Math.min(stageRect.width - 20, cx));
        cy = Math.max(12, Math.min(stageRect.height - 20, cy));

        var badgeLeft = rect.left - stageRect.left - 8;
        var badgeTop = rect.top - stageRect.top - 12;
        badgeLeft = Math.max(6, Math.min(stageRect.width - 34, badgeLeft));
        badgeTop = Math.max(6, Math.min(stageRect.height - 30, badgeTop));

        targetCallout.textContent = String(stepIndex + 1);
        targetCallout.style.transform = 'translate(' + badgeLeft + 'px, ' + badgeTop + 'px)';
        targetCallout.classList.add('visible');

        if (!animateMove) {
          guideCursor.style.transition = 'none';
          guideCursor.style.transform = 'translate(' + cx + 'px, ' + cy + 'px)';
          guideCursor.classList.add('visible');
          void guideCursor.offsetWidth;
          guideCursor.style.transition = '';
          return;
        }

        if (replayStart) {
          var startX = Math.max(10, cx - 56);
          var startY = Math.max(10, cy - 36);
          guideCursor.style.transition = 'none';
          guideCursor.style.transform = 'translate(' + startX + 'px, ' + startY + 'px)';
          guideCursor.classList.add('visible');
          void guideCursor.offsetWidth;
          guideCursor.style.transition = '';
        }

        guideCursor.classList.add('visible');
        guideCursor.style.transform = 'translate(' + cx + 'px, ' + cy + 'px)';

        rippleTimer = setTimeout(function () {
          clickRipple.style.transform = 'translate(' + cx + 'px, ' + cy + 'px)';
          clickRipple.classList.remove('active');
          void clickRipple.offsetWidth;
          clickRipple.classList.add('active');
          guideCursor.classList.remove('clicking');
          void guideCursor.offsetWidth;
          guideCursor.classList.add('clicking');
        }, 560);
      });
    });
  }

  function renderSlide(animateMove) {
    var lesson = activePage.lessons[lessonIndex];
    var steps = lesson.steps;
    var step = steps[stepIndex];
    var isLast = stepIndex === steps.length - 1;

    byId('lesson-title').textContent = lesson.title;
    byId('step-count').textContent = 'ขั้นตอน ' + (stepIndex + 1) + ' / ' + steps.length;
    byId('progress-fill').style.width = (((stepIndex + 1) / steps.length) * 100) + '%';

    byId('step-badge').textContent = step.badge || ('ขั้นตอนที่ ' + (stepIndex + 1));
    var chip = byId('action-type-chip');
    chip.textContent = actionLabels[step.actionType] || 'ขั้นตอน';
    chip.setAttribute('data-kind', step.actionType || 'click');

    byId('action').textContent = step.title;
    byId('instruction').textContent = step.desc;
    var tipBox = byId('step-tip');
    if (step.tip) {
      tipBox.hidden = false;
      byId('step-tip-text').textContent = step.tip;
    } else {
      tipBox.hidden = true;
    }

    byId('screen-label').textContent = lesson.screenLabel || activePage.title;

    var builder = screens[step.screen];
    mockScreen.innerHTML = builder ? builder(step.state || {}) : '';

    var targetEl = mockScreen.querySelector('[data-target="' + step.target + '"]');
    if (targetEl) {
      targetEl.setAttribute('data-active-target', 'true');
      if (step.actionType === 'type') {
        targetEl.classList.add('is-typing');
      }
      targetEl.setAttribute('role', 'button');
      targetEl.setAttribute('tabindex', '0');
      targetEl.setAttribute('title', isLast ? 'เริ่มสไลด์ใหม่' : 'คลิกเพื่อไปขั้นตอนถัดไป');
      targetEl.addEventListener('click', function () {
        stopAutoplay();
        advanceSlide(true);
      });
      targetEl.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          stopAutoplay();
          advanceSlide(true);
        }
      });
    }

    animatePointerToTarget(animateMove !== false);

    // Slide Dots
    slideDots.replaceChildren();
    steps.forEach(function (_, idx) {
      var dot = el('button', 'slide-dot');
      dot.type = 'button';
      dot.setAttribute('aria-label', 'ไปที่ขั้นตอนที่ ' + (idx + 1));
      if (idx === stepIndex) dot.setAttribute('aria-current', 'step');
      dot.addEventListener('click', function () {
        stopAutoplay();
        stepIndex = idx;
        renderSlide(true);
      });
      slideDots.append(dot);
    });

    // Step Checklist
    stepList.replaceChildren();
    steps.forEach(function (st, idx) {
      var li = document.createElement('li');
      var btn = el('button', 'step-card-btn');
      btn.type = 'button';
      if (idx === stepIndex) btn.setAttribute('aria-current', 'step');
      btn.append(el('span', 'step-card-num', String(idx + 1)));
      var textWrap = el('div');
      textWrap.append(el('div', 'step-card-title', st.title));
      textWrap.append(el('div', 'step-card-sub', st.badge + ' · ' + (actionLabels[st.actionType] || '')));
      btn.append(textWrap);
      btn.addEventListener('click', function () {
        stopAutoplay();
        stepIndex = idx;
        renderSlide(true);
        byId('slide-deck').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
      li.append(btn);
      stepList.append(li);
    });

    btnPrev.disabled = stepIndex === 0;
    btnNext.disabled = steps.length <= 1;
    btnNext.innerHTML = isLast && steps.length > 1
      ? '<span>เริ่มใหม่</span>'
      : '<span>ถัดไป</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="m9 18 6-6-6-6"/></svg>';
  }

  function advanceSlide(wrapToStart) {
    var steps = activePage.lessons[lessonIndex].steps;
    if (stepIndex < steps.length - 1) {
      stepIndex += 1;
    } else if (wrapToStart) {
      stepIndex = 0;
    } else {
      return;
    }
    renderSlide(true);
  }

  function renderTopicTabs() {
    topicTabs.replaceChildren();
    activePage.lessons.forEach(function (lesson, idx) {
      var btn = el('button', 'topic-tab');
      btn.type = 'button';
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', idx === lessonIndex ? 'true' : 'false');
      btn.append(el('span', 'topic-tab-num', 'งานที่ ' + (idx + 1)));
      btn.append(el('span', '', lesson.title));
      btn.addEventListener('click', function () {
        stopAutoplay();
        lessonIndex = idx;
        stepIndex = 0;
        renderTopicTabs();
        renderSlide(true);
      });
      topicTabs.append(btn);
    });
  }

  function renderMenuPager() {
    var pager = byId('menu-pager');
    pager.replaceChildren();
    var idx = flatPages.findIndex(function (p) { return p.id === activePage.id; });
    if (idx > 0) {
      var prevPage = flatPages[idx - 1];
      var prevLink = el('a', 'pager-link prev');
      prevLink.href = '#' + prevPage.id;
      prevLink.append(el('span', 'pager-dir', '← เมนูก่อนหน้า'));
      prevLink.append(el('span', 'pager-title', prevPage.title));
      pager.append(prevLink);
    }
    if (idx < flatPages.length - 1) {
      var nextPage = flatPages[idx + 1];
      var nextLink = el('a', 'pager-link next');
      nextLink.href = '#' + nextPage.id;
      nextLink.append(el('span', 'pager-dir', 'เมนูถัดไป →'));
      nextLink.append(el('span', 'pager-title', nextPage.title));
      pager.append(nextLink);
    }
  }

  function showPage(shouldScroll) {
    stopAutoplay();
    var hash = (location.hash || '').replace('#', '');
    if (hash === 'content') return;
    activePage = pageMap.get(hash) || flatPages[0];
    lessonIndex = 0;
    stepIndex = 0;

    document.title = activePage.title + ' | คู่มือเจ้าของร้าน มือสองมือดี';
    byId('page-group').textContent = activePage.group;
    byId('page-route').textContent = activePage.route;
    byId('page-title').textContent = activePage.title;
    byId('page-description').textContent = activePage.description;

    renderNav(navSearch.value);
    renderTopicTabs();
    renderSlide(true);
    renderMenuPager();

    if (shouldScroll) {
      closeMobileNav();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  function enterPresentation() {
    document.body.classList.add('presenting');
    if (document.documentElement.requestFullscreen) {
      document.documentElement.requestFullscreen().catch(function () {});
    }
    setTimeout(function () { animatePointerToTarget(false); }, 80);
  }

  function exitPresentation() {
    document.body.classList.remove('presenting');
    if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(function () {});
    }
    setTimeout(function () { animatePointerToTarget(false); }, 80);
  }

  // Event Listeners
  navSearch.addEventListener('input', function () {
    renderNav(navSearch.value);
  });

  nav.addEventListener('click', function (ev) {
    if (ev.target.closest('a')) {
      closeMobileNav();
    }
  });

  mobileMenuBtn.addEventListener('click', openMobileNav);
  closeSidebarBtn.addEventListener('click', closeMobileNav);
  backdrop.addEventListener('click', closeMobileNav);

  btnPrev.addEventListener('click', function () {
    stopAutoplay();
    if (stepIndex > 0) {
      stepIndex -= 1;
      renderSlide(true);
    }
  });

  btnNext.addEventListener('click', function () {
    stopAutoplay();
    advanceSlide(true);
  });

  btnAutoplay.addEventListener('click', toggleAutoplay);

  btnSpeed.addEventListener('click', function () {
    speedIdx = (speedIdx + 1) % speeds.length;
    btnSpeed.textContent = speeds[speedIdx].label;
    if (isAutoplaying) startAutoplayCycle();
  });

  btnReplay.addEventListener('click', function () {
    animatePointerToTarget(true, true);
  });

  btnPresent.addEventListener('click', enterPresentation);
  btnPresentBar.addEventListener('click', enterPresentation);
  btnExitPresent.addEventListener('click', exitPresentation);
  btnPrint.addEventListener('click', function () { window.print(); });

  document.addEventListener('fullscreenchange', function () {
    if (!document.fullscreenElement && document.body.classList.contains('presenting')) {
      document.body.classList.remove('presenting');
      setTimeout(function () { animatePointerToTarget(false); }, 60);
    }
  });

  document.addEventListener('keydown', function (ev) {
    var tag = (ev.target && ev.target.tagName) ? ev.target.tagName.toLowerCase() : '';
    if (tag === 'input' || tag === 'textarea') return;

    if (ev.key === 'Escape' && document.body.classList.contains('presenting')) {
      exitPresentation();
    } else if (ev.key === 'ArrowRight') {
      ev.preventDefault();
      stopAutoplay();
      advanceSlide(true);
    } else if (ev.key === 'ArrowLeft') {
      ev.preventDefault();
      stopAutoplay();
      if (stepIndex > 0) {
        stepIndex -= 1;
        renderSlide(true);
      }
    } else if (ev.key === ' ') {
      ev.preventDefault();
      toggleAutoplay();
    } else if (ev.key === 'r' || ev.key === 'R') {
      animatePointerToTarget(true, true);
    }
  });

  window.addEventListener('resize', function () {
    animatePointerToTarget(false);
  });

  window.addEventListener('hashchange', function () {
    showPage(true);
  });

  showPage(false);
})();
