describe "Bookmarks package", ->
  [workspaceElement, editorElement, editor, bookmarks] = []

  bookmarkedRangesForEditor = (editor) ->
    decorationsById = editor.decorationsStateForScreenRowRange(0, editor.getLastScreenRow())
    decorations = Object.keys(decorationsById).map((key) -> decorationsById[key])
    decorations
      .filter (decoration) -> decoration.properties.class is 'bookmarked'
      .map (decoration) -> decoration.screenRange

  getBookmarkedLineNodes = (editorElement) ->
    editorElement.querySelectorAll('.bookmarked')

  beforeEach ->
    spyOn(window, 'setImmediate').andCallFake (fn) -> fn()
    workspaceElement = atomium.views.getView(atomium.workspace)

    waitsForPromise ->
      atomium.workspace.open('sample.js')

    waitsForPromise ->
      atomium.packages.activatePackage('atomium-bookmarks').then (p) -> bookmarks = p.mainModule

    runs ->
      jasmine.attachToDOM(workspaceElement)
      editor = atomium.workspace.getActiveTextEditor()
      editorElement = atomium.views.getView(editor)
      spyOn(atomium, 'beep')

  describe "toggling bookmarks", ->
    describe "point marker bookmark", ->
      it "creates a marker when toggled", ->
        editor.setCursorBufferPosition([3, 10])
        expect(bookmarkedRangesForEditor(editor)).toEqual []
        atomium.commands.dispatch editorElement, 'bookmarks:toggle-bookmark'
        expect(bookmarkedRangesForEditor(editor)).toEqual [[[3, 10], [3, 10]]]

      it "removes marker when toggled", ->
        editor.setCursorBufferPosition([3, 10])
        expect(bookmarkedRangesForEditor(editor).length).toBe 0

        atomium.commands.dispatch editorElement, 'bookmarks:toggle-bookmark'
        expect(bookmarkedRangesForEditor(editor).length).toBe 1

        atomium.commands.dispatch editorElement, 'bookmarks:toggle-bookmark'
        expect(bookmarkedRangesForEditor(editor).length).toBe 0

    describe "multiple point marker bookmark", ->
      it "creates multiple markers when toggled", ->
        editor.setCursorBufferPosition([3, 10])
        editor.addCursorAtBufferPosition([6, 11])
        expect(bookmarkedRangesForEditor(editor)).toEqual []
        atomium.commands.dispatch editorElement, 'bookmarks:toggle-bookmark'
        expect(bookmarkedRangesForEditor(editor)).toEqual [[[3, 10], [3, 10]], [[6, 11], [6, 11]]]

      it "removes multiple markers when toggled", ->
        editor.setCursorBufferPosition([3, 10])
        editor.addCursorAtBufferPosition([6, 11])
        expect(bookmarkedRangesForEditor(editor).length).toBe 0
        atomium.commands.dispatch editorElement, 'bookmarks:toggle-bookmark'
        expect(bookmarkedRangesForEditor(editor).length).toBe 2
        atomium.commands.dispatch editorElement, 'bookmarks:toggle-bookmark'
        expect(bookmarkedRangesForEditor(editor).length).toBe 0

      it "adds and removes multiple markers at the same time", ->
        editor.setCursorBufferPosition([3, 10])
        expect(bookmarkedRangesForEditor(editor).length).toBe 0
        atomium.commands.dispatch editorElement, 'bookmarks:toggle-bookmark'
        expect(bookmarkedRangesForEditor(editor)).toEqual [[[3, 10], [3, 10]]]

        editor.addCursorAtBufferPosition([6, 11])
        atomium.commands.dispatch editorElement, 'bookmarks:toggle-bookmark'
        expect(bookmarkedRangesForEditor(editor)).toEqual [[[6, 11], [6, 11]]]

        editor.addCursorAtBufferPosition([8, 8])
        editor.addCursorAtBufferPosition([11, 8])
        atomium.commands.dispatch editorElement, 'bookmarks:toggle-bookmark'
        expect(bookmarkedRangesForEditor(editor)).toEqual [[[3, 10], [3, 10]], [[8, 8], [8, 8]], [[11, 8], [11, 8]]]

        # reset cursors, and try multiple cursors on same line but different ranges
        editor.setCursorBufferPosition([8, 40])
        atomium.commands.dispatch editorElement, 'bookmarks:toggle-bookmark'
        expect(bookmarkedRangesForEditor(editor)).toEqual [[[3, 10], [3, 10]], [[11, 8], [11, 8]]]

        editor.addCursorAtBufferPosition([3, 0])
        editor.addCursorAtBufferPosition([11, 0])
        atomium.commands.dispatch editorElement, 'bookmarks:toggle-bookmark'
        expect(bookmarkedRangesForEditor(editor)).toEqual [[[8, 40], [8, 40]]]

        editor.setCursorBufferPosition([8, 0])
        atomium.commands.dispatch editorElement, 'bookmarks:toggle-bookmark'
        expect(bookmarkedRangesForEditor(editor).length).toBe 0

    describe "single line range marker bookmark", ->
      it "created a marker when toggled", ->
        editor.setSelectedBufferRanges([[[3, 5], [3, 10]]])
        expect(bookmarkedRangesForEditor(editor)).toEqual []

        atomium.commands.dispatch editorElement, 'bookmarks:toggle-bookmark'

        expect(bookmarkedRangesForEditor(editor)).toEqual [[[3, 5], [3, 10]]]

      it "removes marker when toggled", ->
        editor.setSelectedBufferRanges([[[3, 5], [3, 10]]])
        expect(bookmarkedRangesForEditor(editor).length).toBe 0

        atomium.commands.dispatch editorElement, 'bookmarks:toggle-bookmark'
        expect(bookmarkedRangesForEditor(editor).length).toBe 1

        atomium.commands.dispatch editorElement, 'bookmarks:toggle-bookmark'
        expect(bookmarkedRangesForEditor(editor).length).toBe 0

    describe "multi line range marker bookmark", ->
      it "created a marker when toggled", ->
        editor.setSelectedBufferRanges([[[1, 5], [3, 10]]])
        expect(bookmarkedRangesForEditor(editor)).toEqual []

        atomium.commands.dispatch editorElement, 'bookmarks:toggle-bookmark'

        expect(bookmarkedRangesForEditor(editor)).toEqual [[[1, 5], [3, 10]]]

      it "removes marker when toggled", ->
        editor.setSelectedBufferRanges([[[1, 5], [3, 10]]])
        expect(bookmarkedRangesForEditor(editor).length).toBe 0

        atomium.commands.dispatch editorElement, 'bookmarks:toggle-bookmark'
        expect(bookmarkedRangesForEditor(editor).length).toBe 1

        atomium.commands.dispatch editorElement, 'bookmarks:toggle-bookmark'
        expect(bookmarkedRangesForEditor(editor).length).toBe 0

      it "removes marker when toggled inside bookmark", ->
        editor.setSelectedBufferRanges([[[1, 5], [3, 10]]])
        expect(bookmarkedRangesForEditor(editor).length).toBe 0

        atomium.commands.dispatch editorElement, 'bookmarks:toggle-bookmark'
        expect(bookmarkedRangesForEditor(editor).length).toBe 1

        editor.setCursorBufferPosition([2, 2])
        atomium.commands.dispatch editorElement, 'bookmarks:toggle-bookmark'
        expect(bookmarkedRangesForEditor(editor).length).toBe 0

      it "removes marker when toggled outside bookmark on start row", ->
        editor.setSelectedBufferRanges([[[1, 5], [3, 10]]])
        expect(bookmarkedRangesForEditor(editor).length).toBe 0

        atomium.commands.dispatch editorElement, 'bookmarks:toggle-bookmark'
        expect(bookmarkedRangesForEditor(editor).length).toBe 1

        editor.setCursorBufferPosition([1, 2])
        atomium.commands.dispatch editorElement, 'bookmarks:toggle-bookmark'
        expect(bookmarkedRangesForEditor(editor).length).toBe 0

      it "removes marker when toggled outside bookmark on end row", ->
        editor.setSelectedBufferRanges([[[1, 5], [3, 8]]])
        expect(bookmarkedRangesForEditor(editor).length).toBe 0

        atomium.commands.dispatch editorElement, 'bookmarks:toggle-bookmark'
        expect(bookmarkedRangesForEditor(editor).length).toBe 1

        editor.setCursorBufferPosition([3, 10])
        atomium.commands.dispatch editorElement, 'bookmarks:toggle-bookmark'
        expect(bookmarkedRangesForEditor(editor).length).toBe 0

    it "toggles proper classes on proper gutter row", ->
      editor.setCursorBufferPosition([3, 10])
      expect(getBookmarkedLineNodes(editorElement).length).toBe 0

      atomium.commands.dispatch editorElement, 'bookmarks:toggle-bookmark'
      lines = []

      waitsFor ->
        lines = getBookmarkedLineNodes(editorElement)
        lines.length is 1

      runs ->
        expect(lines[0]).toHaveData("buffer-row", 3)
        atomium.commands.dispatch editorElement, 'bookmarks:toggle-bookmark'

      waitsFor ->
        getBookmarkedLineNodes(editorElement).length is 0

    it "clears all bookmarks", ->
      editor.setCursorBufferPosition([3, 10])
      atomium.commands.dispatch editorElement, 'bookmarks:toggle-bookmark'

      waitsFor ->
        getBookmarkedLineNodes(editorElement).length is 1

      runs ->
        editor.setCursorBufferPosition([5, 0])
        atomium.commands.dispatch editorElement, 'bookmarks:toggle-bookmark'

      waitsFor ->
        getBookmarkedLineNodes(editorElement).length is 2

      runs ->
        atomium.commands.dispatch editorElement, 'bookmarks:clear-bookmarks'

      waitsFor ->
        getBookmarkedLineNodes(editorElement).length is 0

  describe "when a bookmark is invalidated", ->
    it "creates a marker when toggled", ->
      editor.setCursorBufferPosition([3, 10])
      expect(bookmarkedRangesForEditor(editor).length).toBe 0

      atomium.commands.dispatch editorElement, 'bookmarks:toggle-bookmark'
      expect(bookmarkedRangesForEditor(editor).length).toBe 1

      editor.setText('')
      expect(bookmarkedRangesForEditor(editor).length).toBe 0

  describe "jumping between bookmarks", ->

    it "doesnt die when no bookmarks", ->
      editor.setCursorBufferPosition([5, 10])

      atomium.commands.dispatch editorElement, 'bookmarks:jump-to-next-bookmark'
      expect(editor.getLastCursor().getBufferPosition()).toEqual [5, 10]
      expect(atomium.beep.callCount).toBe 1

      atomium.commands.dispatch editorElement, 'bookmarks:jump-to-previous-bookmark'
      expect(editor.getLastCursor().getBufferPosition()).toEqual [5, 10]
      expect(atomium.beep.callCount).toBe 2

    describe "with one bookmark", ->
      beforeEach ->
        editor.setCursorBufferPosition([2, 0])
        atomium.commands.dispatch editorElement, 'bookmarks:toggle-bookmark'

      it "jump-to-next-bookmark jumps to the right place", ->
        editor.setCursorBufferPosition([0, 0])

        atomium.commands.dispatch editorElement, 'bookmarks:jump-to-next-bookmark'
        expect(editor.getLastCursor().getBufferPosition()).toEqual [2, 0]

        atomium.commands.dispatch editorElement, 'bookmarks:jump-to-next-bookmark'
        expect(editor.getLastCursor().getBufferPosition()).toEqual [2, 0]

        editor.setCursorBufferPosition([5, 0])

        atomium.commands.dispatch editorElement, 'bookmarks:jump-to-next-bookmark'
        expect(editor.getLastCursor().getBufferPosition()).toEqual [2, 0]

      it "jump-to-previous-bookmark jumps to the right place", ->
        editor.setCursorBufferPosition([0, 0])

        atomium.commands.dispatch editorElement, 'bookmarks:jump-to-previous-bookmark'
        expect(editor.getLastCursor().getBufferPosition()).toEqual [2, 0]

        atomium.commands.dispatch editorElement, 'bookmarks:jump-to-previous-bookmark'
        expect(editor.getLastCursor().getBufferPosition()).toEqual [2, 0]

        editor.setCursorBufferPosition([5, 0])

        atomium.commands.dispatch editorElement, 'bookmarks:jump-to-previous-bookmark'
        expect(editor.getLastCursor().getBufferPosition()).toEqual [2, 0]

    describe "with bookmarks", ->
      beforeEach ->
        editor.setCursorBufferPosition([2, 0])
        atomium.commands.dispatch editorElement, 'bookmarks:toggle-bookmark'

        editor.setSelectedBufferRanges([[[8, 4], [10, 0]]])
        atomium.commands.dispatch editorElement, 'bookmarks:toggle-bookmark'

        editor.setCursorBufferPosition([5, 0])
        atomium.commands.dispatch editorElement, 'bookmarks:toggle-bookmark'

      it "jump-to-next-bookmark finds next bookmark", ->
        editor.setCursorBufferPosition([0, 0])

        atomium.commands.dispatch editorElement, 'bookmarks:jump-to-next-bookmark'
        expect(editor.getLastCursor().getBufferPosition()).toEqual [2, 0]

        atomium.commands.dispatch editorElement, 'bookmarks:jump-to-next-bookmark'
        expect(editor.getLastCursor().getBufferPosition()).toEqual [5, 0]

        atomium.commands.dispatch editorElement, 'bookmarks:jump-to-next-bookmark'
        expect(editor.getLastCursor().getMarker().getBufferRange()).toEqual [[8, 4], [10, 0]]

        atomium.commands.dispatch editorElement, 'bookmarks:jump-to-next-bookmark'
        expect(editor.getLastCursor().getBufferPosition()).toEqual [2, 0]

        editor.setCursorBufferPosition([11, 0])

        atomium.commands.dispatch editorElement, 'bookmarks:jump-to-next-bookmark'
        expect(editor.getLastCursor().getBufferPosition()).toEqual [2, 0]

      it "jump-to-previous-bookmark finds previous bookmark", ->
        editor.setCursorBufferPosition([0, 0])

        atomium.commands.dispatch editorElement, 'bookmarks:jump-to-previous-bookmark'
        expect(editor.getLastCursor().getMarker().getBufferRange()).toEqual [[8, 4], [10, 0]]

        atomium.commands.dispatch editorElement, 'bookmarks:jump-to-previous-bookmark'
        expect(editor.getLastCursor().getBufferPosition()).toEqual [5, 0]

        atomium.commands.dispatch editorElement, 'bookmarks:jump-to-previous-bookmark'
        expect(editor.getLastCursor().getBufferPosition()).toEqual [2, 0]

        atomium.commands.dispatch editorElement, 'bookmarks:jump-to-previous-bookmark'
        expect(editor.getLastCursor().getMarker().getBufferRange()).toEqual [[8, 4], [10, 0]]

        editor.setCursorBufferPosition([11, 0])

        atomium.commands.dispatch editorElement, 'bookmarks:jump-to-previous-bookmark'
        expect(editor.getLastCursor().getMarker().getBufferRange()).toEqual [[8, 4], [10, 0]]

  describe "when inserting text next to the bookmark", ->
    beforeEach ->
      editor.setSelectedBufferRanges([[[3, 10], [3, 25]]])
      expect(bookmarkedRangesForEditor(editor).length).toBe 0

      atomium.commands.dispatch editorElement, 'bookmarks:toggle-bookmark'
      expect(bookmarkedRangesForEditor(editor).length).toBe 1

    it "moves the bookmarked range forward when typing in the start", ->
      editor.setCursorBufferPosition([3, 10])
      editor.insertText('Hello')
      editor.setCursorBufferPosition([0, 0])

      atomium.commands.dispatch editorElement, 'bookmarks:jump-to-next-bookmark'
      expect(editor.getLastCursor().getMarker().getBufferRange()).toEqual [[3, 15], [3, 30]]

    it "doesnt extend the bookmarked range when typing in the end", ->
      editor.setCursorBufferPosition([3, 25])
      editor.insertText('Hello')
      editor.setCursorBufferPosition([0, 0])

      atomium.commands.dispatch editorElement, 'bookmarks:jump-to-next-bookmark'
      expect(editor.getLastCursor().getMarker().getBufferRange()).toEqual [[3, 10], [3, 25]]

  describe "browsing bookmarks", ->
    it "displays a select list of all bookmarks", ->
      editor.setCursorBufferPosition([0])
      atomium.commands.dispatch editorElement, 'bookmarks:toggle-bookmark'
      editor.setCursorBufferPosition([2])
      atomium.commands.dispatch editorElement, 'bookmarks:toggle-bookmark'
      editor.setCursorBufferPosition([4])
      atomium.commands.dispatch editorElement, 'bookmarks:toggle-bookmark'

      atomium.commands.dispatch workspaceElement, 'bookmarks:view-all'

      waitsFor ->
        workspaceElement.querySelector('.bookmarks-view')

      runs ->
        bookmarks = workspaceElement.querySelectorAll('.bookmark')
        expect(bookmarks.length).toBe 3
        expect(bookmarks[0].querySelector('.primary-line').textContent).toBe 'sample.js:1'
        expect(bookmarks[0].querySelector('.secondary-line').textContent).toBe 'var quicksort = function () {'
        expect(bookmarks[1].querySelector('.primary-line').textContent).toBe 'sample.js:3'
        expect(bookmarks[1].querySelector('.secondary-line').textContent).toBe 'if (items.length <= 1) return items;'
        expect(bookmarks[2].querySelector('.primary-line').textContent).toBe 'sample.js:5'
        expect(bookmarks[2].querySelector('.secondary-line').textContent).toBe 'while(items.length > 0) {'

    describe "when a bookmark is selected", ->
      [editor2, editorElement2] = []

      beforeEach ->
        waitsForPromise ->
          atomium.workspace.open('sample.coffee').then (e) ->
            editor2 = e
            editorElement2 = atomium.views.getView(editor2)

      it "sets the cursor to the location of the bookmark and activates the right editor", ->
        editor.setCursorBufferPosition([8])
        atomium.commands.dispatch editorElement, 'bookmarks:toggle-bookmark'
        editor.setCursorBufferPosition([0])

        atomium.workspace.paneForItem(editor2).activateItem(editor2)
        atomium.commands.dispatch workspaceElement, 'bookmarks:view-all'

        waitsFor ->
          workspaceElement.querySelector('.bookmarks-view')

        runs ->
          workspaceElement.querySelector('.bookmark').click()

        waitsFor ->
          editor.getCursorBufferPosition().isEqual([8, 0])

        runs ->
          expect(atomium.workspace.getActiveTextEditor()).toEqual editor

      it "searches for the bookmark among all panes and editors", ->
        editor.setCursorBufferPosition([8])
        atomium.commands.dispatch editorElement, 'bookmarks:toggle-bookmark'
        editor.setCursorBufferPosition([0])

        atomium.workspace.paneForItem(editor2).activateItem(editor2)
        pane1 = atomium.workspace.getActivePane()
        pane1.splitRight()
        expect(atomium.workspace.getActivePane()).not.toEqual pane1

        atomium.commands.dispatch workspaceElement, 'bookmarks:view-all'
        bookmarkElement = null

        waitsFor ->
          bookmarkElement = workspaceElement.querySelector('.bookmarks-view .bookmark')

        runs ->
          atomium.commands.dispatch bookmarkElement, 'core:confirm'

        waitsFor ->
          atomium.workspace.getActivePane() is pane1

        runs ->
          expect(atomium.workspace.getActiveTextEditor()).toEqual editor
          expect(editor.getCursorBufferPosition()).toEqual [8, 0]

  describe "serializing/deserializing bookmarks", ->
    [editor2, editorElement2] = []

    beforeEach ->
      waitsForPromise ->
        atomium.workspace.open('sample.coffee').then (e) ->
          editor2 = e
          editorElement2 = atomium.views.getView(editor2)

    it "restores bookmarks on all the previously open editors", ->
      editor.setCursorScreenPosition([1, 2])
      atomium.commands.dispatch editorElement, 'bookmarks:toggle-bookmark'
      editor2.setCursorScreenPosition([4, 5])
      atomium.commands.dispatch editorElement2, 'bookmarks:toggle-bookmark'

      expect(bookmarkedRangesForEditor(editor)).toEqual [[[1, 2], [1, 2]]]
      expect(bookmarkedRangesForEditor(editor2)).toEqual [[[4, 5], [4, 5]]]

      state = bookmarks.serialize()
      bookmarks.deactivate()
      atomium.commands.dispatch editorElement, 'bookmarks:toggle-bookmark'
      atomium.commands.dispatch editorElement2, 'bookmarks:toggle-bookmark'

      # toggling the bookmark has no effect when the package is deactivated.
      expect(bookmarkedRangesForEditor(editor)).toEqual []
      expect(bookmarkedRangesForEditor(editor2)).toEqual []

      bookmarks.activate(state)

      expect(bookmarkedRangesForEditor(editor)).toEqual [[[1, 2], [1, 2]]]
      expect(bookmarkedRangesForEditor(editor2)).toEqual [[[4, 5], [4, 5]]]

      atomium.commands.dispatch editorElement, 'bookmarks:toggle-bookmark'
      atomium.commands.dispatch editorElement2, 'bookmarks:toggle-bookmark'

      expect(bookmarkedRangesForEditor(editor)).toEqual []
      expect(bookmarkedRangesForEditor(editor2)).toEqual []

  describe "selecting bookmarks", ->
    it "doesnt die when no bookmarks", ->
      editor.setCursorBufferPosition([5, 10])

      atomium.commands.dispatch editorElement, 'bookmarks:select-to-next-bookmark'
      expect(editor.getLastCursor().getBufferPosition()).toEqual [5, 10]
      expect(atomium.beep.callCount).toBe 1

      atomium.commands.dispatch editorElement, 'bookmarks:select-to-previous-bookmark'
      expect(editor.getLastCursor().getBufferPosition()).toEqual [5, 10]
      expect(atomium.beep.callCount).toBe 2

    describe "with one bookmark", ->
      beforeEach ->
        editor.setCursorBufferPosition([2, 0])
        atomium.commands.dispatch editorElement, 'bookmarks:toggle-bookmark'

      it "select-to-next-bookmark selects to the right place", ->
        editor.setCursorBufferPosition([0, 0])

        atomium.commands.dispatch editorElement, 'bookmarks:select-to-next-bookmark'
        expect(editor.getSelectedBufferRange()).toEqual([[0, 0], [2, 0]])

      it "select-to-next-bookmark selects to the only bookmark", ->
        editor.setCursorBufferPosition([4, 0])

        atomium.commands.dispatch editorElement, 'bookmarks:select-to-next-bookmark'
        expect(editor.getSelectedBufferRange()).toEqual([[4, 0], [2, 0]])

      it "select-to-previous-bookmark selects to the right place", ->
        editor.setCursorBufferPosition([4, 0])

        atomium.commands.dispatch editorElement, 'bookmarks:select-to-previous-bookmark'
        expect(editor.getSelectedBufferRange()).toEqual([[4, 0], [2, 0]])

      it "select-to-previous-bookmark selects to the only bookmark", ->
        editor.setCursorBufferPosition([0, 0])

        atomium.commands.dispatch editorElement, 'bookmarks:select-to-previous-bookmark'
        expect(editor.getSelectedBufferRange()).toEqual([[0, 0], [2, 0]])
