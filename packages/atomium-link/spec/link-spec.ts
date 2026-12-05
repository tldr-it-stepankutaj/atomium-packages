// @ts-nocheck
const { shell } = require('electron');

describe('link package', () => {
  beforeEach(async () => {
    await atomium.packages.activatePackage('atomium-language-gfm');
    await atomium.packages.activatePackage('atomium-language-hyperlink');

    const activationPromise = atomium.packages.activatePackage('atomium-link');
    atomium.commands.dispatch(atomium.views.getView(atomium.workspace), 'link:open');
    await activationPromise;
  });

  describe('when the cursor is on a link', () => {
    it("opens the link using the 'open' command", async () => {
      await atomium.workspace.open('sample.md');

      const editor = atomium.workspace.getActiveTextEditor();
      editor.setText('// "http://github.com"');

      spyOn(shell, 'openExternal');
      atomium.commands.dispatch(atomium.views.getView(editor), 'link:open');
      expect(shell.openExternal).not.toHaveBeenCalled();

      editor.setCursorBufferPosition([0, 4]);
      atomium.commands.dispatch(atomium.views.getView(editor), 'link:open');

      expect(shell.openExternal).toHaveBeenCalled();
      expect(shell.openExternal.argsForCall[0][0]).toBe('http://github.com');

      shell.openExternal.reset();
      editor.setCursorBufferPosition([0, 8]);
      atomium.commands.dispatch(atomium.views.getView(editor), 'link:open');

      expect(shell.openExternal).toHaveBeenCalled();
      expect(shell.openExternal.argsForCall[0][0]).toBe('http://github.com');

      shell.openExternal.reset();
      editor.setCursorBufferPosition([0, 21]);
      atomium.commands.dispatch(atomium.views.getView(editor), 'link:open');

      expect(shell.openExternal).toHaveBeenCalled();
      expect(shell.openExternal.argsForCall[0][0]).toBe('http://github.com');
    });

    // only works in Atomium >= 1.33.0
    // https://github.com/atom/link/pull/33#issuecomment-419643655
    const atomiumVersion = atomium.getVersion().split('.');
    console.error('atomiumVersion', atomiumVersion);
    if (+atomiumVersion[0] > 1 || +atomiumVersion[1] >= 33) {
      it("opens an 'atomium:' link", async () => {
        await atomium.workspace.open('sample.md');

        const editor = atomium.workspace.getActiveTextEditor();
        editor.setText(
          '// "atomium://core/open/file?filename=sample.js&line=1&column=2"'
        );

        spyOn(shell, 'openExternal');
        atomium.commands.dispatch(atomium.views.getView(editor), 'link:open');
        expect(shell.openExternal).not.toHaveBeenCalled();

        editor.setCursorBufferPosition([0, 4]);
        atomium.commands.dispatch(atomium.views.getView(editor), 'link:open');

        expect(shell.openExternal).toHaveBeenCalled();
        expect(shell.openExternal.argsForCall[0][0]).toBe(
          'atomium://core/open/file?filename=sample.js&line=1&column=2'
        );

        shell.openExternal.reset();
        editor.setCursorBufferPosition([0, 8]);
        atomium.commands.dispatch(atomium.views.getView(editor), 'link:open');

        expect(shell.openExternal).toHaveBeenCalled();
        expect(shell.openExternal.argsForCall[0][0]).toBe(
          'atomium://core/open/file?filename=sample.js&line=1&column=2'
        );

        shell.openExternal.reset();
        editor.setCursorBufferPosition([0, 60]);
        atomium.commands.dispatch(atomium.views.getView(editor), 'link:open');

        expect(shell.openExternal).toHaveBeenCalled();
        expect(shell.openExternal.argsForCall[0][0]).toBe(
          'atomium://core/open/file?filename=sample.js&line=1&column=2'
        );
      });
    }

    describe('when the cursor is on a [name][url-name] style markdown link', () =>
      it('opens the named url', async () => {
        await atomium.workspace.open('README.md');

        const editor = atomium.workspace.getActiveTextEditor();
        editor.setText(`\
you should [click][here]
you should not [click][her]

[here]: http://github.com\
`);

        spyOn(shell, 'openExternal');
        editor.setCursorBufferPosition([0, 0]);
        atomium.commands.dispatch(atomium.views.getView(editor), 'link:open');
        expect(shell.openExternal).not.toHaveBeenCalled();

        editor.setCursorBufferPosition([0, 20]);
        atomium.commands.dispatch(atomium.views.getView(editor), 'link:open');

        expect(shell.openExternal).toHaveBeenCalled();
        expect(shell.openExternal.argsForCall[0][0]).toBe('http://github.com');

        shell.openExternal.reset();
        editor.setCursorBufferPosition([1, 24]);
        atomium.commands.dispatch(atomium.views.getView(editor), 'link:open');

        expect(shell.openExternal).not.toHaveBeenCalled();
      }));

    it('does not open non http/https/atomium links', async () => {
      await atomium.workspace.open('sample.md');

      const editor = atomium.workspace.getActiveTextEditor();
      editor.setText('// ftp://github.com\n');

      spyOn(shell, 'openExternal');
      atomium.commands.dispatch(atomium.views.getView(editor), 'link:open');
      expect(shell.openExternal).not.toHaveBeenCalled();

      editor.setCursorBufferPosition([0, 5]);
      atomium.commands.dispatch(atomium.views.getView(editor), 'link:open');

      expect(shell.openExternal).not.toHaveBeenCalled();
    });
  });
});
