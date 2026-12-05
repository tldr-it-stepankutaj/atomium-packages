import * as fs from 'fs';
import { CompositeDisposable } from 'atomium';
import { interpret, resolve, transformText, type Settings } from './editorconfig';

let subscriptions: CompositeDisposable | null = null;
const editorSubscriptions = new WeakMap<object, CompositeDisposable>();

function readFile(filePath: string): string | null {
  try {
    return fs.readFileSync(filePath, 'utf8');
  } catch {
    return null;
  }
}

function settingsFor(filePath: string | undefined): Settings {
  if (!filePath) return {};
  try {
    return interpret(resolve(filePath, readFile));
  } catch (error) {
    console.warn('atomium-editorconfig: could not read .editorconfig', error);
    return {};
  }
}

function apply(editor: any): void {
  if (!atomium.config.get('atomium-editorconfig.enabled')) {
    editor.editorconfig = undefined;
    return;
  }
  const settings = settingsFor(editor.getPath());
  // Read by atomium-whitespace so its save-time trimming follows the project's rules.
  editor.editorconfig = settings;
  if (settings.softTabs !== undefined) editor.setSoftTabs(settings.softTabs);
  if (settings.tabLength !== undefined) editor.setTabLength(settings.tabLength);
  if (settings.lineEnding !== undefined) editor.getBuffer().setPreferredLineEnding(settings.lineEnding);
}

function watch(editor: any): void {
  if (editorSubscriptions.has(editor)) return;
  const buffer = editor.getBuffer();
  const disposables = new CompositeDisposable();

  disposables.add(
    buffer.onWillSave(() => {
      const settings: Settings | undefined = editor.editorconfig;
      if (!settings) return;
      const text = buffer.getText();
      const next = transformText(text, settings);
      if (next !== text) buffer.transact(() => buffer.setTextViaDiff(next));
    }),
    // Saving a .editorconfig re-applies the rules to every open editor.
    buffer.onDidSave(() => {
      const file = buffer.getPath() as string | undefined;
      if (file && file.endsWith('.editorconfig')) atomium.workspace.getTextEditors().forEach(apply);
    }),
    editor.onDidChangePath(() => apply(editor)),
    // Changing the grammar makes the text editor registry re-read the scoped editor.* settings (after the packages are
    // activated), which would undo the indentation rules, so apply them again once it is done.
    editor.onDidChangeGrammar(() => {
      apply(editor);
      atomium.packages.getActivatePromise().then(() => apply(editor));
    }),
    // With editor.tabType = auto the registry re-detects soft tabs from the content after every tokenization.
    editor.onDidTokenize(() => {
      const softTabs = (editor.editorconfig as Settings | undefined)?.softTabs;
      if (softTabs !== undefined && editor.getSoftTabs() !== softTabs) editor.setSoftTabs(softTabs);
    }),
    editor.onDidDestroy(() => {
      disposables.dispose();
      editorSubscriptions.delete(editor);
    }),
  );

  editorSubscriptions.set(editor, disposables);
  apply(editor);
  // The text editor registry applies the scoped editor.* settings to a new editor after the packages are activated.
  atomium.packages.getActivatePromise().then(() => {
    if (editorSubscriptions.has(editor)) apply(editor);
  });
}

export function activate(): void {
  subscriptions = new CompositeDisposable();
  subscriptions.add(
    atomium.workspace.observeTextEditors(watch),
    atomium.commands.add('atomium-workspace', 'editorconfig:reload', () => {
      atomium.workspace.getTextEditors().forEach(apply);
    }),
    atomium.config.onDidChange('atomium-editorconfig.enabled', () => {
      atomium.workspace.getTextEditors().forEach(apply);
    }),
  );
}

export function deactivate(): void {
  subscriptions?.dispose();
  subscriptions = null;
  atomium.workspace.getTextEditors().forEach((editor: any) => {
    editor.editorconfig = undefined;
  });
}
