const fs = require("fs-plus");
const { CompositeDisposable, Emitter } = require("atomium");
const { repoForPath } = require("./helpers");
const getSystemGitStatus = require("./system-git-status");
module.exports = class File {
  constructor({ name, fullPath, symlink, ignoredNames, useSyncFS, stats }) {
    this.name = name;
    this.symlink = symlink;
    this.ignoredNames = ignoredNames;
    this.stats = stats;
    this.destroyed = false;
    this.emitter = new Emitter();
    this.subscriptions = new CompositeDisposable();
    this.path = fullPath;
    this.realPath = this.path;
    this.subscribeToRepo();
    this.updateStatus();
    if (useSyncFS) {
      this.realPath = fs.realpathSync(this.path);
    } else {
      fs.realpath(this.path, (error, realPath) => {
        if (error || this.destroyed) return;
        if (realPath && realPath !== this.path) {
          this.realPath = realPath;
          this.updateStatus();
        }
      });
    }
  }
  destroy() {
    this.destroyed = true;
    this.subscriptions.dispose();
    this.emitter.emit("did-destroy");
  }
  onDidDestroy(callback) {
    return this.emitter.on("did-destroy", callback);
  }
  onDidStatusChange(callback) {
    return this.emitter.on("did-status-change", callback);
  }
  // Subscribe to the project's repo for changes to the Git status of this file.
  subscribeToRepo() {
    const systemGitStatus = getSystemGitStatus();
    this.subscriptions.add(systemGitStatus.onDidChange(() => this.updateStatus()));
    const repo = repoForPath(this.path);
    if (repo == null) return;
    this.subscriptions.add(repo.onDidChangeStatus((event) => {
      if (this.isPathEqual(event.path)) {
        this.updateStatus(repo);
      }
    }));
    this.subscriptions.add(repo.onDidChangeStatuses(() => {
      this.updateStatus(repo);
    }));
  }
  // Update the status property of this directory using the repo.
  updateStatus() {
    const repo = repoForPath(this.path);
    const systemStatus = getSystemGitStatus().statusForPath(this.path);
    if (systemStatus !== void 0) {
      let status = systemStatus;
      if (repo && repo.isPathIgnored(this.path)) status = "ignored";
      else if (this.ignoredNames.matches(this.path)) status = "ignored-name";
      this.setStatus(status);
      return;
    }
    if (repo == null) return;
    let newStatus = null;
    if (repo.isPathIgnored(this.path)) {
      newStatus = "ignored";
    } else if (this.ignoredNames.matches(this.path)) {
      newStatus = "ignored-name";
    } else {
      const status = repo.getCachedPathStatus(this.path);
      if (repo.isStatusModified(status)) {
        newStatus = "modified";
      } else if (repo.isStatusNew(status)) {
        newStatus = "added";
      }
    }
    this.setStatus(newStatus);
  }
  setStatus(newStatus) {
    if (newStatus !== this.status) {
      this.status = newStatus;
      this.emitter.emit("did-status-change", newStatus);
    }
  }
  isPathEqual(pathToCompare) {
    return this.path === pathToCompare || this.realPath === pathToCompare;
  }
};
//# sourceMappingURL=file.js.map
