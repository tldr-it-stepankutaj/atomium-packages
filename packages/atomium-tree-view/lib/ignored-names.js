let IgnoredNames;
let Minimatch = null;
module.exports = IgnoredNames = class IgnoredNames2 {
  constructor() {
    let left;
    this.ignoredPatterns = [];
    if (Minimatch == null) {
      ({
        Minimatch
      } = require("minimatch"));
    }
    let ignoredNames = (left = atomium.config.get("core.ignoredNames")) != null ? left : [];
    if (typeof ignoredNames === "string") {
      ignoredNames = [ignoredNames];
    }
    for (var ignoredName of Array.from(ignoredNames)) {
      if (ignoredName) {
        try {
          this.ignoredPatterns.push(new Minimatch(ignoredName, { matchBase: true, dot: true }));
        } catch (error) {
          atomium.notifications.addWarning(`Error parsing ignore pattern (${ignoredName})`, { detail: error.message });
        }
      }
    }
  }
  matches(filePath) {
    for (var ignoredPattern of Array.from(this.ignoredPatterns)) {
      if (ignoredPattern.match(filePath)) {
        return true;
      }
    }
    return false;
  }
};
//# sourceMappingURL=ignored-names.js.map
