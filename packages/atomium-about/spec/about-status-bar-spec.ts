// @ts-nocheck
const { conditionPromise } = require('./helpers/async-spec-helpers');
const MockUpdater = require('./mocks/updater');

describe('the status bar', () => {
  let atomiumVersion;
  let workspaceElement;

  beforeEach(async () => {
    let storage = {};

    spyOn(window.localStorage, 'setItem').andCallFake((key, value) => {
      storage[key] = value;
    });
    spyOn(window.localStorage, 'getItem').andCallFake(key => {
      return storage[key];
    });
    spyOn(atomium, 'getVersion').andCallFake(() => {
      return atomiumVersion;
    });

    workspaceElement = atomium.views.getView(atomium.workspace);

    await atomium.packages.activatePackage('atomium-status-bar');
    await atomium.workspace.open('sample.js');
    jasmine.attachToDOM(workspaceElement);
  });

  afterEach(async () => {
    await atomium.packages.deactivatePackage('atomium-about');
    await atomium.packages.deactivatePackage('atomium-status-bar');
  });

  describe('on a stable version', function() {
    beforeEach(async () => {
      atomiumVersion = '1.2.3';

      await atomium.packages.activatePackage('atomium-about');
    });

    describe('with no update', () => {
      it('does not show the view', () => {
        expect(workspaceElement).not.toContain('.about-release-notes');
      });
    });

    describe('with an update', () => {
      it('shows the view when the update finishes downloading', () => {
        MockUpdater.finishDownloadingUpdate('42.0.0');
        expect(workspaceElement).toContain('.about-release-notes');
      });

      describe('clicking on the status', () => {
        it('opens the about page', async () => {
          MockUpdater.finishDownloadingUpdate('42.0.0');
          workspaceElement.querySelector('.about-release-notes').click();
          await conditionPromise(() =>
            workspaceElement.querySelector('.about')
          );
          expect(workspaceElement.querySelector('.about')).toExist();
        });
      });

      it('continues to show the squirrel until Atomium is updated to the new version', async () => {
        MockUpdater.finishDownloadingUpdate('42.0.0');
        expect(workspaceElement).toContain('.about-release-notes');

        await atomium.packages.deactivatePackage('atomium-about');
        expect(workspaceElement).not.toContain('.about-release-notes');

        await atomium.packages.activatePackage('atomium-about');
        await Promise.resolve(); // Service consumption hooks are deferred until the next tick
        expect(workspaceElement).toContain('.about-release-notes');

        await atomium.packages.deactivatePackage('atomium-about');
        expect(workspaceElement).not.toContain('.about-release-notes');

        atomiumVersion = '42.0.0';
        await atomium.packages.activatePackage('atomium-about');

        await Promise.resolve(); // Service consumption hooks are deferred until the next tick
        expect(workspaceElement).not.toContain('.about-release-notes');
      });

      it('does not show the view if Atomium is updated to a newer version than notified', async () => {
        MockUpdater.finishDownloadingUpdate('42.0.0');

        await atomium.packages.deactivatePackage('atomium-about');

        atomiumVersion = '43.0.0';
        await atomium.packages.activatePackage('atomium-about');

        await Promise.resolve(); // Service consumption hooks are deferred until the next tick
        expect(workspaceElement).not.toContain('.about-release-notes');
      });
    });
  });

  describe('on a beta version', function() {
    beforeEach(async () => {
      atomiumVersion = '1.2.3-beta4';

      await atomium.packages.activatePackage('atomium-about');
    });

    describe('with no update', () => {
      it('does not show the view', () => {
        expect(workspaceElement).not.toContain('.about-release-notes');
      });
    });

    describe('with an update', () => {
      it('shows the view when the update finishes downloading', () => {
        MockUpdater.finishDownloadingUpdate('42.0.0');
        expect(workspaceElement).toContain('.about-release-notes');
      });

      describe('clicking on the status', () => {
        it('opens the about page', async () => {
          MockUpdater.finishDownloadingUpdate('42.0.0');
          workspaceElement.querySelector('.about-release-notes').click();
          await conditionPromise(() =>
            workspaceElement.querySelector('.about')
          );
          expect(workspaceElement.querySelector('.about')).toExist();
        });
      });

      it('continues to show the squirrel until Atomium is updated to the new version', async () => {
        MockUpdater.finishDownloadingUpdate('42.0.0');
        expect(workspaceElement).toContain('.about-release-notes');

        await atomium.packages.deactivatePackage('atomium-about');
        expect(workspaceElement).not.toContain('.about-release-notes');

        await atomium.packages.activatePackage('atomium-about');
        await Promise.resolve(); // Service consumption hooks are deferred until the next tick
        expect(workspaceElement).toContain('.about-release-notes');

        await atomium.packages.deactivatePackage('atomium-about');
        expect(workspaceElement).not.toContain('.about-release-notes');

        atomiumVersion = '42.0.0';
        await atomium.packages.activatePackage('atomium-about');

        await Promise.resolve(); // Service consumption hooks are deferred until the next tick
        expect(workspaceElement).not.toContain('.about-release-notes');
      });

      it('does not show the view if Atomium is updated to a newer version than notified', async () => {
        MockUpdater.finishDownloadingUpdate('42.0.0');

        await atomium.packages.deactivatePackage('atomium-about');

        atomiumVersion = '43.0.0';
        await atomium.packages.activatePackage('atomium-about');

        await Promise.resolve(); // Service consumption hooks are deferred until the next tick
        expect(workspaceElement).not.toContain('.about-release-notes');
      });
    });
  });

  describe('on a development version', function() {
    beforeEach(async () => {
      atomiumVersion = '1.2.3-dev-0123abcd';

      await atomium.packages.activatePackage('atomium-about');
    });

    describe('with no update', () => {
      it('does not show the view', () => {
        expect(workspaceElement).not.toContain('.about-release-notes');
      });
    });

    describe('with a previously downloaded update', () => {
      it('does not show the view', () => {
        window.localStorage.setItem('about:version-available', '42.0.0');

        expect(workspaceElement).not.toContain('.about-release-notes');
      });
    });
  });
});
