# Recorded instruments: sources and licences

The music's recorded instruments (assets/audio/, built by tools/audio/makekit.py from tools/audio/pick.json) are short
notes taken from two sample libraries, both released under **CC0 1.0 Universal** (public domain dedication): free to
use, change and sell in a commercial game, with no credit required. Credit is given here anyway.

| Library | Source | Licence (checked 14 Dec 2026) | Used for |
|---|---|---|---|
| VCSL (Versilian Community Sample Library), Versilian Studios / Sam Gossner | https://github.com/sgossner/VCSL | CC0 1.0 (the repository's LICENSE file) | alto and soprano recorder, folk harp, strumstick (the lute), bowed psaltery plucked (the dulcimer), Renaissance organ 8', tubular bells, hand chimes, gong, anvil, frame drum, rope-tension snare (the tabor), timpani |
| VSCO 2 Community Edition, Versilian Studios | https://github.com/sgossner/VSCO-2-CE (and https://versilian-studios.com/vsco-community/) | CC0 1.0 (the repository's LICENSE file; the Versilian page: "Creative Commons 0 (i.e. public domain)") | flute, solo violin (the fiddle), viola section (the viol), cello section, oboe (the shawm), French horn, strings' spiccato |

How the files were made: each source WAV cut to one note, its leading silence removed, made mono at 32 kHz, its level
matched within its instrument, faded (plucked and struck) or given a crossfaded sound loop (held), then encoded as
mono MP3 at 64 kb/s. Note names in the libraries mostly call middle C "C3", so the kit's pitches are an octave above
the file names (checked by pitch analysis of every note; see OCT in makekit.py).

The tunes themselves (src/audio/tunes.js: every place's tune and the guild's theme) are written for Ironquill.
