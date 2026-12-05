// Atomium does not collect usage statistics. The finder views still call these
// methods, which intentionally do nothing.
module.exports = class ReporterProxy {
  sendCrawlEvent () {}

  sendFilterEvent () {}

  incrementCounter () {}
}
