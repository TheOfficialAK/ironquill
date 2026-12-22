// probe (420, music volume): peaks of a loud fight on the recorded instruments (removed before the build)
console.log(require('child_process').spawnSync('node', ['.github/ci/peak.cjs', process.argv[2]], {encoding: 'utf8', timeout: 600000}).output.join('\n'));
