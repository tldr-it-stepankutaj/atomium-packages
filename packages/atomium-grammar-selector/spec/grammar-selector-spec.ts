// @ts-nocheck
const path = require('path');
const SelectListView = require('atom-select-list');

describe('GrammarSelector', () => {
  let [editor, textGrammar, jsGrammar] = [];

  beforeEach(async () => {
    jasmine.attachToDOM(atomium.views.getView(atomium.workspace));
    atomium.config.set('atomium-grammar-selector.showOnRightSideOfStatusBar', false);
    atomium.config.set('atomium-grammar-selector.hideDuplicateTextMateGrammars', false);

    await atomium.packages.activatePackage('atomium-status-bar');
    await atomium.packages.activatePackage('atomium-grammar-selector');
    await atomium.packages.activatePackage('atomium-language-text');
    await atomium.packages.activatePackage('atomium-language-javascript');
    await atomium.packages.activatePackage(
      path.join(__dirname, 'fixtures', 'language-with-no-name')
    );

    editor = await atomium.workspace.open('sample.js');

    textGrammar = atomium.grammars.grammarForScopeName('text.plain');
    expect(textGrammar).toBeTruthy();
    jsGrammar = atomium.grammars.grammarForScopeName('source.js');
    expect(jsGrammar).toBeTruthy();
    expect(editor.getGrammar()).toBe(jsGrammar);
  });

  describe('when grammar-selector:show is triggered', () =>
    it('displays a list of all the available grammars', async () => {
      const grammarView = (await getGrammarView(editor)).element;

      // -1 for removing nullGrammar, +1 for adding "Auto Detect"
      // Tree-sitter names the regex and JSDoc grammars
      expect(grammarView.querySelectorAll('li').length).toBe(
        atomium.grammars
          .getGrammars({ includeTreeSitter: true })
          .filter(g => g.name).length
      );
      expect(grammarView.querySelectorAll('li')[0].textContent).toBe(
        'Auto Detect'
      );
      expect(grammarView.textContent.includes('source.a')).toBe(false);
      grammarView
        .querySelectorAll('li')
        .forEach(li =>
          expect(li.textContent).not.toBe(atomium.grammars.nullGrammar.name)
        );
      expect(grammarView.textContent.includes('Tree-sitter')).toBe(true); // check we are showing and labelling Tree-sitter grammars
    }));

  describe('when a grammar is selected', () =>
    it('sets the new grammar on the editor', async () => {
      const grammarView = await getGrammarView(editor);
      grammarView.props.didConfirmSelection(textGrammar);
      expect(editor.getGrammar()).toBe(textGrammar);
    }));

  describe('when auto-detect is selected', () =>
    it('restores the auto-detected grammar on the editor', async () => {
      let grammarView = await getGrammarView(editor);
      grammarView.props.didConfirmSelection(textGrammar);
      expect(editor.getGrammar()).toBe(textGrammar);

      grammarView = await getGrammarView(editor);
      grammarView.props.didConfirmSelection(grammarView.items[0]);
      expect(editor.getGrammar()).toBe(jsGrammar);
    }));

  describe("when the editor's current grammar is the null grammar", () =>
    it('displays Auto Detect as the selected grammar', async () => {
      editor.setGrammar(atomium.grammars.nullGrammar);
      const grammarView = (await getGrammarView(editor)).element;
      expect(grammarView.querySelector('li.active').textContent).toBe(
        'Auto Detect'
      );
    }));

  describe('when editor is untitled', () =>
    it('sets the new grammar on the editor', async () => {
      editor = await atomium.workspace.open();
      expect(editor.getGrammar()).not.toBe(jsGrammar);

      const grammarView = await getGrammarView(editor);
      grammarView.props.didConfirmSelection(jsGrammar);
      expect(editor.getGrammar()).toBe(jsGrammar);
    }));

  describe('Status bar grammar label', () => {
    let [grammarStatus, grammarTile, statusBar] = [];

    beforeEach(async () => {
      statusBar = document.querySelector('status-bar');
      [grammarTile] = statusBar.getLeftTiles().slice(-1);
      grammarStatus = grammarTile.getItem();

      // Wait for status bar service hook to fire
      while (!grammarStatus || !grammarStatus.textContent) {
        await atomium.views.getNextUpdatePromise();
        grammarStatus = document.querySelector('.grammar-status');
      }
    });

    it('displays the name of the current grammar', () => {
      expect(grammarStatus.querySelector('a').textContent).toBe('JavaScript');
      expect(getTooltipText(grammarStatus)).toBe(
        'File uses the JavaScript grammar'
      );
    });

    it('displays Plain Text when the current grammar is the null grammar', async () => {
      editor.setGrammar(atomium.grammars.nullGrammar);
      await atomium.views.getNextUpdatePromise();

      expect(grammarStatus.querySelector('a').textContent).toBe('Plain Text');
      expect(grammarStatus).toBeVisible();
      expect(getTooltipText(grammarStatus)).toBe(
        'File uses the Plain Text grammar'
      );

      editor.setGrammar(atomium.grammars.grammarForScopeName('source.js'));
      await atomium.views.getNextUpdatePromise();

      expect(grammarStatus.querySelector('a').textContent).toBe('JavaScript');
      expect(grammarStatus).toBeVisible();
    });

    it('hides the label when the current grammar is null', async () => {
      jasmine.attachToDOM(editor.getElement());
      spyOn(editor, 'getGrammar').andReturn(null);
      editor.setGrammar(atomium.grammars.nullGrammar);
      await atomium.views.getNextUpdatePromise();
      expect(grammarStatus.offsetHeight).toBe(0);
    });

    describe('when the grammar-selector.showOnRightSideOfStatusBar setting changes', () =>
      it('moves the item to the preferred side of the status bar', () => {
        expect(statusBar.getLeftTiles().map(tile => tile.getItem())).toContain(
          grammarStatus
        );
        expect(
          statusBar.getRightTiles().map(tile => tile.getItem())
        ).not.toContain(grammarStatus);

        atomium.config.set('atomium-grammar-selector.showOnRightSideOfStatusBar', true);

        expect(
          statusBar.getLeftTiles().map(tile => tile.getItem())
        ).not.toContain(grammarStatus);
        expect(statusBar.getRightTiles().map(tile => tile.getItem())).toContain(
          grammarStatus
        );

        atomium.config.set('atomium-grammar-selector.showOnRightSideOfStatusBar', false);

        expect(statusBar.getLeftTiles().map(tile => tile.getItem())).toContain(
          grammarStatus
        );
        expect(
          statusBar.getRightTiles().map(tile => tile.getItem())
        ).not.toContain(grammarStatus);
      }));

    describe("when the editor's grammar changes", () =>
      it('displays the new grammar of the editor', async () => {
        editor.setGrammar(atomium.grammars.grammarForScopeName('text.plain'));
        await atomium.views.getNextUpdatePromise();

        expect(grammarStatus.querySelector('a').textContent).toBe('Plain Text');
        expect(getTooltipText(grammarStatus)).toBe(
          'File uses the Plain Text grammar'
        );

        editor.setGrammar(atomium.grammars.grammarForScopeName('source.a'));
        await atomium.views.getNextUpdatePromise();

        expect(grammarStatus.querySelector('a').textContent).toBe('source.a');
        expect(getTooltipText(grammarStatus)).toBe(
          'File uses the source.a grammar'
        );
      }));

    describe('when toggling hideDuplicateTextMateGrammars', () => {
      it('shows only the Tree-sitter if true and both exist', async () => {
        // the main JS grammar has both a TextMate and Tree-sitter implementation
        atomium.config.set('atomium-grammar-selector.hideDuplicateTextMateGrammars', true);
        const grammarView = await getGrammarView(editor);
        const observedNames = new Set();
        grammarView.element.querySelectorAll('li').forEach(li => {
          const name = li.getAttribute('data-grammar');
          expect(observedNames.has(name)).toBe(false);
          observedNames.add(name);
        });

        // check the seen JS is actually the Tree-sitter one
        const list = atomium.workspace.getModalPanels()[0].item;
        for (const item of list.items) {
          if (item.name === 'JavaScript') {
            expect(item.constructor.name === 'TreeSitterGrammar');
          }
        }
      });

      it('shows both if false', async () => {
        await atomium.packages.activatePackage('atomium-language-c'); // punctuation making it sort wrong
        atomium.config.set(
          'atomium-grammar-selector.hideDuplicateTextMateGrammars',
          false
        );
        await getGrammarView(editor);
        let cppCount = 0;

        const listItems = atomium.workspace.getModalPanels()[0].item.items;
        for (let i = 0; i < listItems.length; i++) {
          const grammar = listItems[i];
          const name = grammar.name;
          if (cppCount === 0 && name === 'C++') {
            expect(grammar.constructor.name).toBe('TreeSitterGrammar'); // first C++ entry should be Tree-sitter
            cppCount++;
          } else if (cppCount === 1) {
            expect(name).toBe('C++');
            expect(grammar.constructor.name).toBe('Grammar'); // immediate next grammar should be the TextMate version
            cppCount++;
          } else {
            expect(name).not.toBe('C++'); // there should not be any other C++ grammars
          }
        }

        expect(cppCount).toBe(2); // ensure we actually saw both grammars
      });
    });

    describe('for every Tree-sitter grammar', () => {
      it('adds a label to identify it as Tree-sitter', async () => {
        const grammarView = await getGrammarView(editor);
        const elements = grammarView.element.querySelectorAll('li');
        const listItems = atomium.workspace.getModalPanels()[0].item.items;
        for (let i = 0; i < listItems.length; i++) {
          if (listItems[i].constructor.name === 'TreeSitterGrammar') {
            expect(
              elements[i].childNodes[1].childNodes[0].className.startsWith(
                'grammar-selector-parser'
              )
            ).toBe(true);
          }
        }
      });
    });

    describe('when clicked', () =>
      it('shows the grammar selector modal', () => {
        const eventHandler = jasmine.createSpy('eventHandler');
        atomium.commands.add(
          editor.getElement(),
          'grammar-selector:show',
          eventHandler
        );
        grammarStatus.click();
        expect(eventHandler).toHaveBeenCalled();
      }));

    describe('when the package is deactivated', () =>
      it('removes the view', () => {
        spyOn(grammarTile, 'destroy');
        atomium.packages.deactivatePackage('atomium-grammar-selector');
        expect(grammarTile.destroy).toHaveBeenCalled();
      }));
  });
});

function getTooltipText(element) {
  const [tooltip] = atomium.tooltips.findTooltips(element);
  return tooltip.getTitle();
}

async function getGrammarView(editor) {
  atomium.commands.dispatch(editor.getElement(), 'grammar-selector:show');
  await SelectListView.getScheduler().getNextUpdatePromise();
  return atomium.workspace.getModalPanels()[0].getItem();
}
