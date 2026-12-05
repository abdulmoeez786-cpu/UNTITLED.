/**
 * zip-export.js
 *
 * Handles packaging the organized folder structure into UNTITLED_ORGANIZED.zip
 * using JSZip, as well as optional direct folder export via the File System Access API.
 */

(function () {
  'use strict';

  const ZIP_FILENAME = 'UNTITLED_ORGANIZED.zip';

  function isFolderExportSupported() {
    return typeof window.showDirectoryPicker === 'function';
  }

  /**
   * Trigger a browser download for a generated Blob.
   */
  function triggerBlobDownload(blob, filename) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 1000);
  }

  /**
   * Export organized files as UNTITLED_ORGANIZED.zip.
   *
   * @param {Object} organizedResult - Result object from UNTITLED_ORGANIZER
   * @param {Function} [onProgress] - Callback receiving { percentage, statusText }
   * @returns {Promise<void>}
   */
  function exportAsZip(organizedResult, onProgress) {
    return new Promise(function (resolve, reject) {
      if (typeof window.JSZip !== 'function') {
        reject(new Error('ZIP library (JSZip) failed to load. Please check your connection and retry.'));
        return;
      }

      if (!organizedResult || !organizedResult.summary || !Array.isArray(organizedResult.summary.organizedFiles)) {
        reject(new Error('No organized files available to export.'));
        return;
      }

      const files = organizedResult.summary.organizedFiles;
      if (files.length === 0) {
        reject(new Error('No organized files available to export.'));
        return;
      }

      try {
        const zip = new window.JSZip();
        let addedCount = 0;

        files.forEach(function (entry) {
          if (!entry || !entry.originalFile || !entry.destinationPath) return;
          zip.file(entry.destinationPath, entry.originalFile);
          addedCount++;
        });

        if (addedCount === 0) {
          reject(new Error('No valid file objects found to package.'));
          return;
        }

        if (typeof onProgress === 'function') {
          onProgress({
            percentage: 0,
            statusText: 'Preparing ' + addedCount + ' file(s) for compression...'
          });
        }

        zip
          .generateAsync(
            {
              type: 'blob',
              streamFiles: true
            },
            function (metadata) {
              if (typeof onProgress === 'function') {
                const pct = Math.round(metadata.percent || 0);
                onProgress({
                  percentage: pct,
                  statusText: 'Generating ' + ZIP_FILENAME + ' (' + addedCount + ' files)...'
                });
              }
            }
          )
          .then(function (blob) {
            triggerBlobDownload(blob, ZIP_FILENAME);
            resolve({ count: addedCount, filename: ZIP_FILENAME });
          })
          .catch(function (err) {
            reject(new Error(err && err.message ? err.message : 'Failed to generate ZIP archive.'));
          });
      } catch (err) {
        reject(new Error(err && err.message ? err.message : 'Unexpected error while preparing ZIP.'));
      }
    });
  }

  /**
   * Optional: Save organized folder structure directly to a user-selected directory
   * using the File System Access API.
   */
  async function exportToFolder(organizedResult, onProgress) {
    if (!isFolderExportSupported()) {
      throw new Error('Direct folder export is not supported in this browser.');
    }

    const files = organizedResult && organizedResult.summary && organizedResult.summary.organizedFiles;
    if (!files || files.length === 0) {
      throw new Error('No organized files available to export.');
    }

    const rootParentHandle = await window.showDirectoryPicker({ mode: 'readwrite' });
    const rootFolderHandle = await rootParentHandle.getDirectoryHandle(
      organizedResult.rootName || 'UNTITLED_ORGANIZED',
      { create: true }
    );

    const categoryHandles = {};
    const total = files.length;

    for (let i = 0; i < total; i++) {
      const entry = files[i];
      if (!entry || !entry.originalFile) continue;

      if (!categoryHandles[entry.category]) {
        categoryHandles[entry.category] = await rootFolderHandle.getDirectoryHandle(entry.category, { create: true });
      }

      const fileHandle = await categoryHandles[entry.category].getFileHandle(entry.destinationName, { create: true });
      const writable = await fileHandle.createWritable();
      await writable.write(entry.originalFile);
      await writable.close();

      if (typeof onProgress === 'function') {
        onProgress({
          percentage: Math.round(((i + 1) / total) * 100),
          statusText: 'Saving ' + (i + 1) + ' / ' + total + ' files to folder...'
        });
      }
    }

    return { count: total };
  }

  window.UNTITLED_EXPORT = {
    exportAsZip: exportAsZip,
    exportToFolder: exportToFolder,
    isFolderExportSupported: isFolderExportSupported
  };
})();
