// @ts-nocheck
/*
 * decaffeinate suggestions:
 * DS102: Remove unnecessary code created because of implicit returns
 * Full docs: https://github.com/decaffeinate/decaffeinate/blob/main/docs/suggestions.md
 */
const fs = require("fs");
const path = require("path");

module.exports = {
  repoForPath(goalPath) {
    const iterable = atomium.project.getPaths();
    for (let i = 0; i < iterable.length; i++) {
      var projectPath = iterable[i];
      if ((goalPath === projectPath) || (goalPath.indexOf(projectPath + path.sep) === 0)) {
        return atomium.project.getRepositories()[i];
      }
    }
    return null;
  },

  getStyleObject(el) {
    const styleProperties = window.getComputedStyle(el);
    const styleObject = {};
    for (var property in styleProperties) {
      var value = styleProperties.getPropertyValue(property);
      var camelizedAttr = property.replace(/\-([a-z])/g, (a, b) => b.toUpperCase());
      styleObject[camelizedAttr] = value;
    }
    return styleObject;
  },

  // Like fs.lstatSync / fs.statSync, but returns `false` instead of throwing
  // (replaces the fs-plus *SyncNoException helpers).
  lstatSyncNoException(filePath) {
    try { return fs.lstatSync(filePath); } catch (error) { return false; }
  },

  statSyncNoException(filePath) {
    try { return fs.statSync(filePath); } catch (error) { return false; }
  },

  getFullExtension(filePath) {
    const basename = path.basename(filePath);
    const position = basename.indexOf('.');
    if (position > 0) { return basename.slice(position); } else { return ''; }
  }
};
