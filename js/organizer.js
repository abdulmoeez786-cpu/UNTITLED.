/**
 * organizer.js
 *
 * Core file-scanning, categorization, duplicate-filename resolution,
 * and virtual folder organization engine for UNTITLED.
 */

(function () {
  'use strict';

  const CATEGORIES = ['Documents', 'Images', 'Videos', 'Audio', 'Archives', 'Others'];

  const CATEGORY_EXTENSIONS = {
    Documents: new Set([
      'pdf', 'doc', 'docx', 'txt', 'rtf', 'odt',
      'xls', 'xlsx', 'csv', 'ppt', 'pptx', 'odp', 'md', 'epub'
    ]),
    Images: new Set([
      'jpg', 'jpeg', 'png', 'gif', 'webp', 'svg',
      'bmp', 'tiff', 'tif', 'ico', 'heic', 'heif', 'avif'
    ]),
    Videos: new Set([
      'mp4', 'mov', 'avi', 'mkv', 'webm', 'wmv',
      'flv', 'm4v', 'mpg', 'mpeg', '3gp'
    ]),
    Audio: new Set([
      'mp3', 'wav', 'aac', 'flac', 'ogg', 'm4a',
      'wma', 'opus', 'aiff'
    ]),
    Archives: new Set([
      'zip', 'rar', '7z', 'tar', 'gz', 'bz2', 'xz', 'iso'
    ])
  };

  let lastResult = null;

  /**
   * Determine category from extension first, then MIME type fallback.
   */
  function detectCategory(extension, mimeType) {
    const ext = (extension || '').toLowerCase();
    if (ext) {
      for (let i = 0; i < CATEGORIES.length - 1; i++) {
        const cat = CATEGORIES[i];
        if (CATEGORY_EXTENSIONS[cat].has(ext)) {
          return cat;
        }
      }
    }

    const mime = (mimeType || '').toLowerCase();
    if (mime.startsWith('image/')) return 'Images';
    if (mime.startsWith('video/')) return 'Videos';
    if (mime.startsWith('audio/')) return 'Audio';
    if (mime === 'application/pdf' || mime.startsWith('text/')) return 'Documents';
    if (
      mime === 'application/zip' ||
      mime === 'application/x-rar-compressed' ||
      mime === 'application/x-7z-compressed' ||
      mime === 'application/x-tar' ||
      mime === 'application/gzip'
    ) {
      return 'Archives';
    }

    return 'Others';
  }

  /**
   * Generate a unique filename within a destination folder.
   * Example: report.pdf -> report (1).pdf -> report (2).pdf
   */
  function resolveUniqueName(originalName, usedNamesSet) {
    if (!usedNamesSet.has(originalName)) {
      usedNamesSet.add(originalName);
      return originalName;
    }

    const lastDot = originalName.lastIndexOf('.');
    const hasExt = lastDot > 0 && lastDot < originalName.length - 1;
    const base = hasExt ? originalName.slice(0, lastDot) : originalName;
    const ext = hasExt ? originalName.slice(lastDot) : '';

    let counter = 1;
    let candidate = base + ' (' + counter + ')' + ext;
    while (usedNamesSet.has(candidate)) {
      counter++;
      candidate = base + ' (' + counter + ')' + ext;
    }

    usedNamesSet.add(candidate);
    return candidate;
  }

  /**
   * Organize an array of uploaded file metadata objects into a virtual folder structure.
   * Processes in chunks to avoid blocking the UI on large collections.
   *
   * @param {Array} uploadedFiles - Array from UNTITLED_UPLOAD.getFiles()
   * @param {Function} [onProgress] - Optional callback receiving progress state
   * @returns {Promise<Object>} Organized result data model
   */
  function organizeFiles(uploadedFiles, onProgress) {
    return new Promise(function (resolve) {
      const files = Array.isArray(uploadedFiles) ? uploadedFiles : [];
      const totalFiles = files.length;

      const folders = {};
      const usedNamesByCategory = {};
      const categoryCounts = {};

      CATEGORIES.forEach(function (cat) {
        folders[cat] = [];
        usedNamesByCategory[cat] = new Set();
        categoryCounts[cat] = 0;
      });

      const organizedFiles = [];
      let totalSize = 0;
      let unsupportedOrUnknownCount = 0;

      if (totalFiles === 0) {
        const emptyResult = {
          rootName: 'UNTITLED_ORGANIZED',
          folders: folders,
          summary: {
            totalFiles: 0,
            totalSize: 0,
            categoryCounts: categoryCounts,
            organizedFiles: [],
            unsupportedOrUnknownCount: 0
          }
        };
        lastResult = emptyResult;
        resolve(emptyResult);
        return;
      }

      const CHUNK_SIZE = 50;
      let index = 0;

      function processChunk() {
        const end = Math.min(index + CHUNK_SIZE, totalFiles);

        for (; index < end; index++) {
          const item = files[index];
          if (!item || !item.file) continue;

          const originalName = item.name || item.file.name || 'untitled';
          const extension = (item.extension || '').toLowerCase();
          const mimeType = item.type || item.file.type || 'application/octet-stream';
          const size = typeof item.size === 'number' ? item.size : item.file.size || 0;
          const originalPath = item.relativePath || '';

          const category = detectCategory(extension, mimeType);
          if (category === 'Others') {
            unsupportedOrUnknownCount++;
          }

          const destinationName = resolveUniqueName(originalName, usedNamesByCategory[category]);
          const destinationPath = 'UNTITLED_ORGANIZED/' + category + '/' + destinationName;

          const organizedEntry = {
            id: item.key || index + '-' + originalName,
            originalName: originalName,
            originalPath: originalPath,
            extension: extension,
            mimeType: mimeType,
            size: size,
            category: category,
            destinationPath: destinationPath,
            destinationName: destinationName,
            originalFile: item.file
          };

          organizedFiles.push(organizedEntry);
          folders[category].push(organizedEntry);
          categoryCounts[category]++;
          totalSize += size;

          if (typeof onProgress === 'function') {
            onProgress({
              totalFiles: totalFiles,
              processedFiles: index + 1,
              currentFileName: originalName,
              currentCategory: category,
              percentage: Math.round(((index + 1) / totalFiles) * 100)
            });
          }
        }

        if (index < totalFiles) {
          setTimeout(processChunk, 0);
        } else {
          const result = {
            rootName: 'UNTITLED_ORGANIZED',
            folders: folders,
            summary: {
              totalFiles: organizedFiles.length,
              totalSize: totalSize,
              categoryCounts: categoryCounts,
              organizedFiles: organizedFiles,
              unsupportedOrUnknownCount: unsupportedOrUnknownCount
            }
          };
          lastResult = result;
          resolve(result);
        }
      }

      processChunk();
    });
  }

  window.UNTITLED_ORGANIZER = {
    CATEGORIES: CATEGORIES.slice(),
    organizeFiles: organizeFiles,
    getLastResult: function () {
      return lastResult;
    }
  };
})();
