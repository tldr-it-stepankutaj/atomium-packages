// @ts-nocheck
describe('Dev Live Reload', () => {
  describe('package activation', () => {
    let [pack, mainModule] = [];

    beforeEach(() => {
      pack = atomium.packages.loadPackage('atomium-dev-live-reload');
      pack.requireMainModule();
      mainModule = pack.mainModule;
      spyOn(mainModule, 'startWatching');
    });

    describe('when the window is not in dev mode', () => {
      beforeEach(() => spyOn(atomium, 'inDevMode').andReturn(false));

      it('does not watch files', async () => {
        spyOn(atomium.packages, 'hasActivatedInitialPackages').andReturn(true);

        await atomium.packages.activatePackage('atomium-dev-live-reload');
        expect(mainModule.startWatching).not.toHaveBeenCalled();
      });
    });

    describe('when the window is in spec mode', () => {
      beforeEach(() => spyOn(atomium, 'inSpecMode').andReturn(true));

      it('does not watch files', async () => {
        spyOn(atomium.packages, 'hasActivatedInitialPackages').andReturn(true);

        await atomium.packages.activatePackage('atomium-dev-live-reload');
        expect(mainModule.startWatching).not.toHaveBeenCalled();
      });
    });

    describe('when the window is in dev mode', () => {
      beforeEach(() => {
        spyOn(atomium, 'inDevMode').andReturn(true);
        spyOn(atomium, 'inSpecMode').andReturn(false);
      });

      it('watches files', async () => {
        spyOn(atomium.packages, 'hasActivatedInitialPackages').andReturn(true);

        await atomium.packages.activatePackage('atomium-dev-live-reload');
        expect(mainModule.startWatching).toHaveBeenCalled();
      });
    });

    describe('when the window is in both dev mode and spec mode', () => {
      beforeEach(() => {
        spyOn(atomium, 'inDevMode').andReturn(true);
        spyOn(atomium, 'inSpecMode').andReturn(true);
      });

      it('does not watch files', async () => {
        spyOn(atomium.packages, 'hasActivatedInitialPackages').andReturn(true);

        await atomium.packages.activatePackage('atomium-dev-live-reload');
        expect(mainModule.startWatching).not.toHaveBeenCalled();
      });
    });

    describe('when the package is activated before initial packages have been activated', () => {
      beforeEach(() => {
        spyOn(atomium, 'inDevMode').andReturn(true);
        spyOn(atomium, 'inSpecMode').andReturn(false);
      });

      it('waits until all initial packages have been activated before watching files', async () => {
        await atomium.packages.activatePackage('atomium-dev-live-reload');
        expect(mainModule.startWatching).not.toHaveBeenCalled();

        atomium.packages.emitter.emit('did-activate-initial-packages');
        expect(mainModule.startWatching).toHaveBeenCalled();
      });
    });
  });

  describe('package deactivation', () => {
    beforeEach(() => {
      spyOn(atomium, 'inDevMode').andReturn(true);
      spyOn(atomium, 'inSpecMode').andReturn(false);
    });

    it('stops watching all files', async () => {
      spyOn(atomium.packages, 'hasActivatedInitialPackages').andReturn(true);
      const { mainModule } = await atomium.packages.activatePackage(
        'atomium-dev-live-reload'
      );
      expect(mainModule.uiWatcher).not.toBeNull();

      spyOn(mainModule.uiWatcher, 'destroy');

      await atomium.packages.deactivatePackage('atomium-dev-live-reload');
      expect(mainModule.uiWatcher.destroy).toHaveBeenCalled();
    });

    it('unsubscribes from the onDidActivateInitialPackages subscription if it is disabled before all initial packages are activated', async () => {
      const { mainModule } = await atomium.packages.activatePackage(
        'atomium-dev-live-reload'
      );
      expect(mainModule.activatedDisposable.disposed).toBe(false);

      await atomium.packages.deactivatePackage('atomium-dev-live-reload');
      expect(mainModule.activatedDisposable.disposed).toBe(true);

      spyOn(mainModule, 'startWatching');
      atomium.packages.emitter.emit('did-activate-initial-packages');
      expect(mainModule.startWatching).not.toHaveBeenCalled();
    });

    it('removes its commands', async () => {
      spyOn(atomium.packages, 'hasActivatedInitialPackages').andReturn(true);
      await atomium.packages.activatePackage('atomium-dev-live-reload');
      expect(
        atomium.commands
          .findCommands({ target: atomium.views.getView(atomium.workspace) })
          .filter(command => command.name.startsWith('dev-live-reload')).length
      ).toBeGreaterThan(0);

      await atomium.packages.deactivatePackage('atomium-dev-live-reload');
      expect(
        atomium.commands
          .findCommands({ target: atomium.views.getView(atomium.workspace) })
          .filter(command => command.name.startsWith('dev-live-reload')).length
      ).toBe(0);
    });
  });
});
