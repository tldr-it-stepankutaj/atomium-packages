let CopyDialog;
const path = require("path");
const fs = require("fs-plus");
const Dialog = require("./dialog");
const { repoForPath } = require("./helpers");
module.exports = CopyDialog = class CopyDialog2 extends Dialog {
  constructor(initialPath, { onCopy }) {
    super({
      prompt: "Enter the new path for the duplicate.",
      initialPath: atomium.project.relativize(initialPath),
      select: true,
      iconClass: "icon-arrow-right"
    });
    this.initialPath = initialPath;
    this.onCopy = onCopy;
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
    if (fs.existsSync(newPath)) {
      this.showError(`'${newPath}' already exists.`);
      return;
    }
    let activeEditor = atomium.workspace.getActiveTextEditor();
    if ((activeEditor != null ? activeEditor.getPath() : void 0) !== this.initialPath) {
      activeEditor = null;
    }
    try {
      let repo;
      if (fs.isDirectorySync(this.initialPath)) {
        fs.copySync(this.initialPath, newPath);
        if (typeof this.onCopy === "function") {
          this.onCopy({ initialPath: this.initialPath, newPath });
        }
      } else {
        fs.copy(this.initialPath, newPath, () => {
          if (typeof this.onCopy === "function") {
            this.onCopy({ initialPath: this.initialPath, newPath });
          }
          return atomium.workspace.open(
            newPath,
            {
              activatePane: true,
              initialLine: activeEditor != null ? activeEditor.getLastCursor().getBufferRow() : void 0,
              initialColumn: activeEditor != null ? activeEditor.getLastCursor().getBufferColumn() : void 0
            }
          );
        });
      }
      if (repo = repoForPath(newPath)) {
        repo.getPathStatus(this.initialPath);
        repo.getPathStatus(newPath);
      }
      return this.close();
    } catch (error) {
      return this.showError(`${error.message}.`);
    }
  }
};
//# sourceMappingURL=copy-dialog.js.map
