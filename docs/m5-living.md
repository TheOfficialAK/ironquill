# Ironquill M5 Living World: what is built so far (27 Oct 2026, build iq-m5-001)

The spec is in `m5-living-spec.md`, approved with the user's changes.

## Step 1: rivals, done (`sim/rivals.js`)
- **The rival guilds:**
  - The realm starts with 34–41 rivals: many young, some veterans, a few famous.
  - Each has a name, a banner (two colours and a charge), a leader, a style (raider, trader, builder or glory), a home node and real heroes with levels.
  - They also carry gold, renown, a rank, boss knowledge, online hours (9 a day) and a standing with the guild (Nemesis to Ally).
- **Every in-game hour** (`rivalsHour`, from `main.advance`):
  - Online rivals may start a contract: a site their level and rank allow, and one of its entrances.
  - The trip takes travel there, the dungeon, and travel back. Their parties walk the realm roads under their own banner colours.
  - At the end of a trip: the odds come from level against the site and boss knowledge, with a penalty for long dungeons.
  - XP follows the guild's curve; gold and renown follow the site.
  - A Deathmark loss can kill one or two heroes.
  - Each clear marks the entrance "cleared by X" for 2 days.
  - Ranks go up by renown and the best grade cleared.
- **Every in-game day:**
  - wages are paid, recruits hired, and now and then a hero walks out;
  - guilds collapse when they have had too few heroes for 3 days, are deep in debt, or keep failing for 12+ days;
  - weak guilds may merge into a stronger one;
  - new guilds found: fresh, or splitting off a big guild.
- **The population:** the soft limit drifts with a slow wave and the Cult threat, so the count fluctuates. Over 240 simulated days it moved 38 → 46, with 8 disbanded and about 14 founded.
- **Entrances:** each site has 3–6 entrances, each its own dungeon (seed, level offset −1 to +2, record). The Steward picks one nobody has cleared lately. The site card lists them.
- **Meeting inside:** sharing an entrance with a rival party that is in the dungeon gives one of three encounters:
  - **help:** bosses are 15% weaker, and the rival takes 25% of the gold on a win;
  - **race:** they take 15% of the gold;
  - **rescue:** clearing the dungeon gives renown and a big standing gain.
- **Leaderboard:** tap RANK on the realm card. It lists every living guild by renown, with banner, rank and level, and colours friendly or hostile guilds.

## Step 2: the wall and requests, done
- **The wall:** the guild board's second tab. Rivals post in player style (lowercase, short forms, the odd typo).
  - Posts come from what really happened (clears, losses) and from hourly chatter: looking for group, trading, gossip, and remarks to Ironquill, warm or hostile by standing.
- **Requests:** a rival now and then asks for something, one open at a time, with a 6-hour timer:
  - lend a hero for a day (gold and a favour);
  - a sealed chest for gold (a random item);
  - a tip (a site counts as richer);
  - a truce.

  A chip on the realm screen opens it. Ignored, the Charter answers when the timer runs out.

## Next
1. **Treasure room, guards and raid defence:** Vault tiers 1–5, guard duty and wages, raids by raider and nemesis rivals using the plan's loss rules.
2. **Monster builder:** open-ended parts for each floor, an encounter director, named monsters that remember, the Bestiary.
3. **Forge crafting.**
4. **The Ashen Cult threat and the three noble houses.**
5. **The balance harness** for the whole realm over 60 days.
