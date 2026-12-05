/**
 * main.js
 *
 * Application entry point for UNTITLED.
 * Responsible for initializing UI modules once the DOM is ready,
 * running the "Organize Files" flow, and wiring the export buttons.
 */

(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    // 1. Initialize each module once the page is ready
    if (window.UNTITLED_NAV && typeof window.UNTITLED_NAV.init === 'function') {
      window.UNTITLED_NAV.init();
    }

    if (window.UNTITLED_UPLOAD && typeof window.UNTITLED_UPLOAD.init === 'function') {
      window.UNTITLED_UPLOAD.init();
    }

    if (window.UNTITLED_ANIMATION && typeof window.UNTITLED_ANIMATION.init === 'function') {
      window.UNTITLED_ANIMATION.init();
    }

    // 2. Organize Files button
    const organizeBtn = document.getElementById('organize-files-btn');
    let isOrganizing = false;

    if (organizeBtn) {
      organizeBtn.addEventListener('click', function () {
        if (isOrganizing) return;
        if (!window.UNTITLED_UPLOAD || !window.UNTITLED_ORGANIZER || !window.UNTITLED_RESULTS || !window.UNTITLED_ANIMATION) {
          return;
        }

        const files = window.UNTITLED_UPLOAD.getFiles();
        if (!files || files.length === 0) return;

        isOrganizing = true;
        organizeBtn.disabled = true;
        organizeBtn.textContent = 'Organizing...';

        const selectedPanel = document.getElementById('selected-files-panel');
        const organizingSection = document.getElementById('organizing-stage');
        const resultsSection = document.getElementById('results');

        if (selectedPanel) selectedPanel.hidden = true;
        if (resultsSection) resultsSection.hidden = true;
        if (window.UNTITLED_NAV) window.UNTITLED_NAV.setStage('middle');
        if (organizingSection) {
          organizingSection.hidden = false;
          organizingSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }

        window.UNTITLED_ANIMATION.startProgressUI(files.length);

        let organizationDone = false;

        // Play the video; if it ends before sorting finishes, show a waiting message
        const videoPromise = window.UNTITLED_ANIMATION.playSequence().then(function () {
          if (!organizationDone) {
            window.UNTITLED_ANIMATION.showWaitingForProcessing();
          }
        });

        // Sort the files in the background, reporting progress
        const organizePromise = window.UNTITLED_ORGANIZER
          .organizeFiles(files, function (progress) {
            window.UNTITLED_ANIMATION.updateProgress(progress);
          })
          .then(function (result) {
            organizationDone = true;
            return result;
          });

        // Show results only when BOTH the video and the sorting are finished
        Promise.all([videoPromise, organizePromise])
          .then(function (values) {
            const result = values[1];
            window.UNTITLED_ANIMATION.completeProgressUI();
            window.UNTITLED_RESULTS.render(result);

            if (organizingSection) organizingSection.hidden = true;
            if (window.UNTITLED_NAV) window.UNTITLED_NAV.setStage('results');
            if (resultsSection) {
              resultsSection.hidden = false;
              resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
          })
          .catch(function (err) {
            console.error('Organization error:', err);
          })
          .finally(function () {
            isOrganizing = false;
            organizeBtn.disabled = false;
            organizeBtn.textContent = 'Organize Files';
          });
      });
    }

    // 3. Export buttons (written ONCE, at the DOMContentLoaded level)
    const downloadZipBtn = document.getElementById('download-zip-btn');
    const exportFolderBtn = document.getElementById('export-folder-btn');
    const exportStatusPanel = document.getElementById('export-status-panel');
    const exportStatusText = document.getElementById('export-status-text');
    const exportStatusPercent = document.getElementById('export-status-percent');
    const exportProgressTrack = document.getElementById('export-progress-track');
    const exportProgressFill = document.getElementById('export-progress-fill');

    function setExportUI(state, text, percent) {
      if (!exportStatusPanel) return;
      exportStatusPanel.hidden = false;
      exportStatusPanel.classList.remove('is-success', 'is-error');
      if (state === 'success') exportStatusPanel.classList.add('is-success');
      if (state === 'error') exportStatusPanel.classList.add('is-error');

      if (exportStatusText && text) exportStatusText.textContent = text;
      const pct = Math.min(100, Math.max(0, percent || 0));
      if (exportStatusPercent) exportStatusPercent.textContent = pct + '%';
      if (exportProgressFill) exportProgressFill.style.width = pct + '%';
      if (exportProgressTrack) exportProgressTrack.setAttribute('aria-valuenow', String(pct));
    }

    if (downloadZipBtn) {
      downloadZipBtn.addEventListener('click', function () {
        if (!window.UNTITLED_ORGANIZER || !window.UNTITLED_EXPORT) return;
        const result = window.UNTITLED_ORGANIZER.getLastResult();
        if (!result || !result.summary || result.summary.totalFiles === 0) return;

        downloadZipBtn.disabled = true;
        downloadZipBtn.setAttribute('aria-disabled', 'true');
        setExportUI('progress', 'Preparing ZIP archive...', 0);

        window.UNTITLED_EXPORT
          .exportAsZip(result, function (progress) {
            setExportUI('progress', progress.statusText, progress.percentage);
          })
          .then(function (info) {
            setExportUI('success', 'Download ready: ' + info.filename + ' (' + info.count + ' files)', 100);
          })
          .catch(function (err) {
            setExportUI('error', err && err.message ? err.message : 'ZIP export failed. Please retry.', 0);
          })
          .finally(function () {
            downloadZipBtn.disabled = false;
            downloadZipBtn.setAttribute('aria-disabled', 'false');
          });
      });
    }

    if (exportFolderBtn) {
      exportFolderBtn.addEventListener('click', function () {
        if (!window.UNTITLED_ORGANIZER || !window.UNTITLED_EXPORT) return;
        const result = window.UNTITLED_ORGANIZER.getLastResult();
        if (!result || !result.summary || result.summary.totalFiles === 0) return;

        exportFolderBtn.disabled = true;
        setExportUI('progress', 'Select a destination folder...', 0);

        window.UNTITLED_EXPORT
          .exportToFolder(result, function (progress) {
            setExportUI('progress', progress.statusText, progress.percentage);
          })
          .then(function (info) {
            setExportUI('success', 'Saved ' + info.count + ' files to UNTITLED_ORGANIZED/.', 100);
          })
          .catch(function (err) {
            if (err && err.name === 'AbortError') {
              if (exportStatusPanel) exportStatusPanel.hidden = true;
              return;
            }
            setExportUI('error', err && err.message ? err.message : 'Folder export failed.', 0);
          })
          .finally(function () {
            exportFolderBtn.disabled = false;
          });
      });
    }
  });
})();
