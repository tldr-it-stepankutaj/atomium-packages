const fs = require('fs-plus')
const {Task} = require('atomium')

module.exports = {
  startTask (callback, metricsReporter) {
    const results = []
    const taskPath = require.resolve('./load-paths-handler')
    const followSymlinks = atomium.config.get('core.followSymlinks')
    let ignoredNames = atomium.config.get('atomium-fuzzy-finder.ignoredNames') || []
    ignoredNames = ignoredNames.concat(atomium.config.get('core.ignoredNames') || [])
    const ignoreVcsIgnores = atomium.config.get('core.excludeVcsIgnoredPaths')
    const projectPaths = atomium.project.getPaths().map((path) => fs.realpathSync(path))
    const useRipGrep = atomium.config.get('atomium-fuzzy-finder.useRipGrep')

    const startTime = performance.now()

    const task = Task.once(
      taskPath,
      projectPaths,
      followSymlinks,
      ignoreVcsIgnores,
      ignoredNames,
      useRipGrep,
      () => {
        callback(results)

        const duration = Math.round(performance.now() - startTime)
        const numFiles = results.length
        const crawlerType = useRipGrep ? 'ripgrep' : 'fs'

        metricsReporter.sendCrawlEvent(duration, numFiles, crawlerType)
      }
    )

    task.on('load-paths:paths-found',
      (paths) => {
        paths = paths || []
        results.push(...paths)
      }
    )

    return task
  }
}
