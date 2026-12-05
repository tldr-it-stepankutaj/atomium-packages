temp = require 'temp'

describe "Atomium API autocompletions", ->
  [editor, provider] = []

  getCompletions = ->
    cursor = editor.getLastCursor()
    start = cursor.getBeginningOfCurrentWordBufferPosition()
    end = cursor.getBufferPosition()
    prefix = editor.getTextInRange([start, end])
    request =
      editor: editor
      bufferPosition: end
      scopeDescriptor: cursor.getScopeDescriptor()
      prefix: prefix
    provider.getSuggestions(request)

  beforeEach ->
    waitsForPromise -> atomium.packages.activatePackage('atomium-autocomplete-atomium-api')
    runs ->
      provider = atomium.packages.getActivePackage('atomium-autocomplete-atomium-api').mainModule.getProvider()
    waitsFor -> Object.keys(provider.completions).length > 0
    waitsFor -> provider.packageDirectories?.length > 0
    waitsForPromise -> atomium.workspace.open('test.js')
    runs -> editor = atomium.workspace.getActiveTextEditor()

  it "only includes completions in files that are in an Atomium package or Atomium core", ->
    emptyProjectPath = temp.mkdirSync('atomium-project-')
    atomium.project.setPaths([emptyProjectPath])

    waitsForPromise -> atomium.workspace.open('empty.js')

    runs ->
      expect(provider.packageDirectories.length).toBe 0
      editor = atomium.workspace.getActiveTextEditor()
      editor.setText('atomium.')
      editor.setCursorBufferPosition([0, Infinity])

      expect(getCompletions()).toBeUndefined()

  it "only includes completions in .atomium/init", ->
    emptyProjectPath = temp.mkdirSync('some-guy')
    atomium.project.setPaths([emptyProjectPath])

    waitsForPromise -> atomium.workspace.open('.atomium/init.coffee')

    runs ->
      expect(provider.packageDirectories.length).toBe 0
      editor = atomium.workspace.getActiveTextEditor()
      editor.setText('atomium.')
      editor.setCursorBufferPosition([0, Infinity])

      expect(getCompletions()).not.toBeUndefined()

  it "does not fail when no editor path", ->
    emptyProjectPath = temp.mkdirSync('some-guy')
    atomium.project.setPaths([emptyProjectPath])

    waitsForPromise -> atomium.workspace.open()

    runs ->
      expect(provider.packageDirectories.length).toBe 0
      editor = atomium.workspace.getActiveTextEditor()
      editor.setText('atomium.')
      editor.setCursorBufferPosition([0, Infinity])
      expect(getCompletions()).toBeUndefined()

  it "includes properties and functions on the atomium global", ->
    editor.setText('atomium.')
    editor.setCursorBufferPosition([0, Infinity])

    expect(getCompletions().length).toBe 53
    expect(getCompletions()[0].text).toBe 'clipboard'

    editor.setText('var c = atomium.')
    editor.setCursorBufferPosition([0, Infinity])

    expect(getCompletions().length).toBe 53
    expect(getCompletions()[0].text).toBe 'clipboard'

    editor.setText('atomium.c')
    editor.setCursorBufferPosition([0, Infinity])
    expect(getCompletions().length).toBe 7
    expect(getCompletions()[0].text).toBe 'clipboard'
    expect(getCompletions()[0].type).toBe 'property'
    expect(getCompletions()[0].leftLabel).toBe 'Clipboard'
    expect(getCompletions()[1].text).toBe 'commands'
    expect(getCompletions()[2].text).toBe 'config'
    expect(getCompletions()[6].snippet).toBe 'confirm(${1:options})'
    expect(getCompletions()[6].type).toBe 'method'
    expect(getCompletions()[6].leftLabel).toBe 'Number'
    expect(getCompletions()[6].descriptionMoreURL).toBe 'https://atomium.app/docs/api/latest/AtomiumEnvironment#instance-confirm'

  it "includes methods on atomium global properties", ->
    editor.setText('atomium.clipboard.')
    editor.setCursorBufferPosition([0, Infinity])

    expect(getCompletions().length).toBe 3
    expect(getCompletions()[0].text).toBe 'read()'
    expect(getCompletions()[1].text).toBe 'readWithMetadata()'
    expect(getCompletions()[2].snippet).toBe 'write(${1:text}, ${2:metadata})'

    editor.setText('atomium.clipboard.rea')
    editor.setCursorBufferPosition([0, Infinity])

    expect(getCompletions().length).toBe 2
    expect(getCompletions()[0].text).toBe 'read()'
    expect(getCompletions()[1].text).toBe 'readWithMetadata()'
