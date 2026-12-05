// @ts-nocheck
const { Disposable, CompositeDisposable } = require('atomium');
const DeprecationCopView = require('./deprecation-cop-view');
const DeprecationCopStatusBarView = require('./deprecation-cop-status-bar-view');
const ViewURI = 'atomium://deprecation-cop';

class DeprecationCopPackage {
  activate() {
    this.disposables = new CompositeDisposable();
    this.disposables.add(
      atomium.workspace.addOpener(uri => {
        if (uri === ViewURI) {
          return this.deserializeDeprecationCopView({ uri });
        }
      })
    );
    this.disposables.add(
      atomium.commands.add('atomium-workspace', 'deprecation-cop:view', () => {
        atomium.workspace.open(ViewURI);
      })
    );
  }

  deactivate() {
    this.disposables.dispose();
    const pane = atomium.workspace.paneForURI(ViewURI);
    if (pane) {
      pane.destroyItem(pane.itemForURI(ViewURI));
    }
  }

  deserializeDeprecationCopView(state) {
    return new DeprecationCopView(state);
  }

  consumeStatusBar(statusBar) {
    const statusBarView = new DeprecationCopStatusBarView();
    const statusBarTile = statusBar.addRightTile({
      item: statusBarView,
      priority: 150
    });
    this.disposables.add(
      new Disposable(() => {
        statusBarView.destroy();
      })
    );
    this.disposables.add(
      new Disposable(() => {
        statusBarTile.destroy();
      })
    );
  }
}

module.exports = new DeprecationCopPackage();
