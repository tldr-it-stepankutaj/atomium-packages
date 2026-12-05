// @ts-nocheck
const path = require('path');
const fs = require('fs-plus');
const temp = require('temp').track();

const commands = [
  'git-diff:toggle-diff-list',
  'git-diff:move-to-next-diff',
  'git-diff:move-to-previous-diff'
];

describe('git-diff', () => {
  let editor, element;

  beforeEach(() => {
    const projectPath = temp.mkdirSync('git-diff-spec-');
    fs.copySync(path.join(__dirname, 'fixtures', 'working-dir'), projectPath);
    fs.moveSync(
      path.join(projectPath, 'git.git'),
      path.join(projectPath, '.git')
    );
    atomium.project.setPaths([projectPath]);

    jasmine.attachToDOM(atomium.workspace.getElement());

    waitsForPromise(() => atomium.workspace.open('sample.js'));

    runs(() => {
      editor = atomium.workspace.getActiveTextEditor();
      element = atomium.views.getView(editor);
    });
  });

  describe('When the module is deactivated', () => {
    it('removes all registered command hooks after deactivation.', () => {
      waitsForPromise(() => atomium.packages.activatePackage('atomium-git-diff'));
      waitsForPromise(() => atomium.packages.deactivatePackage('atomium-git-diff'));
      runs(() => {
        // NOTE: don't use enable and disable from the Public API.
        expect(atomium.packages.isPackageActive('atomium-git-diff')).toBe(false);

        atomium.commands
          .findCommands({ target: element })
          .filter(({ name }) => commands.includes(name))
          .forEach(command => expect(commands).not.toContain(command.name));
      });
    });
  });
});
