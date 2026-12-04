// @ts-nocheck
import { Point, TextEditor } from 'atomium';

class GoToLineView {
  miniEditor: TextEditor;
  message: HTMLDivElement;
  element: HTMLDivElement;
  panel: ReturnType<typeof atomium.workspace.addModalPanel>;
  previouslyFocusedElement: Element | null = null;

  constructor() {
    this.miniEditor = new TextEditor({ mini: true });
    this.miniEditor.element.addEventListener('blur', this.close.bind(this));

    this.message = document.createElement('div');
    this.message.classList.add('message');

    this.element = document.createElement('div');
    this.element.classList.add('go-to-line');
    this.element.appendChild(this.miniEditor.element);
    this.element.appendChild(this.message);

    this.panel = atomium.workspace.addModalPanel({
      item: this,
      visible: false,
    });
    atomium.commands.add('atomium-text-editor', 'go-to-line:toggle', () => {
      this.toggle();
      return false;
    });
    atomium.commands.add(this.miniEditor.element, 'core:confirm', () => {
      this.navigate();
    });
    atomium.commands.add(this.miniEditor.element, 'core:cancel', () => {
      this.close();
    });
    this.miniEditor.onWillInsertText((arg) => {
      if (arg.text.match(/[^0-9:]/)) {
        arg.cancel();
      }
    });
    this.miniEditor.onDidChange(() => {
      this.navigate({ keepOpen: true });
    });
  }

  toggle() {
    if (this.panel.isVisible()) this.close();
    else this.open();
  }

  close() {
    if (!this.panel.isVisible()) return;
    this.miniEditor.setText('');
    this.panel.hide();
    if (this.miniEditor.element.hasFocus()) {
      this.restoreFocus();
    }
  }

  navigate(options: { keepOpen?: boolean } = {}) {
    const lineNumber = this.miniEditor.getText();
    const editor = atomium.workspace.getActiveTextEditor();
    if (!options.keepOpen) {
      this.close();
    }
    if (!editor || !lineNumber.length) return;

    const currentRow = editor.getCursorBufferPosition().row;
    const rowLineNumber = lineNumber.split(/:+/)[0] || '';
    const row = rowLineNumber.length > 0 ? parseInt(rowLineNumber) - 1 : currentRow;
    const columnLineNumber = lineNumber.split(/:+/)[1] || '';
    const column = columnLineNumber.length > 0 ? parseInt(columnLineNumber) - 1 : -1;

    const position = new Point(row, column);
    editor.setCursorBufferPosition(position);
    editor.unfoldBufferRow(row);
    if (column < 0) {
      editor.moveToFirstCharacterOfLine();
    }
    editor.scrollToBufferPosition(position, {
      center: true,
    });
  }

  storeFocusedElement() {
    this.previouslyFocusedElement = document.activeElement;
    return this.previouslyFocusedElement;
  }

  restoreFocus() {
    if (this.previouslyFocusedElement && this.previouslyFocusedElement.parentElement) {
      return (this.previouslyFocusedElement as HTMLElement).focus();
    }
    atomium.views.getView(atomium.workspace).focus();
  }

  open() {
    if (this.panel.isVisible() || !atomium.workspace.getActiveTextEditor()) return;
    this.storeFocusedElement();
    this.panel.show();
    this.message.textContent =
      'Enter a <row> or <row>:<column> to go there. Examples: "3" for row 3 or "2:7" for row 2 and column 7';
    this.miniEditor.element.focus();
  }
}

export default {
  activate() {
    return new GoToLineView();
  },
};
