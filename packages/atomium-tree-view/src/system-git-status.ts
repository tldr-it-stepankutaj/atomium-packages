// @ts-nocheck
const {Emitter} = require('atomium')
const {execFile} = require('child_process')
const path = require('path')

class SystemGitStatus {
  constructor () {
    this.emitter = new Emitter()
    this.statusesByRoot = new Map()
    this.roots = []
    this.refreshing = false
    this.updateRoots()
    this.timer = setInterval(() => this.refresh(), 3000)
    window.addEventListener('focus', this.onFocus = () => this.refresh())
    this.projectSubscription = atomium.project.onDidChangePaths(() => this.updateRoots())
  }

  updateRoots () {
    this.roots = atomium.project.getPaths().slice()
    this.refresh()
  }

  onDidChange (callback) {
    return this.emitter.on('did-change', callback)
  }

  statusForPath (filePath) {
    for (const projectRoot of this.roots) {
      if (filePath !== projectRoot && !filePath.startsWith(projectRoot + path.sep)) continue
      const root = this.rootForProjectPath(projectRoot)
      const statuses = this.statusesByRoot.get(root)
      if (!statuses) return undefined
      const relativePath = path.relative(root, filePath).split(path.sep).join('/')
      if (!relativePath && statuses.size) return statuses.values().next().value === 'added' ? 'added' : 'modified'
      if (statuses.has(relativePath)) return statuses.get(relativePath)
      for (const [changedPath, status] of statuses) {
        if (changedPath.startsWith(`${relativePath}/`)) return status === 'added' ? 'added' : 'modified'
      }
      return null
    }
    return null
  }

  rootForProjectPath (projectRoot) {
    for (const root of this.statusesByRoot.keys()) {
      if (projectRoot === root || projectRoot.startsWith(root + path.sep)) return root
    }
    return projectRoot
  }

  async refresh () {
    if (this.refreshing) return
    this.refreshing = true
    try {
      const next = new Map()
      for (const projectRoot of this.roots) {
        const gitRoot = await this.run(projectRoot, ['rev-parse', '--show-toplevel'])
        if (!gitRoot) continue
        const output = await this.run(gitRoot, ['status', '--porcelain=v1', '-z', '--untracked-files=all', '--no-renames'])
        const statuses = new Map()
        for (const record of output.split('\0')) {
          if (record.length < 4) continue
          const x = record[0]
          const y = record[1]
          const relativePath = record.slice(3).split(path.sep).join('/')
          statuses.set(relativePath, (x === 'A' || x === '?' || y === '?') ? 'added' : 'modified')
        }
        next.set(gitRoot, statuses)
      }
      this.statusesByRoot = next
      this.emitter.emit('did-change')
    } finally {
      this.refreshing = false
    }
  }

  run (cwd, args) {
    return new Promise(resolve => {
      execFile('git', args, {cwd, encoding: 'utf8', maxBuffer: 8 * 1024 * 1024}, (error, stdout) => resolve(error ? null : stdout.trimEnd()))
    })
  }

  dispose () {
    clearInterval(this.timer)
    window.removeEventListener('focus', this.onFocus)
    this.projectSubscription?.dispose()
    this.emitter.dispose()
  }
}

let instance = null
module.exports = function getSystemGitStatus () {
  if (!instance) instance = new SystemGitStatus()
  return instance
}
