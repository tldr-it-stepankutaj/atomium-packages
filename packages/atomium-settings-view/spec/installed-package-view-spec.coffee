path = require 'path'
PackageDetailView = require '../lib/package-detail-view'
PackageManager = require '../lib/package-manager'
SettingsView = require '../lib/settings-view'
PackageKeymapView = require '../lib/package-keymap-view'
PackageSnippetsView = require '../lib/package-snippets-view'
_ = require 'underscore-plus'
SnippetsProvider =
  getSnippets: -> atomium.config.scopedSettingsStore.propertySets

describe "InstalledPackageView", ->
  beforeEach ->
    spyOn(PackageManager.prototype, 'loadCompatiblePackageVersion').andCallFake ->

  it "displays the grammars registered by the package", ->
    settingsPanels = null

    waitsForPromise ->
      atomium.packages.activatePackage(path.join(__dirname, 'fixtures', 'language-test'))

    runs ->
      pack = atomium.packages.getActivePackage('language-test')
      view = new PackageDetailView(pack, new SettingsView(), new PackageManager(), SnippetsProvider)
      settingsPanels = view.element.querySelectorAll('.package-grammars .settings-panel')

      waitsFor ->
        children = Array.from(settingsPanels).map((s) -> s.children.length)
        childrenCount = children.reduce(((a, b) -> a + b), 0)
        childrenCount is 2

      expect(settingsPanels[0].querySelector('.grammar-scope').textContent).toBe 'Scope: source.a'
      expect(settingsPanels[0].querySelector('.grammar-filetypes').textContent).toBe 'File Types: .a, .aa, a'

      expect(settingsPanels[1].querySelector('.grammar-scope').textContent).toBe 'Scope: source.b'
      expect(settingsPanels[1].querySelector('.grammar-filetypes').textContent).toBe 'File Types: '

      expect(settingsPanels[2]).toBeUndefined()

  it "displays the snippets registered by the package", ->
    snippetsTable = null
    snippetsModule = null

    # Relies on behavior not present in the snippets package before 1.33.
    # TODO: These tests should always run once 1.33 is released.
    shouldRunScopeTest = parseFloat(atomium.getVersion()) >= 1.33

    waitsForPromise ->
      atomium.packages.activatePackage(path.join(__dirname, 'fixtures', 'language-test'))

    waitsForPromise ->
      atomium.packages.activatePackage('atomium-snippets').then (p) ->
        snippetsModule = p.mainModule
        return unless snippetsModule.provideSnippets().getUnparsedSnippets?

        SnippetsProvider =
          getSnippets: -> snippetsModule.provideSnippets().getUnparsedSnippets()

    waitsFor 'snippets to load', -> snippetsModule.provideSnippets().bundledSnippetsLoaded()

    runs ->
      pack = atomium.packages.getActivePackage('language-test')
      view = new PackageDetailView(pack, new SettingsView(), new PackageManager(), SnippetsProvider)
      snippetsTable = view.element.querySelector('.package-snippets-table tbody')

    waitsFor 'snippets table children to contain 2 items', ->
      snippetsTable.children.length >= 2

    runs ->
      expect(snippetsTable.querySelector('tr:nth-child(1) td:nth-child(1)').textContent).toBe 'b'
      expect(snippetsTable.querySelector('tr:nth-child(1) td:nth-child(2)').textContent).toBe 'BAR'
      expect(snippetsTable.querySelector('tr:nth-child(1) td.snippet-scope-name').textContent).toBe '.b.source' if shouldRunScopeTest

      expect(snippetsTable.querySelector('tr:nth-child(2) td:nth-child(1)').textContent).toBe 'f'
      expect(snippetsTable.querySelector('tr:nth-child(2) td:nth-child(2)').textContent).toBe 'FOO'
      expect(snippetsTable.querySelector('tr:nth-child(2) td.snippet-scope-name').textContent).toBe '.a.source' if shouldRunScopeTest

  describe "when a snippet body is viewed", ->
    it "shows a tooltip", ->
      tooltipCalls = []
      view = null
      snippetsTable = null
      snippetsModule = null

      waitsForPromise ->
        atomium.packages.activatePackage(path.join(__dirname, 'fixtures', 'language-test'))

      waitsForPromise ->
        atomium.packages.activatePackage('atomium-snippets').then (p) ->
          snippetsModule = p.mainModule
          return unless snippetsModule.provideSnippets().getUnparsedSnippets?

          SnippetsProvider =
            getSnippets: -> snippetsModule.provideSnippets().getUnparsedSnippets()

      waitsFor 'snippets to load', -> snippetsModule.provideSnippets().bundledSnippetsLoaded()

      runs ->
        pack = atomium.packages.getActivePackage('language-test')
        view = new PackageDetailView(pack, new SettingsView(), new PackageManager(), SnippetsProvider)
        snippetsTable = view.element.querySelector('.package-snippets-table tbody')

      waitsFor 'snippets table children to contain 2 items', ->
        snippetsTable.children.length >= 2

      runs ->
        expect(view.element.ownerDocument.querySelector('.snippet-body-tooltip')).not.toExist()

        view.element.querySelector('.package-snippets-table tbody tr:nth-child(1) td.snippet-body .snippet-view-btn').click()
        expect(view.element.ownerDocument.querySelector('.snippet-body-tooltip')).toExist()


  # Relies on behavior not present in the snippets package before 1.33.
  # TODO: These tests should always run once 1.33 is released.
  if parseFloat(atomium.getVersion()) >= 1.33
    describe "when a snippet is copied", ->
      [pack, card] = []
      snippetsTable = null
      snippetsModule = null

      beforeEach ->
        waitsForPromise ->
          atomium.packages.activatePackage(path.join(__dirname, 'fixtures', 'language-test'))

        waitsForPromise ->
          atomium.packages.activatePackage('atomium-snippets').then (p) ->
            snippetsModule = p.mainModule
            return unless snippetsModule.provideSnippets().getUnparsedSnippets?

            SnippetsProvider =
              getSnippets: -> snippetsModule.provideSnippets().getUnparsedSnippets()
              getUserSnippetsPath: snippetsModule.getUserSnippetsPath()

        waitsFor 'snippets to load', -> snippetsModule.provideSnippets().bundledSnippetsLoaded()

        runs ->
          pack = atomium.packages.getActivePackage('language-test')
          card = new PackageSnippetsView(pack, SnippetsProvider)
          snippetsTable = card.element.querySelector('.package-snippets-table tbody')

        waitsFor 'snippets table children to contain 2 items', ->
          snippetsTable.children.length >= 2

      describe "when the snippets file ends in .cson", ->
        it "writes a CSON snippet to the clipboard", ->
          spyOn(SnippetsProvider, 'getUserSnippetsPath').andReturn('snippets.cson')
          card.element.querySelector('.package-snippets-table tbody tr:nth-child(1) td.snippet-body .snippet-copy-btn').click()
          expect(atomium.clipboard.read()).toBe """
            \n'.b.source':
              'BAR':
                'prefix': 'b'
                'body': 'bar?\\nline two'\n
          """

      describe "when the snippets file ends in .json", ->
        it "writes a JSON snippet to the clipboard", ->
          spyOn(SnippetsProvider, 'getUserSnippetsPath').andReturn('snippets.json')
          card.element.querySelector('.package-snippets-table tbody tr:nth-child(1) td.snippet-body .btn:nth-child(2)').click()
          expect(atomium.clipboard.read()).toBe """
            \n  ".b.source": {
                "BAR": {
                  "prefix": "b",
                  "body": "bar?\\nline two"
                }
              }\n
          """

  describe "when the snippets toggle is clicked", ->
    it "sets the packagesWithSnippetsDisabled config to include the package name", ->
      [pack, card] = []
      snippetsModule = []

      waitsForPromise ->
        atomium.packages.activatePackage(path.join(__dirname, 'fixtures', 'language-test'))

      waitsForPromise ->
        atomium.packages.activatePackage('atomium-snippets').then (p) ->
          snippetsModule = p.mainModule
          return unless snippetsModule.provideSnippets().getUnparsedSnippets?

          SnippetsProvider =
            getSnippets: -> snippetsModule.provideSnippets().getUnparsedSnippets()

      waitsFor 'snippets to load', -> snippetsModule.provideSnippets().bundledSnippetsLoaded()

      runs ->
        pack = atomium.packages.getActivePackage('language-test')
        card = new PackageSnippetsView(pack, SnippetsProvider)
        jasmine.attachToDOM(card.element)

        card.refs.snippetToggle.click()
        expect(card.refs.snippetToggle.checked).toBe false
        expect(_.include(atomium.config.get('core.packagesWithSnippetsDisabled') ? [], 'language-test')).toBe true

      waitsFor 'snippets table to update', ->
        card.refs.snippets.classList.contains('text-subtle')

      runs ->
        card.refs.snippetToggle.click()
        expect(card.refs.snippetToggle.checked).toBe true
        expect(_.include(atomium.config.get('core.packagesWithSnippetsDisabled') ? [], 'language-test')).toBe false

      waitsFor 'snippets table to update', ->
        not card.refs.snippets.classList.contains('text-subtle')

  it "does not display keybindings from other platforms", ->
    keybindingsTable = null

    waitsForPromise ->
      atomium.packages.activatePackage(path.join(__dirname, 'fixtures', 'language-test'))

    runs ->
      pack = atomium.packages.getActivePackage('language-test')
      view = new PackageDetailView(pack, new SettingsView(), new PackageManager(), SnippetsProvider)
      keybindingsTable = view.element.querySelector('.package-keymap-table tbody')
      expect(keybindingsTable.children.length).toBe 1

  describe "when the keybindings toggle is clicked", ->
    it "sets the packagesWithKeymapsDisabled config to include the package name", ->
      waitsForPromise ->
        atomium.packages.activatePackage(path.join(__dirname, 'fixtures', 'language-test'))

      runs ->
        pack = atomium.packages.getActivePackage('language-test')
        card = new PackageKeymapView(pack)
        jasmine.attachToDOM(card.element)

        card.refs.keybindingToggle.click()
        expect(card.refs.keybindingToggle.checked).toBe false
        expect(_.include(atomium.config.get('core.packagesWithKeymapsDisabled') ? [], 'language-test')).toBe true

        if atomium.keymaps.build?
          keybindingRows = card.element.querySelectorAll('.package-keymap-table tbody.text-subtle tr')
          expect(keybindingRows.length).toBe 1

        card.refs.keybindingToggle.click()
        expect(card.refs.keybindingToggle.checked).toBe true
        expect(_.include(atomium.config.get('core.packagesWithKeymapsDisabled') ? [], 'language-test')).toBe false

        if atomium.keymaps.build?
          keybindingRows = card.element.querySelectorAll('.package-keymap-table tbody tr')
          expect(keybindingRows.length).toBe 1

  describe "when a keybinding is copied", ->
    [pack, card] = []

    beforeEach ->
      waitsForPromise ->
        atomium.packages.activatePackage(path.join(__dirname, 'fixtures', 'language-test'))

      runs ->
        pack = atomium.packages.getActivePackage('language-test')
        card = new PackageKeymapView(pack)

    describe "when the keybinding file ends in .cson", ->
      it "writes a CSON snippet to the clipboard", ->
        spyOn(atomium.keymaps, 'getUserKeymapPath').andReturn 'keymap.cson'
        card.element.querySelector('.copy-icon').click()
        expect(atomium.clipboard.read()).toBe """
          'test':
            'cmd-g': 'language-test:run'
        """

    describe "when the keybinding file ends in .json", ->
      it "writes a JSON snippet to the clipboard", ->
        spyOn(atomium.keymaps, 'getUserKeymapPath').andReturn 'keymap.json'
        card.element.querySelector('.copy-icon').click()
        expect(atomium.clipboard.read()).toBe """
          "test": {
            "cmd-g": "language-test:run"
          }
        """

  describe "when the package is active", ->
    it "displays the correct enablement state", ->
      packageCard = null

      waitsForPromise ->
        atomium.packages.activatePackage('atomium-status-bar')

      runs ->
        expect(atomium.packages.isPackageActive('atomium-status-bar')).toBe(true)
        pack = atomium.packages.getLoadedPackage('atomium-status-bar')
        view = new PackageDetailView(pack, new SettingsView(), new PackageManager(), SnippetsProvider)
        packageCard = view.element.querySelector('.package-card')

      runs ->
        # Trigger observeDisabledPackages() here
        # because it is not default in specs
        atomium.packages.observeDisabledPackages()
        atomium.packages.disablePackage('atomium-status-bar')
        expect(atomium.packages.isPackageDisabled('atomium-status-bar')).toBe(true)
        expect(packageCard.classList.contains('disabled')).toBe(true)

  describe "when the package is not active", ->
    it "displays the correct enablement state", ->
      atomium.packages.loadPackage('atomium-status-bar')
      expect(atomium.packages.isPackageActive('atomium-status-bar')).toBe(false)
      pack = atomium.packages.getLoadedPackage('atomium-status-bar')
      view = new PackageDetailView(pack, new SettingsView(), new PackageManager(), SnippetsProvider)
      packageCard = view.element.querySelector('.package-card')

      # Trigger observeDisabledPackages() here
      # because it is not default in specs
      atomium.packages.observeDisabledPackages()
      atomium.packages.disablePackage('atomium-status-bar')
      expect(atomium.packages.isPackageDisabled('atomium-status-bar')).toBe(true)
      expect(packageCard.classList.contains('disabled')).toBe(true)

    it "still loads the config schema for the package", ->
      atomium.packages.loadPackage(path.join(__dirname, 'fixtures', 'package-with-config'))

      waitsFor ->
        atomium.packages.isPackageLoaded('package-with-config') is true

      runs ->
        expect(atomium.config.get('package-with-config.setting')).toBe undefined

        pack = atomium.packages.getLoadedPackage('package-with-config')
        new PackageDetailView(pack, new SettingsView(), new PackageManager(), SnippetsProvider)

        expect(atomium.config.get('package-with-config.setting')).toBe 'something'

  describe "when the package was not installed from atomium.app", ->
    normalizePackageDataReadmeError = 'ERROR: No README data found!'

    it "still displays the Readme", ->
      atomium.packages.loadPackage(path.join(__dirname, 'fixtures', 'package-with-readme'))

      waitsFor ->
        atomium.packages.isPackageLoaded('package-with-readme') is true

      runs ->
        pack = atomium.packages.getLoadedPackage('package-with-readme')
        expect(pack.metadata.readme).toBe normalizePackageDataReadmeError

        view = new PackageDetailView(pack, new SettingsView(), new PackageManager(), SnippetsProvider)
        expect(view.refs.sections.querySelector('.package-readme').textContent).not.toBe normalizePackageDataReadmeError
        expect(view.refs.sections.querySelector('.package-readme').textContent.trim()).toContain 'I am a Readme!'
