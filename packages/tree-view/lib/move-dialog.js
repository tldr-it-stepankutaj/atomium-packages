let MoveDialog;
const path = require("path");
const fs = require("fs-plus");
const Dialog = require("./dialog");
const { repoForPath } = require("./helpers");
module.exports = MoveDialog = class MoveDialog2 extends Dialog {
  constructor(initialPath, { willMove, onMove, onMoveFailed }) {
    let prompt;
    if (fs.isDirectorySync(initialPath)) {
      prompt = "Enter the new path for the directory.";
    } else {
      prompt = "Enter the new path for the file.";
    }
    super({
      prompt,
      initialPath: atomium.project.relativize(initialPath),
      select: true,
      iconClass: "icon-arrow-right"
    });
    this.initialPath = initialPath;
    this.willMove = willMove;
    this.onMove = onMove;
    this.onMoveFailed = onMoveFailed;
  }
  onConfirm(newPath) {
    newPath = newPath.replace(/\s+$/, "");
    if (!path.isAbsolute(newPath)) {
      const [rootPath] = Array.from(atomium.project.relativizePath(this.initialPath));
      newPath = path.join(rootPath, newPath);
      if (!newPath) {
        return;
      }
    }
    if (this.initialPath === newPath) {
      this.close();
      return;
    }
    if (!this.isNewPathValid(newPath)) {
      this.showError(`'${newPath}' already exists.`);
      return;
    }
    const directoryPath = path.dirname(newPath);
    try {
      let repo;
      if (typeof this.willMove === "function") {
        this.willMove({ initialPath: this.initialPath, newPath });
      }
      if (!fs.existsSync(directoryPath)) {
        fs.makeTreeSync(directoryPath);
      }
      fs.moveSync(this.initialPath, newPath);
      if (typeof this.onMove === "function") {
        this.onMove({ initialPath: this.initialPath, newPath });
      }
      if (repo = repoForPath(newPath)) {
        repo.getPathStatus(this.initialPath);
        repo.getPathStatus(newPath);
      }
      return this.close();
    } catch (error) {
      this.showError(`${error.message}.`);
      return typeof this.onMoveFailed === "function" ? this.onMoveFailed({ initialPath: this.initialPath, newPath }) : void 0;
    }
  }
  isNewPathValid(newPath) {
    try {
      const oldStat = fs.statSync(this.initialPath);
      const newStat = fs.statSync(newPath);
      return this.initialPath.toLowerCase() === newPath.toLowerCase() && oldStat.dev === newStat.dev && oldStat.ino === newStat.ino;
    } catch (error) {
      return true;
    }
  }
};
//# sourceMappingURL=move-dialog.js.map
