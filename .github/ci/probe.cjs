const { execSync } = require('child_process');
console.log('==== probe-t407-a: release failures on work-407towns ====');
const C = ["a long watch holds its memory, then plays offline (iq-m5-325)", "busy scenes' frames", "the places' frames, rain, snow and night", "every town's frames, the north"];
for (const c of C) try { console.log('#### ' + c); execSync(`node tools/checks.mjs --tier=full --no-cache --workers=1 --checks "${c}" 2>&1 | grep -vE 'WARN|^\\s*$' | tail -25`, {stdio: 'inherit', timeout: 3400000}); } catch (e) { console.log('@@EXIT', e.status); }
