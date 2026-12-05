path = require 'path'
main = require '../lib/main'
PackageManager = require '../lib/package-manager'
SettingsView = require '../lib/settings-view'
SnippetsProvider =
  getSnippets: -> {}

describe "SettingsView", ->
  settingsView = null
  packageManager = new PackageManager()

  beforeEach ->
    settingsView = main.createSettingsView({packageManager: packageManager, snippetsProvider: SnippetsProvider})
    spyOn(settingsView, "initializePanels").andCallThrough()
    window.advanceClock(10000)
    waitsFor ->
      settingsView.initializePanels.callCount > 0

  describe "serialization", ->
    it "remembers which panel was visible", ->
      settingsView.showPanel('Themes')
      newSettingsView = main.createSettingsView(settingsView.serialize())
      settingsView.destroy()
      jasmine.attachToDOM(newSettingsView.element)
      newSettingsView.initializePanels()
      expect(newSettingsView.activePanel).toEqual {name: 'Themes', options: {}}

    it "shows the previously active panel if it is added after deserialization", ->
      settingsView.addCorePanel('Panel 1', 'panel-1', ->
        div = document.createElement('div')
        div.id = 'panel-1'
        {
          element: div,
          show: -> div.style.display = '',
          focus: -> div.focus(),
          destroy: -> div.remove()
        }
      )
      settingsView.showPanel('Panel 1')
      newSettingsView = main.createSettingsView(settingsView.serialize())
      newSettingsView.addPanel('Panel 1', ->
        div = document.createElement('div')
        div.id = 'panel-1'
        {
          element: div,
          show: -> div.style.display = '',
          focus: -> div.focus(),
          destroy: -> div.remove()
        }
      )
      newSettingsView.initializePanels()
      jasmine.attachToDOM(newSettingsView.element)
      expect(newSettingsView.activePanel).toEqual {name: 'Panel 1', options: {}}

    it "shows the Settings panel if the last saved active panel name no longer exists", ->
      settingsView.addCorePanel('Panel 1', 'panel1', ->
        div = document.createElement('div')
        div.id = 'panel-1'
        {
          element: div,
          show: -> div.style.display = '',
          focus: -> div.focus(),
          destroy: -> div.remove()
        }
      )
      settingsView.showPanel('Panel 1')
      newSettingsView = main.createSettingsView(settingsView.serialize())
      settingsView.destroy()
      jasmine.attachToDOM(newSettingsView.element)
      newSettingsView.initializePanels()
      expect(newSettingsView.activePanel).toEqual {name: 'Core', options: {}}

    it "serializes the active panel name even when the panels were never initialized", ->
      settingsView.showPanel('Themes')
      settingsView2 = main.createSettingsView(settingsView.serialize())
      settingsView3 = main.createSettingsView(settingsView2.serialize())
      jasmine.attachToDOM(settingsView3.element)
      settingsView3.initializePanels()
      expect(settingsView3.activePanel).toEqual {name: 'Themes', options: {}}

  describe ".addCorePanel(name, iconName, view)", ->
    it "adds a menu entry to the left and a panel that can be activated by clicking it", ->
      settingsView.addCorePanel('Panel 1', 'panel1', ->
        div = document.createElement('div')
        div.id = 'panel-1'
        {
          element: div,
          show: -> div.style.display = '',
          focus: -> div.focus(),
          destroy: -> div.remove()
        }
      )
      settingsView.addCorePanel('Panel 2', 'panel2', ->
        div = document.createElement('div')
        div.id = 'panel-2'
        {
          element: div,
          show: -> div.style.display = '',
          focus: -> div.focus(),
          destroy: -> div.remove()
        }
      )

      expect(settingsView.refs.panelMenu.querySelector('li[name="Panel 1"]')).toExist()
      expect(settingsView.refs.panelMenu.querySelector('li[name="Panel 2"]')).toExist()
      expect(settingsView.refs.panelMenu.children[0]).toHaveClass 'active'

      jasmine.attachToDOM(settingsView.element)
      settingsView.refs.panelMenu.querySelector('li[name="Panel 1"] a').click()
      expect(settingsView.refs.panelMenu.querySelectorAll('.active').length).toBe 1
      expect(settingsView.refs.panelMenu.querySelector('li[name="Panel 1"]')).toHaveClass('active')
      expect(settingsView.refs.panels.querySelector('#panel-1')).toBeVisible()
      expect(settingsView.refs.panels.querySelector('#panel-2')).not.toExist()
      settingsView.refs.panelMenu.querySelector('li[name="Panel 2"] a').click()
      expect(settingsView.refs.panelMenu.querySelectorAll('.active').length).toBe 1
      expect(settingsView.refs.panelMenu.querySelector('li[name="Panel 2"]')).toHaveClass('active')
      expect(settingsView.refs.panels.querySelector('#panel-1')).toBeHidden()
      expect(settingsView.refs.panels.querySelector('#panel-2')).toBeVisible()

  describe "when the package is activated", ->
    openWithCommand = (command) ->
      waitsFor (done) ->
        openSubscription = atomium.workspace.onDidOpen ->
          openSubscription.dispose()
          done()
        atomium.commands.dispatch(atomium.views.getView(atomium.workspace), command)

    beforeEach ->
      jasmine.attachToDOM(atomium.views.getView(atomium.workspace))
      waitsForPromise ->
        atomium.packages.activatePackage('atomium-settings-view')

    describe "when the settings view is opened with a settings-view:* command", ->
      beforeEach ->
        settingsView = null

      describe "settings-view:open", ->
        it "opens the settings view", ->
          openWithCommand('settings-view:open')
          runs ->
            expect(atomium.workspace.getActivePaneItem().activePanel)
              .toEqual name: 'Core', options: {}

        it "always open existing item in workspace", ->
          center = atomium.workspace.getCenter()
          [pane1, pane2] = []

          waitsForPromise -> atomium.workspace.open(null, split: 'right')
          runs ->
            expect(center.getPanes()).toHaveLength(2)
            [pane1, pane2] = center.getPanes()
            expect(atomium.workspace.getActivePane()).toBe(pane2)

          openWithCommand('settings-view:open')

          runs ->
            expect(atomium.workspace.getActivePaneItem().activePanel).toEqual name: 'Core', options: {}
            expect(atomium.workspace.getActivePane()).toBe(pane2)

          runs ->
            pane1.activate()

          openWithCommand('settings-view:open')

          runs ->
            expect(atomium.workspace.getActivePaneItem().activePanel).toEqual name: 'Core', options: {}
            expect(atomium.workspace.getActivePane()).toBe(pane2)

      describe "settings-view:core", ->
        it "opens the core settings view", ->
          openWithCommand('settings-view:editor')
          runs ->
            openWithCommand('settings-view:core')
          runs ->
            expect(atomium.workspace.getActivePaneItem().activePanel)
              .toEqual name: 'Core', options: uri: 'atomium://config/core'

      describe "settings-view:editor", ->
        it "opens the editor settings view", ->
          openWithCommand('settings-view:editor')
          runs ->
            expect(atomium.workspace.getActivePaneItem().activePanel)
              .toEqual name: 'Editor', options: uri: 'atomium://config/editor'

      describe "settings-view:show-keybindings", ->
        it "opens the settings view to the keybindings page", ->
          openWithCommand('settings-view:show-keybindings')
          runs ->
            expect(atomium.workspace.getActivePaneItem().activePanel)
              .toEqual name: 'Keybindings', options: uri: 'atomium://config/keybindings'

      describe "settings-view:change-themes", ->
        it "opens the settings view to the themes page", ->
          openWithCommand('settings-view:change-themes')
          runs ->
            expect(atomium.workspace.getActivePaneItem().activePanel)
              .toEqual name: 'Themes', options: uri: 'atomium://config/themes'

      describe "settings-view:uninstall-themes", ->
        it "opens the settings view to the themes page", ->
          openWithCommand('settings-view:uninstall-themes')
          runs ->
            expect(atomium.workspace.getActivePaneItem().activePanel)
              .toEqual name: 'Themes', options: uri: 'atomium://config/themes'

      describe "settings-view:uninstall-packages", ->
        it "opens the settings view to the install page", ->
          openWithCommand('settings-view:uninstall-packages')
          runs ->
            expect(atomium.workspace.getActivePaneItem().activePanel)
              .toEqual name: 'Packages', options: uri: 'atomium://config/packages'

      describe "settings-view:install-packages-and-themes", ->
        it "opens the settings view to the install page", ->
          openWithCommand('settings-view:install-packages-and-themes')
          runs ->
            expect(atomium.workspace.getActivePaneItem().activePanel)
              .toEqual name: 'Install', options: uri: 'atomium://config/install'

      describe "settings-view:check-for-package-updates", ->
        it "opens the settings view to the install page", ->
          openWithCommand('settings-view:check-for-package-updates')
          runs ->
            expect(atomium.workspace.getActivePaneItem().activePanel)
              .toEqual name: 'Updates', options: uri: 'atomium://config/updates'

    describe "when atomium.workspace.open() is used with a config URI", ->
      focusIsWithinActivePanel = ->
        activePanel = settingsView.panelsByName[settingsView.activePanel.name]
        activePanel.element is document.activeElement or activePanel.element.contains(document.activeElement)

      expectActivePanelToBeKeyboardScrollable = ->
        activePanel = settingsView.panelsByName[settingsView.activePanel.name]
        spyOn(activePanel, 'pageDown')
        atomium.commands.dispatch(activePanel.element, 'core:page-down')
        expect(activePanel.pageDown).toHaveBeenCalled()
        spyOn(activePanel, 'pageUp')
        atomium.commands.dispatch(activePanel.element, 'core:page-up')
        expect(activePanel.pageUp).toHaveBeenCalled()

      beforeEach ->
        settingsView = null

      it "opens the settings to the correct panel with atomium://config/<panel-name> and that panel is keyboard-scrollable", ->
        waitsForPromise ->
          atomium.workspace.open('atomium://config').then (s) -> settingsView = s

        waitsFor (done) -> process.nextTick(done)
        runs ->
          expect(settingsView.activePanel)
            .toEqual name: 'Core', options: {}
          expect(focusIsWithinActivePanel()).toBe true
          expectActivePanelToBeKeyboardScrollable()

        waitsForPromise ->
          atomium.workspace.open('atomium://config/editor').then (s) -> settingsView = s

        waits 1
        runs ->
          expect(settingsView.activePanel)
            .toEqual name: 'Editor', options: uri: 'atomium://config/editor'
          expect(focusIsWithinActivePanel()).toBe true
          expectActivePanelToBeKeyboardScrollable()

        waitsForPromise ->
          atomium.workspace.open('atomium://config/keybindings').then (s) -> settingsView = s

        waits 1
        runs ->
          expect(settingsView.activePanel)
            .toEqual name: 'Keybindings', options: uri: 'atomium://config/keybindings'
          expect(focusIsWithinActivePanel()).toBe true
          expectActivePanelToBeKeyboardScrollable()

        waitsForPromise ->
          atomium.workspace.open('atomium://config/packages').then (s) -> settingsView = s

        waits 1
        runs ->
          expect(settingsView.activePanel)
            .toEqual name: 'Packages', options: uri: 'atomium://config/packages'
          expect(focusIsWithinActivePanel()).toBe true
          expectActivePanelToBeKeyboardScrollable()

        waitsForPromise ->
          atomium.workspace.open('atomium://config/themes').then (s) -> settingsView = s

        waits 1
        runs ->
          expect(settingsView.activePanel)
            .toEqual name: 'Themes', options: uri: 'atomium://config/themes'
          expect(focusIsWithinActivePanel()).toBe true
          expectActivePanelToBeKeyboardScrollable()

        waitsForPromise ->
          atomium.workspace.open('atomium://config/updates').then (s) -> settingsView = s

        waits 1
        runs ->
          expect(settingsView.activePanel)
            .toEqual name: 'Updates', options: uri: 'atomium://config/updates'
          expect(focusIsWithinActivePanel()).toBe true
          expectActivePanelToBeKeyboardScrollable()

        waitsForPromise ->
          atomium.workspace.open('atomium://config/install').then (s) -> settingsView = s

        hasSystemPanel = false
        waits 1
        runs ->
          expect(settingsView.activePanel)
            .toEqual name: 'Install', options: uri: 'atomium://config/install'
          expect(focusIsWithinActivePanel()).toBe true
          expectActivePanelToBeKeyboardScrollable()
          hasSystemPanel = settingsView.panelsByName['System']?

        if hasSystemPanel
          waitsForPromise ->
            atomium.workspace.open('atomium://config/system').then (s) -> settingsView = s

          waits 1
          runs ->
            expect(settingsView.activePanel)
              .toEqual name: 'System', options: uri: 'atomium://config/system'
            expect(focusIsWithinActivePanel()).toBe true
            expectActivePanelToBeKeyboardScrollable()

      it "opens the package settings view with atomium://config/packages/<package-name>", ->
        waitsForPromise ->
          atomium.packages.activatePackage(path.join(__dirname, 'fixtures', 'package-with-readme'))

        waitsForPromise ->
          atomium.workspace.open('atomium://config/packages/package-with-readme').then (s) -> settingsView = s

        waitsFor (done) -> process.nextTick(done)
        runs ->
          expect(settingsView.activePanel)
            .toEqual name: 'package-with-readme', options: {
              uri: 'atomium://config/packages/package-with-readme',
              pack:
                name: 'package-with-readme'
                metadata:
                  name: 'package-with-readme'
              back: 'Packages'
            }

      it "doesn't use cached package detail when package re-activated and opnes the package view with atomium://config/packages/<package-name>", ->
        [detailInitial, detailAfterReactivate] = []

        waitsForPromise ->
          atomium.packages.activate()
          new Promise (resolve) -> atomium.packages.onDidActivateInitialPackages(resolve)

        waitsForPromise ->
          atomium.packages.activatePackage(path.join(__dirname, 'fixtures', 'package-with-readme'))

        waitsForPromise ->
          atomium.workspace.open('atomium://config/packages/package-with-readme').then (s) -> settingsView = s

        waitsFor (done) -> process.nextTick(done)

        runs ->
          detailInitial = settingsView.getOrCreatePanel('package-with-readme')
          expect(settingsView.getOrCreatePanel('package-with-readme')).toBe detailInitial

        waitsForPromise ->
          atomium.packages.deactivatePackage('package-with-readme')

        waitsForPromise ->
          atomium.packages.activatePackage(path.join(__dirname, 'fixtures', 'package-with-readme'))

        waitsForPromise ->
          atomium.workspace.open('atomium://config/packages/package-with-readme')

        runs ->
          detailAfterReactivate = settingsView.getOrCreatePanel('package-with-readme')
          expect(settingsView.getOrCreatePanel('package-with-readme')).toBe detailAfterReactivate
          expect(detailInitial).toBeTruthy()
          expect(detailAfterReactivate).toBeTruthy()
          expect(detailInitial).not.toBe(detailAfterReactivate)

      it "passes the URI to a pane's beforeShow() method on settings view initialization", ->
        InstallPanel = require '../lib/install-panel'
        spyOn(InstallPanel::, 'beforeShow')

        waitsForPromise ->
          atomium.workspace.open('atomium://config/install/package:something').then (s) -> settingsView = s

        waitsFor ->
          settingsView.activePanel?
        , 'The activePanel should be set', 5000

        runs ->
          expect(settingsView.activePanel)
            .toEqual name: 'Install', options: uri: 'atomium://config/install/package:something'
          expect(InstallPanel::beforeShow).toHaveBeenCalledWith {uri: 'atomium://config/install/package:something'}

      it "passes the URI to a pane's beforeShow() method after initialization", ->
        InstallPanel = require '../lib/install-panel'
        spyOn(InstallPanel::, 'beforeShow')

        waitsForPromise ->
          atomium.workspace.open('atomium://config').then (s) -> settingsView = s

        waitsFor (done) -> process.nextTick(done)

        runs ->
          expect(settingsView.activePanel).toEqual {name: 'Core', options: {}}

        waitsForPromise ->
          atomium.workspace.open('atomium://config/install/package:something').then (s) -> settingsView = s

        waits 1
        runs ->
          expect(settingsView.activePanel)
            .toEqual name: 'Install', options: uri: 'atomium://config/install/package:something'
          expect(InstallPanel::beforeShow).toHaveBeenCalledWith {uri: 'atomium://config/install/package:something'}

    describe "when the package is then deactivated", ->
      beforeEach ->
        settingsView = null

      it "calls the dispose method on all panels", ->
        openWithCommand('settings-view:open')

        waitsFor (done) -> process.nextTick(done)

        runs ->
          settingsView = atomium.workspace.getActivePaneItem()
          panels = [
            settingsView.getOrCreatePanel('Core')
            settingsView.getOrCreatePanel('Editor')
            settingsView.getOrCreatePanel('Keybindings')
            settingsView.getOrCreatePanel('Packages')
            settingsView.getOrCreatePanel('Themes')
            settingsView.getOrCreatePanel('Updates')
            settingsView.getOrCreatePanel('Install')
          ]
          systemPanel = settingsView.getOrCreatePanel('System')
          if systemPanel?
            panels.push systemPanel
          for panel in panels
            if panel.dispose
              spyOn(panel, 'dispose')
            else
              spyOn(panel, 'destroy')

          waitsForPromise ->
            Promise.resolve(atomium.packages.deactivatePackage('atomium-settings-view')) # Ensure works on promise and non-promise versions

          runs ->
            for panel in panels
              if panel.dispose
                expect(panel.dispose).toHaveBeenCalled()
              else
                expect(panel.destroy).toHaveBeenCalled()

            return

  describe "when an installed package is clicked from the Install panel", ->
    it "displays the package details", ->
      waitsFor ->
        atomium.packages.activatePackage('atomium-settings-view')

      runs ->
        settingsView.packageManager.getClient()
        spyOn(settingsView.packageManager.client, 'featuredPackages').andCallFake (callback) ->
          callback(null, [{name: 'settings-view'}])
        settingsView.showPanel('Install')

      waitsFor ->
        settingsView.element.querySelectorAll('.package-card:not(.hidden)').length > 0

      runs ->
        settingsView.element.querySelectorAll('.package-card:not(.hidden)')[0].click()

        packageDetail = settingsView.element.querySelector('.package-detail .active')
        expect(packageDetail.textContent).toBe 'Settings View'

  describe "when the active theme has settings", ->
    panel = null

    beforeEach ->
      atomium.packages.packageDirPaths.push(path.join(__dirname, 'fixtures'))
      atomium.packages.loadPackage('ui-theme-with-config')
      atomium.packages.loadPackage('syntax-theme-with-config')
      atomium.config.set('core.themes', ['ui-theme-with-config', 'syntax-theme-with-config'])

      reloadedHandler = jasmine.createSpy('reloadedHandler')
      atomium.themes.onDidChangeActiveThemes(reloadedHandler)
      atomium.themes.activatePackages()

      waitsFor "themes to be reloaded", ->
        reloadedHandler.callCount is 1

      runs ->
        settingsView.showPanel('Themes')
        panel = settingsView.element.querySelector('.themes-panel')

    afterEach ->
      atomium.themes.unwatchUserStylesheet()

    describe "when the UI theme's settings button is clicked", ->
      it "navigates to that theme's detail view", ->
        jasmine.attachToDOM(settingsView.element)
        expect(panel.querySelector('.active-theme-settings')).toBeVisible()

        panel.querySelector('.active-theme-settings').click()
        packageDetail = settingsView.element.querySelector('.package-detail li.active')
        expect(packageDetail.textContent).toBe 'Ui Theme With Config'

    describe "when the syntax theme's settings button is clicked", ->
      it "navigates to that theme's detail view", ->
        jasmine.attachToDOM(settingsView.element)
        expect(panel.querySelector('.active-syntax-settings')).toBeVisible()

        panel.querySelector('.active-syntax-settings').click()
        packageDetail = settingsView.element.querySelector('.package-detail li.active')
        expect(packageDetail.textContent).toBe 'Syntax Theme With Config'
