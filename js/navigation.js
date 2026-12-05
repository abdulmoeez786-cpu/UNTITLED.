/**
 * navigation.js
 *
 * Controls contextual bottom dock visibility and Home navigation
 * across the single-panel stages of UNTITLED.
 */

(function () {
  'use strict';

  let dockEl;
  let dockHomeBtn;
  let dockResultsBtn;

  /**
   * Update dock visibility based on current stage:
   * - 'home': dock hidden
   * - 'middle' (receiving / files / organizing): dock visible with Home only
   * - 'results': dock visible with Home + Results
   */
  function setStage(stage) {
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

    setStage('home');
  }

  function initNavigation() {
    dockEl = document.getElementById('floating-dock');
    dockHomeBtn = document.getElementById('dock-home-btn');
    dockResultsBtn = document.getElementById('dock-results-btn');

    if (dockHomeBtn) {
      dockHomeBtn.addEventListener('click', goHome);
    }

    setStage('home');
  }

  window.UNTITLED_NAV = {
    init: initNavigation,
    setStage: setStage,
    goHome: goHome
  };
})();
