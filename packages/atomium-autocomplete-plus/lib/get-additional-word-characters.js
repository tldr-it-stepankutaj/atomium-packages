const POSSIBLE_WORD_CHARACTERS = '/\\()"\':,.;<>~!@#$%^&*|+=[]{}`?_-…'.split('')

module.exports =
function getAdditionalWordCharacters (scopeDescriptor) {
  const nonWordCharacters = atomium.config.get('editor.nonWordCharacters', {scope: scopeDescriptor})
  let result = atomium.config.get('atomium-autocomplete-plus.extraWordCharacters', {scope: scopeDescriptor})
  POSSIBLE_WORD_CHARACTERS.forEach(character => {
    if (!nonWordCharacters.includes(character)) {
      result += character
    }
  })
  return result
}
