// Atomium does not collect usage statistics. The results model still calls
// `sendSearchEvent`, which intentionally does nothing.
module.exports = class ReporterProxy {
  sendSearchEvent () {}
}
