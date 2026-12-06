(function () {
  'use strict';

  let dockEl;
  let dockHomeBtn;
  let dockUploadBtn;
  let dockResultsBtn;
  let dockResetBtn;
  let brandHomeLink;

  function setActiveDock(target) {
    if (dockHomeBtn) dockHomeBtn.classList.toggle('active', target === 'home');
    if (dockUploadBtn) dockUploadBtn.classList.toggle('active', target === 'upload');
    if (dockResultsBtn) dockResultsBtn.classList.toggle('active', target === 'results');
  }

  function setStage(stage) {
    if (!dockEl) return;

    dockEl.hidden = false;

    if (dockResultsBtn) {
      dockResultsBtn.hidden = stage !== 'results';
    }

    if (stage === 'results') {
      setActiveDock('results');
    } else if (stage === 'middle') {
      setActiveDock('upload');
    } else {
      setActiveDock('home');
    }
  }

  function goHome() {
    const heroGrid = document.getElementById('home');
    const feedbackSection = document.getElementById('feedback');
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
    if (feedbackSection) feedbackSection.hidden = false;

    if (window.UNTITLED_UPLOAD && typeof window.UNTITLED_UPLOAD.clearFiles === 'function') {
      window.UNTITLED_UPLOAD.clearFiles();
    }

    setStage('home');
  }

  function goToUpload() {
    const heroGrid = document.getElementById('home');
    const uploadSection = document.getElementById('organize');
    if (heroGrid) heroGrid.hidden = false;
    if (uploadSection) {
      uploadSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    setActiveDock('upload');
  }

  function goToResults(event) {
    if (event) event.preventDefault();
    const resultsSection = document.getElementById('results');
    if (resultsSection && !resultsSection.hidden) {
      resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setActiveDock('results');
    }
  }

  function initNavigation() {
    dockEl = document.getElementById('floating-dock');
    dockHomeBtn = document.getElementById('dock-home-btn');
    dockUploadBtn = document.getElementById('dock-upload-btn');
    dockResultsBtn = document.getElementById('dock-results-btn');
    dockResetBtn = document.getElementById('dock-reset-btn');
    brandHomeLink = document.getElementById('brand-home-link');

    if (dockHomeBtn) {
      dockHomeBtn.addEventListener('click', goHome);
    }

    if (dockUploadBtn) {
      dockUploadBtn.addEventListener('click', goToUpload);
    }

    if (dockResultsBtn) {
      dockResultsBtn.addEventListener('click', goToResults);
    }

    if (dockResetBtn) {
      dockResetBtn.addEventListener('click', goHome);
    }

    if (brandHomeLink) {
      brandHomeLink.addEventListener('click', function (event) {
        event.preventDefault();
        goHome();
      });
    }

    setStage('home');
  }

  window.UNTITLED_NAV = {
    init: initNavigation,
    setStage: setStage,
    goHome: goHome
  };
})();
