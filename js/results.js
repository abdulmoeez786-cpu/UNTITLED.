/**
 * results.js
 *
 * Manages the presentation of organized file trees, category counts,
 * and summary metrics after organization completes.
 */

(function () {
  'use strict';

  function formatSize(bytes) {
    if (!Number.isFinite(bytes) || bytes <= 0) return '0 Bytes';
    if (bytes < 1024) return bytes + ' Bytes';
    const units = ['KB', 'MB', 'GB', 'TB'];
    let value = bytes / 1024;
    let idx = 0;
    while (value >= 1024 && idx < units.length - 1) {
      value /= 1024;
      idx++;
    }
    return value.toFixed(value >= 100 ? 0 : value >= 10 ? 1 : 2) + ' ' + units[idx];
  }

  /**
   * Render organized results into the existing #results section.
   */
  function renderResults(result) {
    if (!result || !result.summary) return;

    const summary = result.summary;
    const metricValues = document.querySelectorAll('#results .metric-value');
    const activeCategoriesCount = Object.keys(summary.categoryCounts).filter(function (cat) {
      return summary.categoryCounts[cat] > 0;
    }).length;

    if (metricValues.length >= 3) {
      metricValues[0].textContent = String(summary.totalFiles);
      metricValues[1].textContent = formatSize(summary.totalSize);
      metricValues[2].textContent = String(activeCategoriesCount);
    }

    // Update metric labels to reflect Total Size on the second card
    const metricLabels = document.querySelectorAll('#results .metric-label');
    if (metricLabels.length >= 2) {
      metricLabels[1].textContent = 'Total Size';
    }

    // Update category cards
    const categoryCards = document.querySelectorAll('#results .category-card');
    categoryCards.forEach(function (card) {
      const nameEl = card.querySelector('.category-name');
      const metaEl = card.querySelector('.category-meta');
      if (!nameEl || !metaEl) return;

      const catName = nameEl.textContent.trim();
      const count = summary.categoryCounts[catName] || 0;
      metaEl.textContent = count === 1 ? '1 file' : count + ' files';

      if (count > 0) {
        card.classList.add('has-files');
      } else {
        card.classList.remove('has-files');
      }
    });

    // Update folder-tree preview
    const badgeEl = document.querySelector('#results .tree-preview-badge');
    const emptyStateEl = document.querySelector('#results .tree-empty-state');
    const panelEl = document.querySelector('#results .tree-preview-panel');

    if (badgeEl) {
      badgeEl.textContent = summary.totalFiles === 1 ? '1 file' : summary.totalFiles + ' files';
    }

    if (!panelEl) return;

    const existingTree = panelEl.querySelector('.folder-tree');
    if (existingTree) {
      existingTree.remove();
    }

    if (summary.totalFiles === 0) {
      if (emptyStateEl) emptyStateEl.hidden = false;
      return;
    }

    if (emptyStateEl) emptyStateEl.hidden = true;

    const treeContainer = document.createElement('div');
    treeContainer.className = 'folder-tree';

    const rootHeader = document.createElement('div');
    rootHeader.className = 'tree-root-name';
    rootHeader.textContent = result.rootName + '/';
    treeContainer.appendChild(rootHeader);

    Object.keys(result.folders).forEach(function (category) {
      const items = result.folders[category];
      if (!items || items.length === 0) return;

      const folderGroup = document.createElement('div');
      folderGroup.className = 'tree-folder-group';

      const folderTitle = document.createElement('div');
      folderTitle.className = 'tree-folder-name';
      folderTitle.textContent = category + '/ (' + items.length + ')';
      folderGroup.appendChild(folderTitle);

      const fileList = document.createElement('ul');
      fileList.className = 'tree-file-list';

      items.forEach(function (fileEntry) {
        const li = document.createElement('li');
        li.className = 'tree-file-item';
        li.textContent = fileEntry.destinationName;
        fileList.appendChild(li);
      });

      folderGroup.appendChild(fileList);
      treeContainer.appendChild(folderGroup);
    });

    panelEl.appendChild(treeContainer);

    // Enable export buttons when organized files exist
    const downloadBtn = document.getElementById('download-zip-btn');
    if (downloadBtn) {
      downloadBtn.disabled = false;
      downloadBtn.setAttribute('aria-disabled', 'false');
    }

    const exportFolderBtn = document.getElementById('export-folder-btn');
    if (exportFolderBtn && window.UNTITLED_EXPORT && window.UNTITLED_EXPORT.isFolderExportSupported()) {
      exportFolderBtn.hidden = false;
      exportFolderBtn.disabled = false;
      exportFolderBtn.setAttribute('aria-disabled', 'false');
    }
  }

  window.UNTITLED_RESULTS = {
    render: renderResults
  };
})();
