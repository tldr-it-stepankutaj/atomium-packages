exports.activate = function() {
  if (!atomium.grammars.addInjectionPoint) return

  atomium.grammars.addInjectionPoint('source.ruby', {
    type: 'heredoc_body',
    language (node) { return node.lastChild.text },
    content (node) { return node }
  })

  atomium.grammars.addInjectionPoint('source.ruby', {
    type: 'regex',
    language () { return 'regex' },
    content (node) { return node }
  })
}
