// @ts-nocheck
module.exports = {
  activate(state) {
    if (!atomium.inDevMode() || atomium.inSpecMode()) return;

    if (atomium.packages.hasActivatedInitialPackages()) {
      this.startWatching();
    } else {
      this.activatedDisposable = atomium.packages.onDidActivateInitialPackages(
        () => this.startWatching()
      );
    }
  },

  deactivate() {
    if (this.activatedDisposable) this.activatedDisposable.dispose();
    if (this.commandDisposable) this.commandDisposable.dispose();
    if (this.uiWatcher) this.uiWatcher.destroy();
  },

  startWatching() {
    const UIWatcher = require('./ui-watcher');
    this.uiWatcher = new UIWatcher({ themeManager: atomium.themes });
    this.commandDisposable = atomium.commands.add(
      'atomium-workspace',
      'dev-live-reload:reload-all',
      () => this.uiWatcher.reloadAll()
    );
    if (this.activatedDisposable) this.activatedDisposable.dispose();
  }
};
