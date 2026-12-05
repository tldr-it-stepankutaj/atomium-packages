describe "Language C# package", ->

  beforeEach ->
    waitsForPromise ->
      atomium.packages.activatePackage("atomium-language-csharp")

  describe "C# Script grammar", ->
    it "parses the grammar", ->
      grammar = atomium.grammars.grammarForScopeName("source.csx")
      expect(grammar).toBeDefined()
      expect(grammar.scopeName).toBe "source.csx"

  describe "C# Cake grammar", ->
    it "parses the grammar", ->
      grammar = atomium.grammars.grammarForScopeName("source.cake")
      expect(grammar).toBeDefined()
      expect(grammar.scopeName).toBe "source.cake"
