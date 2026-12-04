// Minimal ambient typings for the `atomium` module and global, shared by all packages.
// Grow this as packages are typed; anything not declared yet is `any`.
declare module 'atomium' {
  export class Point {
    constructor(row: number, column: number);
    row: number;
    column: number;
  }
  export class Disposable {
    constructor(callback?: () => void);
    dispose(): void;
  }
  export class CompositeDisposable {
    constructor(...disposables: Array<{ dispose(): void }>);
    add(...disposables: Array<{ dispose(): void }>): void;
    dispose(): void;
  }
  export interface AtomiumTextEditorElement extends HTMLElement {
    hasFocus(): boolean;
  }
  export class TextEditor {
    constructor(options?: { mini?: boolean; [key: string]: unknown });
    element: AtomiumTextEditorElement;
    getText(): string;
    setText(text: string): void;
    onDidChange(callback: () => void): Disposable;
    onWillInsertText(callback: (arg: { text: string; cancel(): void }) => void): Disposable;
    getCursorBufferPosition(): Point;
    setCursorBufferPosition(position: Point, options?: object): void;
    unfoldBufferRow(row: number): void;
    moveToFirstCharacterOfLine(): void;
    scrollToBufferPosition(position: Point, options?: { center?: boolean }): void;
    [key: string]: any;
  }
}

interface AtomiumPanel {
  isVisible(): boolean;
  show(): void;
  hide(): void;
  destroy(): void;
}

declare const atomium: {
  workspace: {
    addModalPanel(options: { item: unknown; visible?: boolean }): AtomiumPanel;
    getActiveTextEditor(): import('atomium').TextEditor | undefined;
    [key: string]: any;
  };
  commands: {
    add(target: string | Element, name: string, listener: (event: Event) => unknown): import('atomium').Disposable;
    add(target: string | Element, commands: Record<string, (event: any) => unknown>): import('atomium').Disposable;
    [key: string]: any;
  };
  views: { getView(model: unknown): HTMLElement; [key: string]: any };
  [key: string]: any;
};
