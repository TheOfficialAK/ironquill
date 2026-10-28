/* Small words (found by the Audit & Logic Policing Engine, 28 Oct: "into the The Quiet Bells"). Many names already
   begin with "The" (a third of the sites, relics, unique items, some rival guilds); "the" before them must not double. */
export const the = n => /^the /i.test(String(n)) ? 'the ' + String(n).slice(4) : 'the ' + n;
export const The = n => 'T' + the(n).slice(1);
