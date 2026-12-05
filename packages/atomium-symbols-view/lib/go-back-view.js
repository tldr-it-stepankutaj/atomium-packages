/** @babel */

import SymbolsView from './symbols-view';

export default class GoBackView extends SymbolsView {
  toggle() {
    const previousTag = this.stack.pop();
    if (!previousTag) {
      return;
    }

    const restorePosition = () => {
      if (previousTag.position) {
        this.moveToPosition(previousTag.position, false);
      }
    };

    const previousEditor = atomium.workspace.getTextEditors().find(e => e.id === previousTag.editorId);

    if (previousEditor) {
      const pane = atomium.workspace.paneForItem(previousEditor);
      pane.setActiveItem(previousEditor);
      restorePosition();
    } else if (previousTag.file) {
      atomium.workspace.open(previousTag.file).then(restorePosition);
    }
  }
}
