/**
 * upload.js
 *
 * Handles file and folder selection, drag-and-drop interactions,
 * metadata collection, duplicate detection, and file list management for UNTITLED.
 */

(function () {
  'use strict';

  const selectedFiles = [];
  const fileKeys = new Set();

  let dropzone;
  let fileInput;
  let folderInput;
  let browseFilesBtn;
  let browseFolderBtn;
  let feedbackEl;
  let panelEl;
  let listEl;
  let summaryCountEl;
  let summarySizeEl;
  let clearBtn;
  let organizeBtn;
  let dragCounter = 0;

  /**
   * Format byte count into Bytes, KB, MB, or GB.
   */
  function formatFileSize(bytes) {
    if (!Number.isFinite(bytes) || bytes < 0) return '0 Bytes';
    if (bytes === 0) return '0 Bytes';
    if (bytes < 1024) return bytes + ' Bytes';

    const units = ['KB', 'MB', 'GB', 'TB'];
    let value = bytes / 1024;
    let unitIndex = 0;

    while (value >= 1024 && unitIndex < units.length - 1) {
      value /= 1024;
      unitIndex++;
    }

    return value.toFixed(value >= 100 ? 0 : value >= 10 ? 1 : 2) + ' ' + units[unitIndex];
  }

  /**
   * Extract lowercase extension without dot, or empty string if none.
   */
  function getExtension(fileName) {
    if (!fileName || typeof fileName !== 'string') return '';
    const lastDot = fileName.lastIndexOf('.');
    if (lastDot <= 0 || lastDot === fileName.length - 1) return '';
    return fileName.slice(lastDot + 1).toLowerCase();
  }

  /**
   * Build a unique key to prevent duplicate selection of the same file
   * while allowing identical filenames in different folders.
   */
  function buildFileKey(file, relativePath) {
    const pathKey = relativePath || file.name;
    return pathKey + '|' + file.size + '|' + file.lastModified;
  }

  /**
   * Show an error or informational message in the upload feedback banner.
   */
  function showFeedback(message, type) {
    if (!feedbackEl) return;
    feedbackEl.textContent = message;
    feedbackEl.classList.remove('is-error', 'is-info');
    feedbackEl.classList.add(type === 'error' ? 'is-error' : 'is-info');
    feedbackEl.hidden = false;
  }

  function clearFeedback() {
    if (!feedbackEl) return;
    feedbackEl.hidden = true;
    feedbackEl.textContent = '';
    feedbackEl.classList.remove('is-error', 'is-info');
  }

  /**
   * Add an array of { file, relativePath } entries to state.
   */
  function addFileEntries(entries) {
    if (!entries || entries.length === 0) {
      showFeedback('No valid files were selected.', 'error');
      return;
    }

    let addedCount = 0;
    let duplicateCount = 0;
    let invalidCount = 0;

    entries.forEach(function (entry) {
      const file = entry.file;
      if (!file || typeof file.name !== 'string' || typeof file.size !== 'number') {
        invalidCount++;
        return;
      }

      const relativePath = entry.relativePath || file.webkitRelativePath || '';
      const key = buildFileKey(file, relativePath);

      if (fileKeys.has(key)) {
        duplicateCount++;
        return;
      }

      fileKeys.add(key);
      const ext = getExtension(file.name);

      selectedFiles.push({
        key: key,
        name: file.name,
        extension: ext,
        size: file.size,
        formattedSize: formatFileSize(file.size),
        type: file.type || 'application/octet-stream',
        relativePath: relativePath,
        file: file
      });

      addedCount++;
    });

    if (addedCount > 0) {
      clearFeedback();
    }

    if (duplicateCount > 0 && invalidCount > 0) {
      showFeedback(
        duplicateCount + ' duplicate file(s) skipped and ' + invalidCount + ' invalid entry(ies) ignored.',
        'error'
      );
    } else if (duplicateCount > 0) {
      showFeedback(
        duplicateCount + ' duplicate file(s) skipped.',
        'info'
      );
    } else if (invalidCount > 0) {
      showFeedback(
        invalidCount + ' invalid or inaccessible file(s) could not be added.',
        'error'
      );
    }

    renderFileList();
  }

  /**
   * Remove a single file by its key.
   */
  function removeFileByKey(key) {
    const index = selectedFiles.findIndex(function (item) {
      return item.key === key;
    });

    if (index !== -1) {
      selectedFiles.splice(index, 1);
      fileKeys.delete(key);
      clearFeedback();
      renderFileList();
    }
  }

  /**
   * Clear all selected files and reset to empty state.
   */
  function clearFiles() {
    selectedFiles.length = 0;
    fileKeys.clear();
    if (fileInput) fileInput.value = '';
    if (folderInput) folderInput.value = '';
    clearFeedback();
    renderFileList();
  }

  /**
   * Render the selected files list and summary.
   */
  function renderFileList() {
    if (!panelEl || !listEl || !summaryCountEl || !summarySizeEl || !organizeBtn) return;

    const count = selectedFiles.length;
    const heroGrid = document.getElementById('home');
    const receivingStage = document.getElementById('receiving-stage');

    if (count === 0) {
      if (heroGrid) heroGrid.hidden = false;
      if (receivingStage) receivingStage.hidden = true;
      panelEl.hidden = true;
      listEl.innerHTML = '';
      summaryCountEl.textContent = '0 files';
      summarySizeEl.textContent = '0 Bytes';
      organizeBtn.disabled = true;
      organizeBtn.setAttribute('aria-disabled', 'true');
      if (window.UNTITLED_NAV) window.UNTITLED_NAV.setStage('home');
      return;
    }

    if (heroGrid) heroGrid.hidden = true;
    if (receivingStage) receivingStage.hidden = false;
    panelEl.hidden = true;
    if (window.UNTITLED_NAV) window.UNTITLED_NAV.setStage('middle');

    setTimeout(function () {
      if (receivingStage) receivingStage.hidden = true;
      panelEl.hidden = false;
    }, 450);
    organizeBtn.disabled = false;
    organizeBtn.setAttribute('aria-disabled', 'false');

    const totalBytes = selectedFiles.reduce(function (sum, item) {
      return sum + item.size;
    }, 0);

    summaryCountEl.textContent = count === 1 ? '1 file' : count + ' files';
    summarySizeEl.textContent = formatFileSize(totalBytes);

    const fragment = document.createDocumentFragment();

    selectedFiles.forEach(function (item) {
      const li = document.createElement('li');
      li.className = 'file-row';

      const mainDiv = document.createElement('div');
      mainDiv.className = 'file-row-main';

      const iconDiv = document.createElement('div');
      iconDiv.className = 'file-type-icon';
      iconDiv.setAttribute('aria-hidden', 'true');
      iconDiv.innerHTML =
        '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' +
        '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>' +
        '<polyline points="14 2 14 8 20 8"></polyline>' +
        '</svg>';

      const metaDiv = document.createElement('div');
      metaDiv.className = 'file-meta-text';

      const nameSpan = document.createElement('span');
      nameSpan.className = 'file-name';
      nameSpan.textContent = item.name;
      metaDiv.appendChild(nameSpan);

      if (item.relativePath && item.relativePath !== item.name) {
        const pathSpan = document.createElement('span');
        pathSpan.className = 'file-path';
        pathSpan.textContent = item.relativePath;
        metaDiv.appendChild(pathSpan);
      }

      mainDiv.appendChild(iconDiv);
      mainDiv.appendChild(metaDiv);

      const rightDiv = document.createElement('div');
      rightDiv.className = 'file-row-right';

      const extSpan = document.createElement('span');
      extSpan.className = 'file-ext-badge';
      extSpan.textContent = item.extension ? item.extension : 'FILE';

      const sizeSpan = document.createElement('span');
      sizeSpan.className = 'file-size';
      sizeSpan.textContent = item.formattedSize;

      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'file-remove-btn';
      removeBtn.setAttribute('aria-label', 'Remove ' + item.name);
      removeBtn.innerHTML =
        '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<line x1="18" y1="6" x2="6" y2="18"></line>' +
        '<line x1="6" y1="6" x2="18" y2="18"></line>' +
        '</svg>';

      removeBtn.addEventListener('click', function () {
        removeFileByKey(item.key);
      });

      rightDiv.appendChild(extSpan);
      rightDiv.appendChild(sizeSpan);
      rightDiv.appendChild(removeBtn);

      li.appendChild(mainDiv);
      li.appendChild(rightDiv);
      fragment.appendChild(li);
    });

    listEl.innerHTML = '';
    listEl.appendChild(fragment);
  }

  /**
   * Recursively read a dropped FileSystemEntry (file or directory).
   */
  function readEntryRecursive(entry) {
    return new Promise(function (resolve) {
      if (entry.isFile) {
        entry.file(
          function (file) {
            const relPath = entry.fullPath ? entry.fullPath.replace(/^\//, '') : file.name;
            resolve([{ file: file, relativePath: relPath }]);
          },
          function () {
            resolve([]);
          }
        );
      } else if (entry.isDirectory) {
        const reader = entry.createReader();
        const allEntries = [];

        function readBatch() {
          reader.readEntries(
            function (batch) {
              if (!batch.length) {
                Promise.all(allEntries.map(readEntryRecursive)).then(function (nested) {
                  resolve(nested.flat());
                });
              } else {
                allEntries.push.apply(allEntries, batch);
                readBatch();
              }
            },
            function () {
              resolve([]);
            }
          );
        }

        readBatch();
      } else {
        resolve([]);
      }
    });
  }

  /**
   * Handle dropped items from DataTransfer.
   */
  function handleDrop(event) {
    event.preventDefault();
    event.stopPropagation();
    dragCounter = 0;
    dropzone.classList.remove('is-dragging');

    const dt = event.dataTransfer;
    if (!dt) return;

    if (dt.items && dt.items.length > 0 && typeof dt.items[0].webkitGetAsEntry === 'function') {
      const entryPromises = [];
      for (let i = 0; i < dt.items.length; i++) {
        const entry = dt.items[i].webkitGetAsEntry();
        if (entry) {
          entryPromises.push(readEntryRecursive(entry));
        }
      }

      Promise.all(entryPromises).then(function (results) {
        addFileEntries(results.flat());
      });
      return;
    }

    if (dt.files && dt.files.length > 0) {
      const entries = Array.from(dt.files).map(function (file) {
        return { file: file, relativePath: file.webkitRelativePath || '' };
      });
      addFileEntries(entries);
    } else {
      showFeedback('No valid files were dropped.', 'error');
    }
  }

  function initUpload() {
    dropzone = document.getElementById('upload-dropzone');
    fileInput = document.getElementById('file-input');
    folderInput = document.getElementById('folder-input');
    browseFilesBtn = document.getElementById('browse-files-btn');
    browseFolderBtn = document.getElementById('browse-folder-btn');
    feedbackEl = document.getElementById('upload-feedback');
    panelEl = document.getElementById('selected-files-panel');
    listEl = document.getElementById('selected-files-list');
    summaryCountEl = document.getElementById('summary-count');
    summarySizeEl = document.getElementById('summary-size');
    clearBtn = document.getElementById('clear-files-btn');
    organizeBtn = document.getElementById('organize-files-btn');

    if (!dropzone || !fileInput) return;

    // Browse Files
    if (browseFilesBtn) {
      browseFilesBtn.addEventListener('click', function () {
        fileInput.click();
      });
    }

    fileInput.addEventListener('change', function () {
      if (fileInput.files && fileInput.files.length > 0) {
        const entries = Array.from(fileInput.files).map(function (file) {
          return { file: file, relativePath: '' };
        });
        addFileEntries(entries);
      }
      fileInput.value = '';
    });

    // Browse Folders
    if (browseFolderBtn && folderInput) {
      browseFolderBtn.addEventListener('click', function () {
        folderInput.click();
      });

      folderInput.addEventListener('change', function () {
        if (folderInput.files && folderInput.files.length > 0) {
          const entries = Array.from(folderInput.files).map(function (file) {
            return { file: file, relativePath: file.webkitRelativePath || file.name };
          });
          addFileEntries(entries);
        }
        folderInput.value = '';
      });
    }

    // Drag and Drop
    dropzone.addEventListener('dragenter', function (event) {
      event.preventDefault();
      event.stopPropagation();
      dragCounter++;
      dropzone.classList.add('is-dragging');
    });

    dropzone.addEventListener('dragover', function (event) {
      event.preventDefault();
      event.stopPropagation();
    });

    dropzone.addEventListener('dragleave', function (event) {
      event.preventDefault();
      event.stopPropagation();
      dragCounter = Math.max(0, dragCounter - 1);
      if (dragCounter === 0) {
        dropzone.classList.remove('is-dragging');
      }
    });

    dropzone.addEventListener('drop', handleDrop);

    // Clear All
    if (clearBtn) {
      clearBtn.addEventListener('click', clearFiles);
    }
  }

  window.UNTITLED_UPLOAD = {
    init: initUpload,
    getFiles: function () {
      return selectedFiles.slice();
    },
    clearFiles: clearFiles
  };
})();
