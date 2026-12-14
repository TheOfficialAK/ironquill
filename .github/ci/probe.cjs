const { execSync } = require('child_process'), port = process.argv[2] || '8765';
for (const s of [`RAIDN=52 RAIDERS=14 PROFILE=1 SCENES='raid' node tools/sceneframe.cjs PORT 2>&1 | grep -vE '^\\s*$' | grep -vE '^\\s+[0-9]+x ' | tail -30`])
  try { execSync(s.replace(/PORT/, port), {stdio: 'inherit', timeout: 3400000}); } catch (e) { console.log('@@EXIT', e.status); }
