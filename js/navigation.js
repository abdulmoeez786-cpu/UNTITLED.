(function () {
  'use strict';

  let dockEl;
  let dockHomeBtn;
  let dockResultsBtn;
  let navEl;
  let navToggleBtn;
  let navResultsLink;
  let navResetBtn;
  let brandHomeLink;
  let navLinks = [];

  function closeMobileNav() {
    if (!navEl || !navToggleBtn) return;
    navEl.classList.remove('is-open');
    navToggleBtn.setAttribute('aria-expanded', 'false');
  }

  function setActiveNav(target) {
    navLinks.forEach(function (link) {
      link.classList.toggle('active', link.dataset.nav === target);
    });
  }

  function setStage(stage) {
    if (navResultsLink) {
      navResultsLink.hidden = stage !== 'results';
    }

    if (stage === 'results') {
      setActiveNav('results');
    } else if (stage === 'middle') {
      setActiveNav('upload');
    } else {
      setActiveNav('home');
    }

    if (!dockEl) return;

    if (stage === 'home') {
      dockEl.hidden = true;
      return;
    }

    dockEl.hidden = false;

    if (dockResultsBtn) {
      dockResultsBtn.hidden = stage !== 'results';
    }

    if (dockHomeBtn && dockResultsBtn) {
      dockHomeBtn.classList.toggle('active', stage !== 'results');
      dockResultsBtn.classList.toggle('active', stage === 'results');
    }
  }

  function goHome() {
    const heroGrid = document.getElementById('home');
    const receivingStage = document.getElementById('receiving-stage');
    const selectedPanel = document.getElementById('selected-files-panel');
    const organizingStage = document.getElementById('organizing-stage');
    const resultsSection = document.getElementById('results');

    if (receivingStage) receivingStage.hidden = true;
    if (selectedPanel) selectedPanel.hidden = true;
    if (organizingStage) organizingStage.hidden = true;
    if (resultsSection) resultsSection.hidden = true;
    if (heroGrid) {
      heroGrid.hidden = false;
      heroGrid.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    if (window.UNTITLED_UPLOAD && typeof window.UNTITLED_UPLOAD.clearFiles === 'function') {
      window.UNTITLED_UPLOAD.clearFiles();
    }

    closeMobileNav();
    setStage('home');
  }

  function handleNavClick(event) {
    const link = event.currentTarget;
    const target = link.dataset.nav;

    if (target === 'home') {
      event.preventDefault();
      goHome();
      return;
    }

    if (target === 'upload') {
      event.preventDefault();
      const uploadSection = document.getElementById('organize');
      const heroGrid = document.getElementById('home');
      if (heroGrid) heroGrid.hidden = false;
      if (uploadSection) {
        uploadSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      setActiveNav('upload');
      closeMobileNav();
      return;
    }

    if (target === 'results') {
      event.preventDefault();
      const resultsSection = document.getElementById('results');
      if (resultsSection && !resultsSection.hidden) {
        resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        setActiveNav('results');
      }
      closeMobileNav();
    }
  }

  function initNavigation() {
    dockEl = document.getElementById('floating-dock');
    dockHomeBtn = document.getElementById('dock-home-btn');
    dockResultsBtn = document.getElementById('dock-results-btn');
    navEl = document.getElementById('main-nav');
    navToggleBtn = document.getElementById('nav-toggle');
    navResultsLink = document.getElementById('nav-results-link');
    navResetBtn = document.getElementById('nav-reset-btn');
    brandHomeLink = document.getElementById('brand-home-link');
    navLinks = Array.from(document.querySelectorAll('.main-nav .nav-link'));

    if (dockHomeBtn) {
      dockHomeBtn.addEventListener('click', goHome);
    }

    if (brandHomeLink) {
      brandHomeLink.addEventListener('click', function (event) {
        event.preventDefault();
        goHome();
      });
    }

    if (navResetBtn) {
      navResetBtn.addEventListener('click', goHome);
    }

    if (navToggleBtn && navEl) {
      navToggleBtn.addEventListener('click', function () {
        const isOpen = navEl.classList.toggle('is-open');
        navToggleBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      });
    }

    navLinks.forEach(function (link) {
      link.addEventListener('click', handleNavClick);
    });

    setStage('home');
  }

  window.UNTITLED_NAV = {
    init: initNavigation,
    setStage: setStage,
    goHome: goHome
  };
})();
