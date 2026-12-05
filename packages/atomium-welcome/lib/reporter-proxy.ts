// @ts-nocheck
/** @babel */

// Atomium does not collect usage statistics. The welcome views still call
// `sendEvent`, which intentionally does nothing.
export default class ReporterProxy {
  sendEvent() {}
}
