import GithubPackage from './github-package';

let pack;
const entry = {
  initialize() {
    pack = new GithubPackage({
      workspace: atomium.workspace,
      project: atomium.project,
      commands: atomium.commands,
      notificationManager: atomium.notifications,
      tooltips: atomium.tooltips,
      styles: atomium.styles,
      keymaps: atomium.keymaps,
      grammars: atomium.grammars,
      config: atomium.config,
      deserializers: atomium.deserializers,

      confirm: atomium.confirm.bind(atomium),
      getLoadSettings: atomium.getLoadSettings.bind(atomium),
      currentWindow: atomium.getCurrentWindow(),

      configDirPath: atomium.getConfigDirPath(),
    });
  },
};

module.exports = new Proxy(entry, {
  get(target, name) {
    if (pack && Reflect.has(pack, name)) {
      let item = pack[name];
      if (typeof item === 'function') {
        item = item.bind(pack);
      }
      return item;
    } else {
      return target[name];
    }
  },
});
