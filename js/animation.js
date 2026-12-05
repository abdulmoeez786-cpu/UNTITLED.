/**
 * animation.js
 *
 * Manages the robotic-arms organizing video (assets/videos/animation.mp4),
 * playback lifecycle events, fallback states, and progress UI updates for UNTITLED.
 */

(function () {
  'use strict';

  let videoEl;
  let emptyStateEl;
  let fallbackStateEl;
  let progressPanelEl;
  let progressSubheadingEl;
  let progressPercentageEl;
  let progressBarTrackEl;
  let progressBarFillEl;
  let progressCountEl;
  let progressCurrentFileEl;

  let hasVideoError = false;
  let isPlaying = false;

  function showFallbackState(message) {
    if (videoEl) {
      videoEl.classList.remove('is-visible');
    }
    if (emptyStateEl) {
      emptyStateEl.hidden = true;
    }
    if (fallbackStateEl) {
      const desc = document.getElementById('video-fallback-desc');
      if (desc && message) {
        desc.textContent = message;
      }
      fallbackStateEl.hidden = false;
    }
  }

  function initAnimation() {
    videoEl = document.getElementById('organizing-video');
    emptyStateEl = document.getElementById('video-empty-state');
    fallbackStateEl = document.getElementById('video-fallback-state');
    progressPanelEl = document.getElementById('organizing-progress-panel');
    progressSubheadingEl = document.getElementById('progress-subheading');
    progressPercentageEl = document.getElementById('progress-percentage');
    progressBarTrackEl = document.getElementById('progress-bar-track');
    progressBarFillEl = document.getElementById('progress-bar-fill');
    progressCountEl = document.getElementById('progress-count');
    progressCurrentFileEl = document.getElementById('progress-current-file');

    if (!videoEl) return;

    // Ensure no autoplay on initial load
    videoEl.autoplay = false;
    videoEl.pause();

    videoEl.addEventListener('loadedmetadata', function () {
      hasVideoError = false;
    });

    videoEl.addEventListener('canplay', function () {
      hasVideoError = false;
    });

    videoEl.addEventListener('play', function () {
      isPlaying = true;
    });

    videoEl.addEventListener('ended', function () {
      isPlaying = false;
    });

    videoEl.addEventListener('error', function () {
      hasVideoError = true;
      isPlaying = false;
    });
  }

  /**
   * Show the progress UI and reset counters to 0%.
   */
  function startProgressUI(totalFiles) {
    if (progressPanelEl) progressPanelEl.hidden = false;
    if (progressSubheadingEl) progressSubheadingEl.textContent = 'Sorting everything into its place.';
    updateProgress({
      totalFiles: totalFiles,
      processedFiles: 0,
      currentFileName: 'Preparing...',
      currentCategory: '',
      percentage: 0
    });
  }

  /**
   * Update progress UI from real organizer.js callbacks.
   */
  function updateProgress(progress) {
    if (!progress) return;
    const pct = Math.min(100, Math.max(0, progress.percentage || 0));

    if (progressPercentageEl) progressPercentageEl.textContent = pct + '%';
    if (progressBarFillEl) progressBarFillEl.style.width = pct + '%';
    if (progressBarTrackEl) progressBarTrackEl.setAttribute('aria-valuenow', String(pct));
    if (progressCountEl) {
      progressCountEl.textContent = progress.processedFiles + ' / ' + progress.totalFiles + ' files';
    }
    if (progressCurrentFileEl) {
      const catSuffix = progress.currentCategory ? ' (' + progress.currentCategory + ')' : '';
      progressCurrentFileEl.textContent = (progress.currentFileName || '') + catSuffix;
    }
  }

  /**
   * Play animation.mp4 once from the beginning.
   * Resolves when playback ends, or resolves immediately if video fails/is unavailable.
   */
  function playSequence() {
    return new Promise(function (resolve) {
      if (!videoEl || hasVideoError) {
        showFallbackState('Processing your files in the background.');
        resolve({ played: false });
        return;
      }

      if (isPlaying) {
        resolve({ played: true });
        return;
      }

      if (emptyStateEl) emptyStateEl.hidden = true;
      if (fallbackStateEl) fallbackStateEl.hidden = true;
      videoEl.classList.add('is-visible');

      try {
        videoEl.currentTime = 0;
      } catch (e) {
        // Ignore seek errors if metadata not yet loaded
      }

      let settled = false;
      function finish(result) {
        if (settled) return;
        settled = true;
        isPlaying = false;
        videoEl.removeEventListener('ended', onEnded);
        videoEl.removeEventListener('error', onError);
        resolve(result);
      }

      function onEnded() {
        finish({ played: true });
      }

      function onError() {
        hasVideoError = true;
        showFallbackState('Video unavailable. Continuing file organization.');
        finish({ played: false });
      }

      videoEl.addEventListener('ended', onEnded);
      videoEl.addEventListener('error', onError);

      const playPromise = videoEl.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(function () {
          showFallbackState('Playback blocked by browser. Continuing file organization.');
          finish({ played: false });
        });
      }
    });
  }

  function showWaitingForProcessing() {
    if (progressSubheadingEl) {
      progressSubheadingEl.textContent = 'Animation complete. Finishing remaining files...';
    }
  }

  function completeProgressUI() {
    if (progressSubheadingEl) {
      progressSubheadingEl.textContent = 'Organization complete.';
    }
  }

  window.UNTITLED_ANIMATION = {
    init: initAnimation,
    startProgressUI: startProgressUI,
    updateProgress: updateProgress,
    playSequence: playSequence,
    showWaitingForProcessing: showWaitingForProcessing,
    completeProgressUI: completeProgressUI
  };
})();
