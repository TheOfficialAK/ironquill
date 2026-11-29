// The Karrowdeep pilot with a Company of six and a party without founders (iq-m5-353, the owned fault of iq-m5-334): does
// it end at Cinderhold, how many times beaten. node tools/epicsix353.mjs [n=6] [founders=1]
import { play } from './epicplay.mjs';
const n = +(process.argv[2] || 6), founders = process.argv[3] !== '0';
const R = await play({id: 'karrow', seed: +(process.argv[4] || 4100), n, founders: founders ? undefined : false}), x = R.rec;
console.log(`n ${n} founders ${founders}: done ${x.done}, end ${x.end}, beaten ${x.wipes}, deeps ${x.deeps}, faults ${JSON.stringify(x.faults).slice(0, 500)}`);
