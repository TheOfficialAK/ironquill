const { spawn, execSync } = require('child_process');
const port = process.argv[2] || 8765;
const burn = spawn('node', ['-e', 'for(;;){}']);      // a busy core, like a shard's other worker
const run = () => new Promise(r => { const c = spawn('node', ['tools/startcold.cjs', port], {stdio: 'inherit'}); c.on('exit', r); });
Promise.all([run(), run()]).then(c => { burn.kill(); console.log('exit', c.join()); process.exit(0); });
