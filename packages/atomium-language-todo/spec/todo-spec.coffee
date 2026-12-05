describe "TODO grammar", ->
  grammar = null

  beforeEach ->
    waitsForPromise ->
      atomium.packages.activatePackage("atomium-language-todo")

    runs ->
      grammar = atomium.grammars.grammarForScopeName("text.todo")

  it "parses the grammar", ->
    expect(grammar).toBeTruthy()
    expect(grammar.scopeName).toBe "text.todo"
