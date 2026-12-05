describe "Plain Text grammar", ->
  grammar = null

  beforeEach ->
    waitsForPromise ->
      atomium.packages.activatePackage("atomium-language-text")

    runs ->
      grammar = atomium.grammars.grammarForScopeName("text.plain")

  it "parses the grammar", ->
    expect(grammar).toBeTruthy()
    expect(grammar.scopeName).toBe "text.plain"
