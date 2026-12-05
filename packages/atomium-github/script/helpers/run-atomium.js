const {spawn} = require('child_process');

function atomiumProcess(env, ...args) {
  const atomiumBinPath = process.env.ATOMIUM_SCRIPT_PATH || 'atomium';
  const atomiumEnv = {...process.env, ...env};
  const isWindows = process.platform === 'win32';

  return new Promise((resolve, reject) => {
    let settled = false;

    const child = spawn(atomiumBinPath, args, {
      env: atomiumEnv,
      stdio: 'inherit',
      shell: isWindows,
      windowsHide: true,
    });

    child.on('error', err => {
      if (!settled) {
        settled = true;
        reject(err);
      } else {
        // eslint-disable-next-line no-console
        console.error(`Unexpected subprocess error:\n${err.stack}`);
      }
    });

    child.on('exit', (code, signal) => {
      if (!settled) {
        settled = true;
        resolve({code, signal});
      }
    });
  });
}

async function runAtomium(...args) {
  try {
    const {code, signal} = await atomiumProcess(...args);
    if (signal) {
      // eslint-disable-next-line no-console
      console.log(`Atomium process killed with signal ${signal}.`);
    }
    process.exit(code !== null ? code : 1);
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error(err.stack);
    process.exit(1);
  }
}

module.exports = {
  atomiumProcess,
  runAtomium,
};
