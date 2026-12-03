/* Parser tests. Open tests/index.html through a local server (see CLAUDE.md); results render on the page. */
(async function () {
  "use strict";
  const RS = window.ReplayStats;
  const results = [];
  const check = (name, ok, detail = "") => results.push({ name, ok, detail });
  // compare plain objects regardless of key order
  const canon = (v) => (v && typeof v === "object" && !Array.isArray(v))
    ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, canon(v[k])])) : v;
  const same = (a, b) => JSON.stringify(canon(a)) === JSON.stringify(canon(b));

  // ---- real replays: kills hand-counted from each log (direct, passive, deaths per brought Pokemon) ----
  const REAL = {
    "gen9championsvgc2026regmb-2691886643": { rows: 12, winner: "Fayz Sharpie", mons: {
      "Fayz Sharpie|Charizard": [3, 0, 0], "Fayz Sharpie|Scrafty": [0, 0, 0],
      "Fayz Sharpie|Cofagrigus": [1, 0, 1], "Fayz Sharpie|Mamoswine": [0, 0, 1],
      "Ryan Regirocks|Dragonite": [0, 0, 1], "Ryan Regirocks|Archaludon": [1, 0, 1],
      "Ryan Regirocks|Scizor": [1, 0, 1], "Ryan Regirocks|Overqwil": [0, 0, 1] } },
    "gen9championsvgc2026regmb-2691890620": { rows: 12, winner: "Fayz Sharpie", mons: {
      "Fayz Sharpie|Charizard": [0, 0, 1], "Fayz Sharpie|Raichu": [0, 0, 0],
      "Fayz Sharpie|Scrafty": [3, 0, 0], "Fayz Sharpie|Cofagrigus": [1, 0, 1],
      "Ryan Regirocks|Dragonite": [1, 0, 1], "Ryan Regirocks|Archaludon": [1, 0, 1],
      "Ryan Regirocks|Scizor": [0, 0, 1], "Ryan Regirocks|Rhyperior": [0, 0, 1] } },
    "gen9championsvgc2026regmb-2688661099": { rows: 12, winner: "soupy36", mons: {
      "soupy36|Gyarados": [2, 0, 0], "soupy36|Liepard": [0, 0, 1],
      "soupy36|Basculegion": [1, 0, 0], "soupy36|Rotom-Fan": [1, 0, 0],
      "kirbyhat5|Lycanroc-Dusk": [1, 0, 1], "kirbyhat5|Gardevoir": [0, 0, 1],
      "kirbyhat5|Garchomp": [0, 0, 1], "kirbyhat5|Empoleon": [0, 0, 1] } },
    // Spicy Spray burn KOs Mawile after Scovillain has fainted -> passive kill for Scovillain
    "gen9championsvgc2026regmbbo3-2685575238": { rows: 12, winner: "Tijerben000", mons: {
      "Tijerben000|Mawile": [3, 0, 1], "Tijerben000|Rotom-Wash": [1, 0, 0],
      "Tijerben000|Starmie": [0, 0, 0], "Tijerben000|Typhlosion-Hisui": [0, 0, 1],
      "Liebynight01|Milotic": [1, 0, 1], "Liebynight01|Scovillain": [0, 1, 1],
      "Liebynight01|Farigiraf": [0, 0, 1], "Liebynight01|Hatterene": [0, 0, 1] } },
    // singles, no team preview; Dondozo's Wave Crash recoil -> passive kill for Galvantula
    "gen9randombattle-2704944065": { rows: 10, winner: "Stolemyusername", mons: {
      "Stolemyusername|Pelipper": [4, 0, 0], "Stolemyusername|Dunsparce": [1, 0, 0],
      // Dondozo's recoil KO: no kill since 2026-10-27 (was Galvantula's passive kill as the last attacker)
      "Stolemyusername|Galvantula": [0, 0, 1], "Stolemyusername|Blissey": [0, 0, 0],
      "Blattur|Dondozo": [1, 0, 1], "Blattur|Glimmora": [0, 0, 1], "Blattur|Gouging Fire": [0, 0, 1],
      "Blattur|Iron Jugulis": [0, 0, 1], "Blattur|Moltres-Galar": [0, 0, 1], "Blattur|Zekrom": [0, 0, 1] } },
    // Nat Dex (the league's format); 7-hit Population Bomb KOs, then p1 loses to the timer
    "gen9nationaldex-2705121899": { rows: 12, winner: "Ezclapperez132", mons: {
      "stringcheezus1710|Ninetales": [0, 0, 1], "stringcheezus1710|Venusaur": [0, 0, 1],
      "stringcheezus1710|Dragonite": [0, 0, 0], "Ezclapperez132|Maushold": [2, 0, 0] } },
    // Nat Dex with Illusion: Zoroark-Hisui leads disguised as Gardevoir and is KO'd by Primarina;
    // the real Gardevoir comes in later. Volcarona's Flame Body burn KOs Primarina (passive).
    "gen9nationaldex-2705111047": { rows: 12, winner: "jinrachi", mons: {
      "jinrachi|Zoroark-Hisui": [0, 0, 1], "jinrachi|Volcarona": [1, 1, 1], "jinrachi|Gardevoir": [0, 0, 1],
      "jinrachi|Garchomp": [0, 0, 1], "jinrachi|Mamoswine": [1, 0, 1], "jinrachi|Kingambit": [3, 0, 0],
      "flomarV2|Primarina": [3, 0, 1], "flomarV2|Exeggutor": [1, 1, 1], "flomarV2|Amoonguss": [0, 0, 1],
      "flomarV2|Excadrill": [0, 0, 1], "flomarV2|Sableye": [0, 0, 1], "flomarV2|Weavile": [0, 0, 1] } },
  };

  for (const [id, exp] of Object.entries(REAL)) {
    let replay;
    try {
      replay = await (await fetch(`fixtures/${id}.json`)).json();
    } catch (e) {
      check(`${id}: load fixture`, false, String(e));
      continue;
    }
    const rows = RS.gameRows(replay);
    check(`${id}: row count`, rows.length === exp.rows, `got ${rows.length}, expected ${exp.rows}`);
    const got = {};
    for (const r of rows) if (r.mon_key) got[`${r.player}|${r.pokemon}`] = [r.direct_kills, r.passive_kills, r.deaths];
    check(`${id}: kills/deaths per Pokémon`, same(got, exp.mons),
      `expected ${JSON.stringify(exp.mons)}\ngot      ${JSON.stringify(got)}`);
    const winners = [...new Set(rows.filter((r) => r.won).map((r) => r.player))];
    check(`${id}: winner`, same(winners, [exp.winner]), `got ${winners}`);
  }

  // ---- damage in % of max HP, hand-counted from the logs: [dealt, taken] per Pokemon that came in ----
  const DAMAGE = {
    // Population Bomb 7 hits: only the HP left counts (Ninetales 100, Venusaur 91); Venusaur's
    // Life Orb 9% is taken with no dealer
    "gen9nationaldex-2705121899": {
      "stringcheezus1710|Ninetales": [0, 100], "stringcheezus1710|Venusaur": [89, 100],
      "stringcheezus1710|Dragonite": [0, 0], "Ezclapperez132|Maushold": [191, 89] },
    // Illusion: Zoroark's Shadow Ball (40) and the 100 it took move to Zoroark-Hisui. Volcarona's
    // Flame Body burn on Primarina (6+6+2) and Garchomp's rocks/spikes count as theirs; Exeggutor's
    // Toxic on Mamoswine (6+12+18). Healing (Sitrus, Regenerator, Giga Drain) raises the baseline.
    "gen9nationaldex-2705111047": {
      "jinrachi|Zoroark-Hisui": [40, 100], "jinrachi|Gardevoir": [52, 100], "jinrachi|Volcarona": [148, 100],
      "jinrachi|Garchomp": [134, 100], "jinrachi|Mamoswine": [245, 100], "jinrachi|Kingambit": [98, 31],
      "flomarV2|Amoonguss": [64, 167], "flomarV2|Primarina": [300, 100], "flomarV2|Excadrill": [0, 100],
      "flomarV2|Exeggutor": [136, 150], "flomarV2|Sableye": [0, 100], "flomarV2|Weavile": [31, 100] },
  };
  for (const [id, exp] of Object.entries(DAMAGE)) {
    const rows = RS.gameRows(await (await fetch(`fixtures/${id}.json`)).json());
    const got = {};
    for (const r of rows) if (r.mon_key) got[`${r.player}|${r.pokemon}`] = [r.damage_dealt_pct, r.damage_taken_pct];
    check(`${id}: damage dealt/taken %`, same(got, exp), `expected ${JSON.stringify(exp)}\ngot      ${JSON.stringify(got)}`);
  }

  // Disguise bust (1/8 HP, '[from] pokemon: Mimikyu-Busted') goes to the attacker that broke it
  {
    const b = RS.parseBattle((await (await fetch("fixtures/gen9nationaldex-2705117998.json")).json()).log);
    const onMimi = b.hits.filter(([, t]) => t === "p1: Mimikyu");
    check("disguise bust: 12% credited to Dragonite", onMimi.some((h) => same(h.slice(0, 3), ["p2: Dragonite", "p1: Mimikyu", 12])),
      JSON.stringify(onMimi));
  }

  // per-move uses, damage, KOs (counted by hand from the log); the parts add up to Dealt %
  {
    const rows = RS.gameRows(await (await fetch("fixtures/gen9nationaldex-2705117998.json")).json());
    const moves = (sp) => Object.fromEntries(rows.find((r) => r.pokemon === sp).move_stats
      .map((m) => [m.move, [m.uses, m.kos, m.z ? "Z" : ""]]));
    check("moves: Volcarona Quiver Dance 1, Flamethrower 1 + KO, Bug Buzz 1 + KO", same(moves("Volcarona"),
      { Flamethrower: [1, 1, ""], "Bug Buzz": [1, 1, ""], "Quiver Dance": [1, 0, ""] }), JSON.stringify(moves("Volcarona")));
    const chomp = moves("Garchomp");
    check("moves: Garchomp Earthquake KO, Stealth Rock no damage, Rough Skin / Rocky Helmet as named sources",
      same(chomp.Earthquake, [1, 1, ""]) && same(chomp["Stealth Rock"], [1, 0, ""]) && same(chomp["Rough Skin (ability)"], [0, 0, ""]) &&
      same(chomp["Rocky Helmet (item)"], [0, 0, ""]) && !("" in chomp), JSON.stringify(chomp));
    check("moves: Kyurem's Tectonic Rage is a Z-move", same(moves("Kyurem")["Tectonic Rage"], [1, 0, "Z"]),
      JSON.stringify(moves("Kyurem")));
    const off = rows.filter((r) => r.brought && Math.abs(r.move_stats.reduce((t, m) => t + m.dealt_pct, 0) - r.damage_dealt_pct) > 0.05 ||
      r.move_stats.reduce((t, m) => t + m.kos, 0) !== r.kills).map((r) => r.pokemon);
    check("moves: per-move damage and KOs add up to Dealt % and Kills", off.length === 0, JSON.stringify(off));
    const koOff = rows.filter((r) => (r.kos_dealt || []).length !== r.kills).map((r) => r.pokemon);
    check("kos_dealt: one victim per kill", koOff.length === 0, JSON.stringify(koOff));
    const pairs = window.League.koPairs(rows);
    check("koPairs: every kill finds its victim, a Pokémon that fainted", pairs.length === rows.reduce((t, r) => t + r.kills, 0) &&
      pairs.length > 0 && pairs.every((p) => p.victim.deaths > 0), JSON.stringify(pairs.map((p) => [p.killer.pokemon, p.victim.pokemon])));
  }
  {
    // sets: a week's games between the same two players, names matched loosely, other weeks / pairs apart
    const g = (id, week, players, winner) => ({ id, week, players, winner });
    const games = [g("a", "Week 1", ["Fayz", "Kirbyhat"], "Fayz"), g("b", "Week 1", ["kirbyhat", "Fayz"], "kirbyhat"),
      g("c", "Week 1", ["Fayz", "Kirbyhat"], "Fayz"), g("d", "Week 1", ["Leaf", "Soop"], "Soop"), g("e", "Week 2", ["Fayz", "Kirbyhat"], "")];
    const sets = window.League.sets(games, undefined, 3);
    const s1 = sets.find((s) => s.games.length === 3);
    check("sets (best of 3): one set per week and pair, games in order, score and winner", sets.length === 3 && s1 &&
      s1.games.map((x) => x.id).join() === "a,b,c" && same(s1.wins, [2, 1]) && s1.winner === "Fayz" && !s1.unclear &&
      sets.find((s) => s.week === "Week 2").winner === "", JSON.stringify(sets.map((s) => [s.key, s.wins, s.winner])));
    check("sets: no best_of, so each unlabelled game stands alone", window.League.sets(games).length === 5);
    // two sets in one week: guessed as one, flagged (a game after Fayz had won 2); labels split them
    const two = [g("a", "W1", ["Fayz", "Leaf"], "Fayz"), g("b", "W1", ["Fayz", "Leaf"], "Fayz"), g("c", "W1", ["Fayz", "Leaf"], "Leaf")];
    const guessed = window.League.sets(two, undefined, 3);
    const labelled = window.League.sets(two.map((x, i) => ({ ...x, set: i < 2 ? "first" : "second" })), undefined, 3);
    check("sets: a group that can't be one set is unclear; set labels win", guessed.length === 1 && guessed[0].unclear &&
      labelled.length === 2 && labelled.every((s) => !s.unclear) && same(labelled[0].wins, [2, 0]),
      JSON.stringify([guessed.map((s) => s.unclear), labelled.map((s) => s.wins)]));
  }
  {
    // set slots: saved games fill the numbers the missing games (no replay) leave free; their winners count
    const g = (id, winner) => ({ id, winner });
    const slots = (s) => window.League.setSlots(s, 3);
    const a = slots({ players: ["Fayz", "Kirbyhat"], games: [g("x", "kirbyhat")], missing: [{ game: 1, winner: "Fayz" }, { game: 3, winner: "FAYZ" }] });
    check("setSlots: missing games at their number, saved ones in the gaps, all winners in the score",
      a.slots.map((sl) => (sl.game ? sl.game.id : sl.kind)).join() === "missing,x,missing" && same(a.score.wins, [2, 1]) &&
      a.score.winner === "Fayz" && a.unknown === 0 && a.played === 3 && !a.unknownSet, JSON.stringify(a));
    const b = slots({ players: ["Fayz", "Leaf"], games: [g("x", "Leaf"), g("y", "Leaf")] });
    check("setSlots: a 2–0 has a third slot, not played", b.slots.map((sl) => sl.kind || "game").join() === "game,game,unplayed" &&
      b.score.winner === "Leaf" && b.played === 2, JSON.stringify(b.slots));
    // Pinecord: no best_of, playoff_best_of 3; a labelled playoff set (or one with games with no replay) is a best of 3
    const pin = { best_of: 0, playoff_best_of: 3 }, bo = (s, lg = pin) => window.League.setBestOf(s, lg);
    const sf = window.League.sets([{ id: "p", week: "Semifinals", players: ["Peter", "Jake"], winner: "Peter", set: "SF" },
      { id: "q", week: "Semifinals", players: ["Jake", "Peter"], winner: "Peter", set: "SF" }])[0];
    check("setBestOf: a labelled playoff set is a best of 3 (three slots for a 2–0); regular weeks, unlabelled games and " +
      "leagues without playoff_best_of aren't; best_of wins",
      bo(sf) === 3 && slots(sf).slots.length === 3 && bo({ week: "Week 3", labelled: true }) === 0 &&
      bo({ week: "Finals", labelled: false }) === 0 && bo({ week: "Finals", missing: [{}] }) === 3 &&
      bo(sf, {}) === 0 && bo({ week: "Week 3" }, { best_of: 3 }) === 3, JSON.stringify(sf));
    const c = slots({ players: ["Dox", "Leaf"], games: [], missing: [{ game: null, winner: null }] });
    check("setSlots: a set with no replay and no game number: every slot missing, winners not known",
      c.unknownSet && c.slots.length === 3 && c.slots.every((sl) => sl.kind === "missing") && c.unknown === 3 && c.score.winner === "",
      JSON.stringify(c));
    const d = slots({ players: ["Dox", "Leaf"], games: [g("x", "Leaf")], missing: [{ game: null, winner: "leaf" }] });
    check("setSlots: a missing game with no number still counts its known winner",
      d.slots[0].game && d.slots[1].kind === "missing" && d.slots[1].winner === "leaf" && same(d.score.wins, [0, 2]) &&
      d.score.winner === "Leaf", JSON.stringify(d));
  }
  {
    // standings (playoff seeding builds on them): a league that plays sets, then one that counts games
    const rows = (kills, deaths) => [{ kills, deaths }];
    const pl = (name, setWins, setLosses, wins, losses, kd = [0, 0]) =>
      ({ key: name.toLowerCase(), name, setWins, setLosses, wins, losses, rows: rows(...kd) });
    const set = (p1, p2, winner) => ({ players: [p1, p2], winner });
    const order = (list, sets, bestOf = 3) => window.League.standings(list, sets, undefined, bestOf).map((p) => p.name).join();
    check("standings: sets won, then fewer sets lost, then game difference, then games won",
      order([pl("Dee", 2, 1, 5, 3), pl("Ann", 2, 0, 4, 1), pl("Bo", 2, 1, 4, 2), pl("Cy", 2, 1, 5, 4), pl("Eve", 3, 1, 6, 4)], []) ===
      "Eve,Ann,Dee,Bo,Cy");
    // Ann and Bo level on everything above: Bo beat Ann. Cy and Dee level, no set between them: KOs minus Pokémon lost.
    check("standings: head to head among the tied, then KOs minus Pokémon lost, then name",
      order([pl("Ann", 2, 1, 5, 3, [9, 9]), pl("Bo", 2, 1, 5, 3), pl("Cy", 1, 2, 3, 5, [5, 6]), pl("Dee", 1, 2, 3, 5, [7, 6]),
        pl("Fay", 0, 3, 1, 6), pl("Eli", 0, 3, 1, 6)],
        [set("Ann", "bo", "BO"), set("Cy", "Ann", "Ann"), set("Fay", "Eli", "")]) === "Bo,Ann,Dee,Cy,Eli,Fay");
    // three level players who beat each other once round: head to head can't split them, so KOs minus lost does
    check("standings: a head-to-head circle falls through to KOs minus Pokémon lost",
      order([pl("Ann", 2, 1, 4, 3, [8, 8]), pl("Bo", 2, 1, 4, 3, [8, 6]), pl("Cy", 2, 1, 4, 3, [8, 7]), pl("Dee", 2, 1, 5, 2)],
        [set("Ann", "Bo", "Ann"), set("Bo", "Cy", "Bo"), set("Cy", "Ann", "Cy"), set("Dee", "Ann", "Ann")]) === "Dee,Bo,Cy,Ann");
    // head to head counts only sets between the tied players: Ann's win over Dee (not tied) doesn't lift her over Bo
    check("standings: head to head counts only sets among the tied players",
      order([pl("Ann", 2, 1, 4, 3, [0, 1]), pl("Bo", 2, 1, 4, 3), pl("Dee", 0, 3, 1, 6)], [set("Ann", "Dee", "Ann")]) === "Bo,Ann,Dee");
    // set points (Super Champions: 2–0 = 3, 2–1 = 2, 1–2 = 1, 0–2 = 0)
    const SCALE = [3, 2, 1, 0], sp = (wins, winner) => window.League.setPoints({ players: ["Ann", "Bo"], wins, winner }, SCALE);
    check("set points: 2–0, 2–1, 1–2, 0–2; none while undecided",
      same([sp([2, 0], "Ann"), sp([2, 1], "Ann"), sp([1, 2], "Bo"), sp([0, 2], "Bo"), sp([1, 1], ""), sp([2, 0], "Ann").length],
        [[3, 0], [2, 1], [1, 2], [0, 3], [0, 0], 2]) && same(window.League.setPoints({ players: ["A", "B"], wins: [2, 0], winner: "A" }), [0, 0]),
      JSON.stringify([sp([2, 0], "Ann"), sp([2, 1], "Ann"), sp([1, 2], "Bo"), sp([0, 2], "Bo")]));
    // Ann won the most sets but has fewer points (6) than Bo and Cy (7); Bo and Cy level on points and sets: game difference
    const withPts = (p, points) => ({ ...p, points });
    const byPts = (list, sets) => window.League.standings(list, sets, undefined, 3, true).map((p) => p.name).join();
    check("standings by points: points first, then sets won and the rest",
      byPts([withPts(pl("Ann", 3, 0, 6, 3), 6), withPts(pl("Bo", 2, 1, 5, 2), 7), withPts(pl("Cy", 2, 1, 4, 3), 7)], []) === "Bo,Cy,Ann" &&
      order([withPts(pl("Ann", 3, 0, 6, 3), 6), withPts(pl("Bo", 2, 1, 5, 2), 7)], []) === "Ann,Bo",
      byPts([withPts(pl("Ann", 3, 0, 6, 3), 6), withPts(pl("Bo", 2, 1, 5, 2), 7), withPts(pl("Cy", 2, 1, 4, 3), 7)], []));
    check("standings (no sets): games won, then fewer lost, then KOs, then name",
      order([pl("Ann", 0, 0, 3, 2, [10, 0]), pl("Bo", 0, 0, 4, 3), pl("Cy", 0, 0, 3, 1), pl("Dee", 0, 0, 3, 2, [12, 0]), pl("Al", 0, 0, 3, 2, [10, 0])],
        [], 0) === "Bo,Cy,Dee,Al,Ann");
  }
  {
    const b = RS.parseBattle(`|player|p1|Alice|
|player|p2|Bob|
|switch|p1a: Burner|Sableye, L50|100/100
|switch|p2a: Victim|Garchomp, L50|100/100
|turn|1
|move|p1a: Burner|Leech Seed|p2a: Victim
|-start|p2a: Victim|move: Leech Seed
|turn|2
|-damage|p2a: Victim|88/100|[from] Leech Seed|[of] p1a: Burner
|move|p2a: Victim|Spikes|p1a: Burner
|-sidestart|p1: Alice|Spikes
|turn|3
|switch|p1a: Fresh|Garchomp, L50|100/100
|-damage|p1a: Fresh|88/100|[from] Spikes`);
    const seed = b.moves.get("p1: Burner").get("Leech Seed"), spikes = b.moves.get("p2: Victim").get("Spikes");
    check("moves: Leech Seed and Spikes damage go to the move", seed.dealt === 12 && seed.uses === 1 &&
      spikes.dealt === 12 && spikes.uses === 1, JSON.stringify([seed, spikes]));
  }

  // raw HP: % drop x the target's max HP. Only jinrachi has a sheet (max HP set by hand here).
  {
    const rows = RS.gameRows(await (await fetch("fixtures/gen9nationaldex-2705111047.json")).json());
    const MAX = { "Zoroark-Hisui": 314, Gardevoir: 340, Volcarona: 375, Garchomp: 357, Mamoswine: 361, Kingambit: 404 };
    for (const r of rows) r.max_hp = r.player === "jinrachi" ? MAX[r.pokemon] : "";
    RS.addDamageHp(rows);
    const got = {};
    for (const r of rows) if (r.brought) got[`${r.player}|${r.pokemon}`] = [r.damage_dealt_hp, r.damage_taken_hp];
    // taken: Kingambit 31% of 404 = 125.24. dealt: Primarina 100% of Zoroark + 100% of Volcarona +
    // 100% of Gardevoir = 1029; Exeggutor 100% of Garchomp + 36% of Mamoswine = 486.96
    const exp = {
      "jinrachi|Zoroark-Hisui": ["", 314], "jinrachi|Gardevoir": ["", 340], "jinrachi|Volcarona": ["", 375],
      "jinrachi|Garchomp": ["", 357], "jinrachi|Mamoswine": ["", 361], "jinrachi|Kingambit": ["", 125],
      "flomarV2|Amoonguss": [231, ""], "flomarV2|Primarina": [1029, ""], "flomarV2|Excadrill": [0, ""],
      "flomarV2|Exeggutor": [487, ""], "flomarV2|Sableye": [0, ""], "flomarV2|Weavile": [125, ""] };
    check("raw HP: dealt needs the target's sheet, taken needs its own", same(got, exp),
      `expected ${JSON.stringify(exp)}\ngot      ${JSON.stringify(got)}`);
    const sum = RS.summarize(rows);
    const prim = sum.find((a) => a.pokemon === "Primarina"), volc = sum.find((a) => a.pokemon === "Volcarona");
    check("summary: damage totals, HP blank when unknown", prim.damage_dealt_pct === 300 && prim.damage_dealt_hp === 1029 &&
      prim.damage_taken_hp === "" && volc.damage_dealt_pct === 148 && volc.damage_dealt_hp === "" &&
      volc.damage_taken_hp === 375, JSON.stringify([prim, volc]));
    // per-move HP adds up to Dealt HP (Primarina: all targets have a sheet)
    const primRow = rows.find((r) => r.pokemon === "Primarina");
    check("moves: per-move HP adds up to Dealt HP", Math.abs(primRow.move_stats.reduce((t, m) => t + m.dealt_hp, 0) - 1029) <= 2,
      JSON.stringify(primRow.move_stats));
  }
  // every real game: each Pokémon's per-move damage and KOs add up to its Dealt % and Kills
  for (const id of Object.keys(REAL)) {
    const rows = RS.gameRows(await (await fetch(`fixtures/${id}.json`)).json());
    const off = rows.filter((r) => Math.abs(r.move_stats.reduce((t, m) => t + m.dealt_pct, 0) - r.damage_dealt_pct) > 0.05 ||
      r.move_stats.reduce((t, m) => t + m.kos, 0) !== r.kills).map((r) => r.pokemon);
    check(`${id}: per-move damage and KOs add up`, off.length === 0, JSON.stringify(off));
  }

  // ---- summary across the three Fayz/Ryan + soupy games ----
  {
    const all = [];
    for (const id of ["gen9championsvgc2026regmb-2691886643", "gen9championsvgc2026regmb-2691890620"]) {
      all.push(...RS.gameRows(await (await fetch(`fixtures/${id}.json`)).json()));
    }
    const top = RS.summarize(all)[0];
    check("summary: Fayz Sharpie's Charizard and Scrafty lead with 3", top.kills === 3 &&
      top.player === "Fayz Sharpie" && ["Charizard", "Scrafty"].includes(top.pokemon), JSON.stringify(top));
    const cof = RS.summarize(all).find((a) => a.pokemon === "Cofagrigus");
    check("summary: Cofagrigus 2 games, 2 kills, 2 deaths, 2 wins", cof && cof.games_brought === 2 &&
      cof.kills === 2 && cof.deaths === 2 && cof.wins_when_brought === 2, JSON.stringify(cof));
    const byMon = RS.summarize(all, false);
    check("summary by Pokémon only merges players", byMon.every((a) => a.player === "") &&
      byMon.filter((a) => a.pokemon === "Scizor").length === 1, JSON.stringify(byMon.slice(0, 3)));
  }

  // ---- synthetic logs for rules no real fixture covers yet ----
  const HEAD = [
    "|player|p1|Alice|", "|player|p2|Bob|",
    "|switch|p1a: Burner|Sableye, L50|100/100", "|switch|p1b: Rocker|Hippowdon, L50|100/100",
    "|switch|p2a: Victim|Garchomp, L50|100/100", "|switch|p2b: Other|Amoonguss, L50|100/100", "|turn|1",
  ].join("\n") + "\n";
  const CASES = {
    "burn credited to Will-O-Wisp user": [`
|move|p1a: Burner|Will-O-Wisp|p2a: Victim
|-status|p2a: Victim|brn
|upkeep
|turn|2
|-damage|p2a: Victim|0 fnt|[from] brn
|faint|p2a: Victim`, [["p1: Burner", "passive", "p2: Victim"]]],
    "stealth rock credited to setter": [`
|move|p1b: Rocker|Stealth Rock|p2a: Victim
|-sidestart|p2: Bob|move: Stealth Rock
|turn|2
|switch|p2a: Third|Charizard, L50|10/100
|-damage|p2a: Third|0 fnt|[from] Stealth Rock
|faint|p2a: Third`, [["p1: Rocker", "passive", "p2: Third"]]],
    "sandstorm credited to Sand Stream user": [`
|-weather|Sandstorm|[from] ability: Sand Stream|[of] p1b: Rocker
|upkeep
|-damage|p2b: Other|0 fnt|[from] Sandstorm
|faint|p2b: Other`, [["p1: Rocker", "passive", "p2: Other"]]],
    "life orb recoil -> no kill, a self KO (user, 2026-10-27)": [`
|move|p1a: Burner|Foul Play|p2a: Victim
|-damage|p2a: Victim|5/100
|turn|2
|move|p2a: Victim|Earthquake|p1b: Rocker
|-damage|p1b: Rocker|50/100
|-damage|p2a: Victim|0 fnt|[from] item: Life Orb
|faint|p2a: Victim`, [[null, "self", "p2: Victim"]]],
    "recoil -> no kill, a self KO": [`
|move|p1a: Burner|Foul Play|p2a: Victim
|-damage|p2a: Victim|5/100
|turn|2
|move|p2a: Victim|Steel Beam|p1b: Rocker
|-damage|p1b: Rocker|50/100
|-damage|p2a: Victim|0 fnt|[from] Recoil
|faint|p2a: Victim`, [[null, "self", "p2: Victim"]]],
    "ally spread move -> last opposing attacker": [`
|move|p1b: Rocker|Earthquake|p2a: Victim|[spread] p2a,p2b
|-damage|p2b: Other|40/100
|turn|2
|move|p2a: Victim|Earthquake|p1a: Burner|[spread] p1a,p1b,p2b
|-damage|p2b: Other|0 fnt
|faint|p2b: Other`, [["p1: Rocker", "passive", "p2: Other"]]],
    "rocky helmet": [`
|move|p2a: Victim|Dragon Claw|p1b: Rocker
|-damage|p1b: Rocker|60/100
|-damage|p2a: Victim|0 fnt|[from] item: Rocky Helmet|[of] p1b: Rocker
|faint|p2a: Victim`, [["p1: Rocker", "passive", "p2: Victim"]]],
    "destiny bond is a direct kill": [`
|move|p1a: Burner|Destiny Bond|p1a: Burner
|-singlemove|p1a: Burner|Destiny Bond
|move|p2a: Victim|Dragon Claw|p1a: Burner
|-damage|p1a: Burner|0 fnt
|faint|p1a: Burner
|-activate|p1a: Burner|move: Destiny Bond
|faint|p2a: Victim`, [["p2: Victim", "direct", "p1: Burner"], ["p1: Burner", "direct", "p2: Victim"]]],
    "explosion: deaths, no kill for the user": [`
|move|p2b: Other|Explosion|p1a: Burner|[spread] p1a,p1b
|-damage|p1a: Burner|0 fnt
|-damage|p1b: Rocker|40/100
|faint|p1a: Burner
|faint|p2b: Other`, [["p2: Other", "direct", "p1: Burner"], [null, "self", "p2: Other"]]],
    "leech seed": [`
|move|p2b: Other|Leech Seed|p1b: Rocker
|-start|p1b: Rocker|move: Leech Seed
|upkeep
|-damage|p1b: Rocker|0 fnt|[from] Leech Seed|[of] p2b: Other
|faint|p1b: Rocker`, [["p2: Other", "passive", "p1: Rocker"]]],
    "toxic spikes poison on switch-in": [`
|move|p1a: Burner|Toxic Spikes|p2a: Victim
|-sidestart|p2: Bob|move: Toxic Spikes
|turn|2
|switch|p2a: Third|Charizard, L50|5/100
|-status|p2a: Third|psn
|upkeep
|-damage|p2a: Third|0 fnt|[from] psn
|faint|p2a: Third`, [["p1: Burner", "passive", "p2: Third"]]],
    "perish song credited to the singer": [`
|move|p1a: Burner|Perish Song|p1a: Burner
|-start|p1a: Burner|perish3|[silent]
|-start|p2a: Victim|perish3|[silent]
|turn|2
|turn|3
|turn|4
|-start|p2a: Victim|perish0
|faint|p2a: Victim`, [["p1: Burner", "passive", "p2: Victim"]]],
    "perish song: the singer staying in to its own count is a self-KO, not the last foe's kill": [`
|move|p2a: Victim|Tackle|p1a: Burner
|-damage|p1a: Burner|80/100
|move|p1a: Burner|Perish Song|p1a: Burner
|-start|p1a: Burner|perish3|[silent]
|-start|p2a: Victim|perish3|[silent]
|turn|2
|turn|3
|switch|p2a: Third|Pikachu|100/100
|turn|4
|-start|p1a: Burner|perish0
|faint|p1a: Burner`, [[null, "self", "p1: Burner"]]],
    "salt cure again later: the second user gets the KO": [`
|move|p1a: Burner|Salt Cure|p2a: Victim
|-damage|p2a: Victim|80/100
|-start|p2a: Victim|Salt Cure
|turn|2
|switch|p2a: Third|Charizard, L50|100/100
|turn|3
|switch|p2a: Victim|Garchomp, L50|80/100
|turn|4
|move|p1b: Rocker|Salt Cure|p2a: Victim
|-damage|p2a: Victim|10/100
|-start|p2a: Victim|Salt Cure
|upkeep
|-damage|p2a: Victim|0 fnt|[from] Salt Cure
|faint|p2a: Victim`, [["p1: Rocker", "passive", "p2: Victim"]]],
  };
  for (const [name, [body, expected]] of Object.entries(CASES)) {
    const got = RS.parseBattle(HEAD + body.replace(/^\n/, "")).kills;
    check(`rule: ${name}`, same(got, expected), `expected ${JSON.stringify(expected)}\ngot      ${JSON.stringify(got)}`);
  }

  // ---- damage credit: [dealer or null (self / own side), target, % lost] per hit ----
  const DAMAGE_CASES = {
    "burn tick -> Will-O-Wisp user": [`
|move|p1a: Burner|Will-O-Wisp|p2a: Victim
|-status|p2a: Victim|brn
|upkeep
|-damage|p2a: Victim|94/100 brn|[from] brn`, [["p1: Burner", "p2: Victim", 6]]],
    "hazard on switch-in -> setter": [`
|move|p1b: Rocker|Stealth Rock|p2a: Victim
|-sidestart|p2: Bob|move: Stealth Rock
|turn|2
|switch|p2a: Third|Charizard, L50|80/100
|-damage|p2a: Third|30/100|[from] Stealth Rock`, [["p1: Rocker", "p2: Third", 50]]],
    "sandstorm: setter's foes credited, own side self-damage": [`
|-weather|Sandstorm|[from] ability: Sand Stream|[of] p1b: Rocker
|upkeep
|-damage|p1a: Burner|94/100|[from] Sandstorm
|-damage|p2b: Other|94/100|[from] Sandstorm`, [[null, "p1: Burner", 6], ["p1: Rocker", "p2: Other", 6]]],
    "life orb, recoil, confusion: taken, no dealer": [`
|move|p2a: Victim|Brave Bird|p1a: Burner
|-damage|p1a: Burner|60/100
|-damage|p2a: Victim|87/100|[from] Recoil
|-damage|p2a: Victim|77/100|[from] item: Life Orb
|turn|2
|-damage|p2a: Victim|70/100|[from] confusion`,
      [["p2: Victim", "p1: Burner", 40], [null, "p2: Victim", 13], [null, "p2: Victim", 10], [null, "p2: Victim", 7]]],
    "leech seed, rocky helmet, salt cure -> their sources": [`
|move|p2b: Other|Leech Seed|p1b: Rocker
|-start|p1b: Rocker|move: Leech Seed
|move|p2a: Victim|Dragon Claw|p1b: Rocker
|-damage|p1b: Rocker|70/100
|-damage|p2a: Victim|84/100|[from] item: Rocky Helmet|[of] p1b: Rocker
|move|p1a: Burner|Salt Cure|p2a: Victim
|-damage|p2a: Victim|70/100
|-start|p2a: Victim|Salt Cure
|upkeep
|-damage|p1b: Rocker|58/100|[from] Leech Seed|[of] p2b: Other
|-damage|p2a: Victim|58/100|[from] Salt Cure`,
      [["p2: Victim", "p1: Rocker", 30], ["p1: Rocker", "p2: Victim", 16], ["p1: Burner", "p2: Victim", 14],
        ["p2: Other", "p1: Rocker", 12], ["p1: Burner", "p2: Victim", 12]]],
    "overkill capped, healing raises the baseline": [`
|move|p1a: Burner|Foul Play|p2a: Victim
|-damage|p2a: Victim|30/100
|-heal|p2a: Victim|55/100|[from] item: Sitrus Berry
|turn|2
|move|p1a: Burner|Foul Play|p2a: Victim
|-damage|p2a: Victim|0 fnt
|faint|p2a: Victim`, [["p1: Burner", "p2: Victim", 70], ["p1: Burner", "p2: Victim", 55]]],
    "substitute: its HP cost is self-damage, hits on it count 0": [`
|move|p1a: Burner|Substitute|p1a: Burner
|-start|p1a: Burner|Substitute
|-damage|p1a: Burner|75/100
|move|p2a: Victim|Dragon Claw|p1a: Burner
|-activate|p1a: Burner|Substitute|[damage]`, [[null, "p1: Burner", 25]]],
    "ally spread hit: taken, no dealer": [`
|move|p1b: Rocker|Earthquake|p2a: Victim|[spread] p1a,p2a
|-damage|p1a: Burner|80/100
|-damage|p2a: Victim|50/100`, [[null, "p1: Burner", 20], ["p1: Rocker", "p2: Victim", 50]]],
    "pain split lowering HP -> its user": [`
|move|p1a: Burner|Pain Split|p2a: Victim
|-sethp|p2a: Victim|60/100|[from] move: Pain Split|[silent]
|-sethp|p1a: Burner|100/100|[from] move: Pain Split`, [["p1: Burner", "p2: Victim", 40]]],
    "faint with HP left: Destiny Bond to its user, Explosion to nobody": [`
|move|p1a: Burner|Destiny Bond|p1a: Burner
|move|p2a: Victim|Dragon Claw|p1a: Burner
|-damage|p1a: Burner|0 fnt
|faint|p1a: Burner
|-activate|p1a: Burner|move: Destiny Bond
|faint|p2a: Victim
|turn|2
|move|p2b: Other|Explosion|p1b: Rocker
|-damage|p1b: Rocker|40/100
|faint|p2b: Other`, [["p2: Victim", "p1: Burner", 100], ["p1: Burner", "p2: Victim", 100],
      ["p2: Other", "p1: Rocker", 60], [null, "p2: Other", 100]]],
  };
  for (const [name, [body, expected]] of Object.entries(DAMAGE_CASES)) {
    const got = RS.parseBattle(HEAD + body.replace(/^\n/, "")).hits.map((h) => h.slice(0, 3)); // [dealer, target, %]
    check(`damage: ${name}`, same(got, expected), `expected ${JSON.stringify(expected)}\ngot      ${JSON.stringify(got)}`);
  }
  // hits / heals carry the turn and the target's HP before / after (for a turn by turn view)
  {
    const b = RS.parseBattle(HEAD + `|move|p1a: Burner|Knock Off|p2a: Victim
|-damage|p2a: Victim|70/100
|turn|2
|move|p1a: Burner|Knock Off|p2a: Victim
|-damage|p2a: Victim|25/100
|-heal|p2a: Victim|31/100|[from] item: Leftovers
|turn|3`);
    check("hits / heals: turn, HP before and after", same(b.hits, [["p1: Burner", "p2: Victim", 30, false, "Knock Off", 1, 100, 70],
      ["p1: Burner", "p2: Victim", 45, false, "Knock Off", 2, 70, 25]]) && same(b.heals, [["p2: Victim", "p2: Victim", 6, 2, 25, 31]]),
      JSON.stringify([b.hits, b.heals]));
  }

  // ---- Illusion: a disguised stint moves to Zoroark, the real Pokemon keeps its own stints ----
  {
    const b = RS.parseBattle(`|player|p1|Alice|
|player|p2|Bob|
|switch|p1a: Gardy|Gardevoir, L50|100/100
|switch|p2a: Foe|Garchomp, L50|100/100
|turn|1
|move|p1a: Gardy|Moonblast|p2a: Foe
|-damage|p2a: Foe|0 fnt
|faint|p2a: Foe
|switch|p2a: Foe2|Dragonite, L50|100/100
|turn|2
|switch|p1a: Gardy|Gardevoir, L50|100/100
|move|p1a: Gardy|Will-O-Wisp|p2a: Foe2
|-status|p2a: Foe2|brn
|move|p2a: Foe2|Outrage|p1a: Gardy
|-damage|p1a: Gardy|0 fnt
|replace|p1a: Zoro|Zoroark-Hisui, L50
|-end|p1a: Zoro|Illusion
|faint|p1a: Zoro
|switch|p1a: Gardy|Gardevoir, L50|100/100
|turn|3
|-damage|p2a: Foe2|0 fnt|[from] brn
|faint|p2a: Foe2`);
    const expected = [["p1: Gardy", "direct", "p2: Foe"], ["p2: Foe2", "direct", "p1: Zoro"], ["p1: Zoro", "passive", "p2: Foe2"]];
    check("illusion: kills and the disguised burn go to Zoroark", same(b.kills, expected),
      `expected ${JSON.stringify(expected)}\ngot      ${JSON.stringify(b.kills)}`);
    const gardy = { direct: 1, passive: 0, deaths: 0, hazardKills: 0, hazardsSet: 0, hazardsRemoved: 0,
      switches: 1, pivots: 0, forcedOut: 0, faintSwitchIns: 1 };
    check("illusion: real Gardevoir keeps its own kill, no death", same(
      Object.fromEntries(Object.keys(gardy).map((k) => [k, b.stats.get("p1: Gardy")[k]])), gardy),
      JSON.stringify(b.stats.get("p1: Gardy")));
    check("illusion: damage moves with the stint", same(b.damage.get("p1: Zoro"), { dealt: 100, taken: 100, hazard: 0 }) &&
      same(b.damage.get("p1: Gardy"), { dealt: 100, taken: 0, hazard: 0 }), JSON.stringify([...b.damage]));
    check("illusion: species", b.species.get("p1: Zoro") === "Zoroark-Hisui" && b.species.get("p1: Gardy") === "Gardevoir",
      JSON.stringify([...b.species]));
  }

  {
    // gen9nationaldex-2693018008 (Week 5): the league admin's pick in index.json says nezergy's "Iron Valiant"
    // (stint 5, turns 14-15) was Zoroark-Hisui. Hand-counted: it KOs Cresselia (Space Lapras) with Shadow Ball
    // on turn 15; the real Iron Valiant never came in.
    const index = await (await fetch("../site/ppppp/games/index.json")).json();
    const g = index.games.find((x) => x.id === "gen9nationaldex-2693018008");
    const replay = await (await fetch("../site/ppppp/games/gen9nationaldex-2693018008.json")).json();
    const rows = RS.gameRows({ ...replay, illusion: g.illusion });
    const r = (sp) => rows.find((x) => x.player === "nezergy" && x.pokemon === sp) || {};
    check("2693018008: admin pick, Zoroark-Hisui KOs Cresselia, Iron Valiant never came in (still brought: 6 of 6)", same(g.illusion, { p2: [5] }) &&
      same([r("Zoroark-Hisui").kills, r("Zoroark-Hisui").deaths, r("Zoroark-Hisui").brought, r("Iron Valiant").brought,
        !!r("Iron Valiant").mon_key], [1, 0, 1, 1, false]),
      JSON.stringify(rows.filter((x) => x.player === "nezergy").map((x) => [x.pokemon, x.kills, x.deaths, x.brought])));
    // Illusion.picks: the admin's pick beats the proven stays; with no pick, the proven ones (none here)
    const b = RS.parseBattle(replay.log);
    const withPick = Illusion.picks(b, g.illusion, null, null), without = Illusion.picks(b, {}, null, null);
    check("Illusion.picks: admin's pick, else the proven stays", same(Illusion.hiddenSides(b), ["p2"]) &&
      same(withPick.illusion, { p2: [5] }) && same(without.illusion, { p2: without.analyses.p2.proven }) &&
      same(without.analyses.p2.proven, []), JSON.stringify([withPick.illusion, without.illusion]));
  }
  // ---- league.js: season maths and HP-or-% text ----
  {
    const LG = window.League;
    const a = { damage_dealt_pct: 120, damage_dealt_hp: 400, hp_est: {}, healing_pct: 10, healing_hp: 30, healing_given_pct: 5, healing_given_hp: 12 };
    const b = { damage_dealt_pct: 30.4, damage_dealt_hp: 99.6, hp_est: { damage_dealt_hp: true } };
    const c = { damage_dealt_pct: 50, damage_dealt_hp: "" };
    check("league: amount in HP when every row has it, ~ when a guess went in, else in %",
      LG.amount([a], ["damage_dealt_pct"]).text === "400 HP" && LG.amount([a, b], ["damage_dealt_pct"]).text === "~500 HP" &&
      LG.amount([a, c], ["damage_dealt_pct"]).text === "170%" && LG.amount([a, c], ["damage_dealt_pct"]).hp === false &&
      LG.amount([a], ["healing_pct", "healing_given_pct"]).text === "42 HP" && LG.amount([], ["damage_dealt_pct"]).text === "0%",
      JSON.stringify([LG.amount([a, b], ["damage_dealt_pct"]), LG.amount([a, c], ["damage_dealt_pct"])]));
    check("league: moveDealt", LG.moveDealt({ dealt_hp: 120, dealt_hp_est: true, dealt_pct: 40 }) === "~120 HP" &&
      LG.moveDealt({ dealt_hp: "", dealt_pct: 40.4 }) === "40%");
    // 4 games totalling 2.88, variance 1 each: spread sqrt(4) = 2, so z 1.44
    const lg = (l, v) => ({ luck: l, luck_var: v });
    check("league: seasonLuck = total / sqrt(total variance), skipping blanks; blank when none; z 0 without rolls",
      JSON.stringify(LG.seasonLuck([lg(1, 1), lg(0.88, 1), lg("", 5), lg(2, 1), lg(-1, 1)], "luck", "luck_var")) ===
        JSON.stringify({ z: 1.44, total: 2.88, sd: 2, games: 4 }) && LG.seasonLuck([lg("", 1)], "luck", "luck_var") === "" &&
      LG.seasonLuck([lg(0, 0)], "luck", "luck_var").z === 0,
      JSON.stringify(LG.seasonLuck([lg(1, 1), lg(0.88, 1), lg("", 5), lg(2, 1), lg(-1, 1)], "luck", "luck_var")));
    const cdf = [0, 1.64, -0.67].map((z) => Math.round(LG.normalCdf(z) * 10000) / 10000);
    check("league: normalCdf", JSON.stringify(cdf) === "[0.5,0.9495,0.2514]", JSON.stringify(cdf));
    const g1 = { move_stats: [{ move: "Earthquake", source: 0, uses: 2, dealt_pct: 80, kos: 1, dealt_hp: 300 },
      { move: "Stealth Rock", source: 0, uses: 1, dealt_pct: 12, kos: 0, dealt_hp: 40 }] };
    const g2 = { move_stats: [{ move: "Earthquake", source: 0, uses: 1, dealt_pct: 50, kos: 1, dealt_hp: "" },
      { move: "Burn (status)", source: 1, uses: 0, dealt_pct: 6, kos: 0, dealt_hp: 20 }] };
    const sm = LG.seasonMoves([g1, g2]);
    check("league: seasonMoves adds up a move over games; HP blank once a game lacks it; damage sources last",
      sm.map((m) => `${m.move} ${m.uses} ${m.dealt_pct} ${m.kos} ${m.dealt_hp}`).join(", ") ===
      "Earthquake 3 130 2 , Stealth Rock 1 12 0 40, Burn (status) 0 6 0 20", JSON.stringify(sm));
    check("league: bestMove, most damage then KOs, not a damage source", LG.bestMove({ move_stats: sm }).move === "Earthquake" &&
      LG.bestMove({ move_stats: [{ move: "Protect", source: 0, dealt_pct: 0, kos: 0 }] }) === null);
    check("league: dealtKey counts a % game at the average max HP", LG.dealtKey([a, c], 300) === 550);
    check("league: spriteId", ["Ho-Oh", "Urshifu-Rapid-Strike", "Zamazenta-*", "Tapu Koko", "Charizard-Mega-X", "Iron Valiant", "Kommo-o"]
      .map(LG.spriteId).join(" ") === "hooh urshifu-rapidstrike zamazenta tapukoko charizard-megax ironvaliant kommoo",
      ["Ho-Oh", "Urshifu-Rapid-Strike", "Zamazenta-*", "Tapu Koko", "Charizard-Mega-X", "Iron Valiant", "Kommo-o"].map(LG.spriteId).join(" "));
  }
  // ---- play-money bets (Bet.settleBet, simulateBets, drawBets, slipScore); the page: tests/bets_ui.html ----
  {
    const B = window.Bet;
    const prop = (id) => B.PROPS.find((x) => x.id === id);
    const g = (crits, extra = {}) => [{ player: "A", opponent: "B", crits, won: 1, end_reason: "normal", brought: 1, mon_key: "p1: X",
      pokemon: "X", kills: 0, deaths: 0, turns: 20, momentum: [], ...extra }];
    const crits = prop("crits"), fourko = prop("fourko");
    const settled = (p, line, games, ended, missing) => B.settleBet(p, line, games, ended, missing);
    check("bets: counts only go up, so Over is final as soon as it's passed, even with games to come or a replay missing",
      same(settled(crits, 7.5, [g(3), g(5)], false, 0), { outcome: "Over", detail: "8" }) &&
      same(settled(crits, 7.5, [g(3), g(5)], true, 2), { outcome: "Over", detail: "8" }));
    check("bets: under the line stays open with the count so far until the games are over, then Under",
      same(settled(crits, 8.5, [g(3), g(5)], false, 0), { outcome: null, detail: "8" }) &&
      same(settled(crits, 8.5, [g(3), g(5)], true, 0), { outcome: "Under", detail: "8" }));
    check("bets: under the line at the end with a replay missing is void: that game could have passed it",
      same(settled(crits, 8.5, [g(3), g(5)], true, 1), { outcome: "void", detail: "8" }));
    const big = g(0, { kills: 4, pokemon: "Garchomp" });
    check("bets: a Yes is final with what did it, No needs every game, and no replay at the end voids a No",
      same(settled(fourko, null, [g(0), big], false, 0), { outcome: "Yes", detail: "Garchomp (A), 4 KOs" }) &&
      same(settled(fourko, null, [g(0)], false, 0), { outcome: null, detail: "" }) &&
      same(settled(fourko, null, [g(0)], true, 0), { outcome: "No", detail: "" }) &&
      same(settled(fourko, null, [g(0)], true, 1), { outcome: "void", detail: "" }));

    // 11 best-of-3 sets are 22 to 33 games: games of exactly 1 crit put the total there, and half of them have a 4-KO
    // Pokémon, so a Yes is a sure thing; the line sits within the range, x.5
    const pool = Array.from({ length: 10 }, (_, i) => g(1, i % 2 ? { kills: 4 } : {}));
    const sim = B.simulateBets("t", pool, [], { runs: 2000 });
    const simCrits = sim.find((b) => b.id === "crits"), simKo = sim.find((b) => b.id === "fourko");
    check("bets: simulated playoffs give a line between 22 and 33 games' worth, x.5, near 50/50",
      simCrits.line >= 22 && simCrits.line <= 33 && simCrits.line % 1 === 0.5 && simCrits.rate > 0.3 && simCrits.rate < 0.7, JSON.stringify(simCrits));
    check("bets: a yes / no has no line, and its rate is how often it happened in the simulated runs",
      simKo.line === null && simKo.rate === 1, JSON.stringify(simKo));
    check("bets: the simulation is the same every time for a seed",
      same(sim, B.simulateBets("t", pool, [], { runs: 2000 })));
    const rare = Array.from({ length: 200 }, (_, i) => g(0, i % 75 === 0 ? { kills: 4 } : {}));  // 3 in 200 games
    const rareRate = B.simulateBets("t", rare, [], { runs: 5000 }).find((b) => b.id === "fourko").rate;
    check("bets: a 1.5%-a-game event over about 27.5 games lands about 34% of the time (1 - 0.985^27.5)",
      Math.abs(rareRate - 0.34) < 0.03, String(rareRate));

    check("bets: near 50/50 needs both the blended runs and the league's own in 35-65%",
      B.nearEven({ rate: 0.35, league_rate: 0.65 }) && !B.nearEven({ rate: 0.34, league_rate: 0.5 }) && !B.nearEven({ rate: 0.5, league_rate: 0.66 }));
    const bets = Array.from({ length: 10 }, (_, i) => ({ id: "b" + i, rate: 0.5, league_rate: 0.5 }));
    bets.push({ id: "lopsided", rate: 1, league_rate: 1 });
    const d1 = B.drawBets("ppppp", bets), d2 = B.drawBets("ppppp", bets), d3 = B.drawBets("other", bets);
    check("bets: the same six every time for a seed, never a lopsided one, another seed another draw",
      same(d1, d2) && new Set(d1.map((b) => b.id)).size === 6 && !d1.some((b) => b.id === "lopsided") && !same(d1, d3), JSON.stringify(d1));

    // best of 3: game(week, winner, players); names go through keyOf, so case doesn't split a set
    const key = (s) => s.toLowerCase();
    let gid = 0;
    const game = (week, winner, players = ["Ann", "Bo"]) => ({ id: "g" + gid++, week, winner, players });
    const lostGame = (week, winner = null, players = ["Ann", "Bo"]) => ({ week, game: null, winner, players });
    check("bets: a 2-0 and a 2-1 are in, a 1-0 and a 1-1 aren't",
      B.setsIn([game("R1", "Ann"), game("R1", "ann")], [], key) === 1 &&
      B.setsIn([game("R1", "Ann"), game("R1", "Bo"), game("R1", "Bo")], [], key) === 1 &&
      B.setsIn([game("R1", "Ann")], [], key) === 0 && B.setsIn([game("R1", "Ann"), game("R1", "Bo")], [], key) === 0);
    check("bets: a set with a game that has no replay is in, whoever won, and counts once",
      B.setsIn([game("R1", "Ann")], [lostGame("R1")], key) === 1 && B.setsIn([], [lostGame("R1"), lostGame("R1", "Bo")], key) === 1);
    check("bets: sets are told apart by week and players; a rematch in a later round is its own set",
      B.setsIn([game("R1", "Ann"), game("R1", "Ann"), game("Final", "Bo"), game("Final", "Bo"), game("R1", "Cy", ["Cy", "Di"]), game("R1", "Cy", ["Cy", "Di"])],
        [lostGame("Semis", null, ["Cy", "Di"])], key) === 4);

    const slate = await (await fetch("../site/ppppp/games/playoff_bets.json")).json();
    check("bets: every bet on the league's slate has its wording and settling in Bet.PROPS, of the same kind",
      slate.bets.length === 6 && slate.bets.every((b) => prop(b.id) && prop(b.id).kind === b.kind), JSON.stringify(slate.bets));

    // a win with one Pokémon left: standing at the end, a revived one counts (fainted once, survived)
    const lm = B.PROPS.find((x) => x.id === "lastmon");
    const side = (o) => ({ player: "A", opponent: "B", won: 1, end_reason: "normal", brought: 1, ...o });
    check("bets: one Pokémon left counts those standing, a Revival Blessing one included",
      lm.find([[side({ deaths: 1, survived: 1 }), side({ deaths: 0, survived: 1 }), side({ deaths: 1, survived: 0 })]]) === null &&
      lm.find([[side({ deaths: 1, survived: 0 }), side({ deaths: 0, survived: 1 })]]) === "A over B");
  }
  // ---- weekly awards (League.awards) ----
  {
    const LG = window.League;
    const mom = (pts) => pts.map(([turn, a, b]) => ({ turn, p1: { hp: a }, p2: { hp: b } }));
    // game g1: Ann (p1) beat Bo in 20 turns from 40% behind on turn 6; game g2: Cy (p1) beat Dee in 8 turns, never behind;
    // game g3: Eve won by forfeit in 3 turns (not a quickest win)
    const m1 = mom([[0, 100, 100], [6, 30, 70], [20, 20, 0]]), m2 = mom([[0, 100, 100], [8, 60, 0]]);
    const row = (o) => ({ brought: 1, kills: 0, damage_dealt_pct: 0, damage_taken_pct: 0, survived: 0, mvp_score: 0, won: 0,
      end_reason: "normal", player_luck: "", ...o });
    const rows = [
      row({ replay_id: "g1", player: "Ann", side: "p1", pokemon: "Garchomp", kills: 3, damage_dealt_pct: 250, mvp_score: 5.5, won: 1, turns: 20, momentum: m1, player_luck: 1, player_luck_var: 1 }),
      row({ replay_id: "g1", player: "Ann", side: "p1", pokemon: "Blissey", damage_taken_pct: 180, survived: 1, mvp_score: 1, won: 1, turns: 20, momentum: m1, player_luck: 1, player_luck_var: 1 }),
      row({ replay_id: "g1", player: "Bo", side: "p2", pokemon: "Kingambit", kills: 3, damage_dealt_pct: 120, mvp_score: 4.7, turns: 20, momentum: m1, player_luck: -2, player_luck_var: 1 }),
      row({ replay_id: "g2", player: "Cy", side: "p1", pokemon: "Dragapult", kills: 2, damage_dealt_pct: 300, mvp_score: 5.5, won: 1, turns: 8, momentum: m2, player_luck: 0.5, player_luck_var: 4 }),
      row({ replay_id: "g2", player: "Dee", side: "p2", pokemon: "Toxapex", damage_taken_pct: 400, mvp_score: 0.5, turns: 8, momentum: m2 }),
      row({ replay_id: "g3", player: "Eve", side: "p1", pokemon: "Pelipper", won: 1, turns: 3, end_reason: "forfeit", momentum: [] }),
      row({ replay_id: "g3", player: "Fay", side: "p2", pokemon: "Zapdos", brought: 0, mvp_score: 9, turns: 3, momentum: [] }),
    ];
    const got = Object.fromEntries(LG.awards(rows).map((a) => [a.id, a.winners.map((w) => [w.player, w.pokemon || "", w.value].join(" / "))]));
    const want = {
      top: ["Ann / Garchomp / Performance 5.5", "Cy / Dragapult / Performance 5.5"],  // a tie lists both; Fay's Zapdos wasn't brought
      kos: ["Ann / Garchomp / 3 KOs", "Bo / Kingambit / 3 KOs"],
      damage: ["Cy / Dragapult / 300%"],
      wall: ["Ann / Blissey / 180% taken"],  // Toxapex took more but fainted
      comeback: ["Ann /  / won from 40% behind (turn 6)"],
      quick: ["Cy /  / 8 turns"],  // Eve's 3-turn forfeit doesn't count
    };
    check("awards: each award's winners, ties, who qualifies", same(got, want), JSON.stringify(got));
    check("awards: none left out when nothing qualifies, in a fixed order",
      LG.awards([]).length === 0 && LG.awards(rows).map((a) => a.id).join() === "top,kos,damage,wall,comeback,quick");
    // the more awards: every one returned (empty ones too, for the page to name), over the real fixtures every value readable
    const real = [];
    for (const id of Object.keys(REAL)) real.push(...RS.gameRows(await (await fetch(`fixtures/${id}.json`)).json()));
    const more = LG.moreAwards(real);
    const odd = more.flatMap((a) => a.winners.filter((w) => /NaN|undefined|null/.test(w.value)).map((w) => `${a.title}: ${w.value}`));
    check("more awards: all 23, each once, values readable, Marathon and Iron man found; none won with no games",
      more.length === 23 && new Set(more.map((a) => a.id)).size === 23 && !odd.length &&
      more.find((a) => a.id === "marathon").winners.length > 0 && more.find((a) => a.id === "ironman").winners.length > 0 &&
      LG.moreAwards([]).every((a) => !a.winners.length), odd.join("\n") || more.map((a) => a.id).join());
  }
  // ---- turn strip (League.turnCells over a row's timeline) ----
  {
    const LG = window.League;
    // lead, moves turns 1-2, switched out turn 3 (before acting), back in turn 5 (no action), paralyzed turn 6,
    // U-turn out turn 7, back in after a KO at the end of turn 8, Close Combat then fainted turn 9
    const tl = [[0, "in"], [1, "move", "Thunderbolt"], [2, "move", "Dazzling Gleam"], [3, "out"], [5, "in"], [6, "cant", "par"],
      [7, "move", "U-turn"], [7, "out"], [8, "in"], [9, "move", "Close Combat"], [9, "faint"]];
    const cells = LG.turnCells(tl, 10);
    check("turn strip: one cell per turn, each kind", cells.map((c) => c.kind).join() ===
      "move,move,off,off,on,cant,move,on,faint,off", cells.map((c) => c.kind).join());
    check("turn strip: the text for each", cells[0].text === "Turn 1: Thunderbolt" && cells[2].text === "Turn 3: switched out" &&
      cells[3].text === "Turn 4: on the bench" && cells[4].text === "Turn 5: switched in" && cells[5].text === "Turn 6: fully paralyzed" &&
      cells[8].text === "Turn 9: Close Combat, then fainted", JSON.stringify(cells.map((c) => c.text)));
    check("turn strip: no timeline, all bench", LG.turnCells([], 3).every((c) => c.kind === "off") && LG.turnCells(undefined, 0).length === 0);
    // real games: one ✕ per death, as many moves as the move list counts, a cell for every turn
    const bad = [];
    for (const id of Object.keys(REAL)) {
      const rs = RS.gameRows(await (await fetch(`fixtures/${id}.json`)).json());
      for (const r of rs.filter((x) => x.brought && x.mon_key)) {
        const cs = LG.turnCells(r.timeline, r.turns);
        const moved = r.timeline.filter((e) => e[1] === "move").length;
        const uses = r.move_stats.reduce((t, m) => t + (m.uses || 0), 0);
        if (cs.length !== r.turns || cs.filter((c) => c.kind === "faint").length !== r.deaths || moved !== uses) {
          bad.push(`${id} ${r.pokemon}: ${cs.filter((c) => c.kind === "faint").length} ✕ vs ${r.deaths} deaths, ${moved} moves vs ${uses}`);
        }
      }
    }
    check("turn strip, real fixtures: ✕ = deaths, moves = the move list's uses", !bad.length, bad.join("\n"));
  }
  // ---- Copy set (League.setText): Showdown's import format, read back the same by teams.js ----
  {
    const LG = window.League, TS = window.TeamSheets;
    const paste = "Zarude @ Choice Scarf\nAbility: Leaf Guard\nLevel: 50\nEVs: 4 HP / 252 Atk / 252 Spe\nJolly Nature\n" +
      "IVs: 0 SpA\n- Power Whip\n- Knock Off\n- U-turn\n- Close Combat";
    const set = TS.parseTeam("Monke (Zarude) (M) @ Choice Scarf\n" + paste.split("\n").slice(1).join("\n"))[0];
    const text = LG.setText(set);
    check("Copy set: the export, gender kept, nickname left out", text === paste.replace("Zarude @", "Zarude (M) @"), text);
    const back = TS.parseTeam(text)[0];
    check("Copy set: read back the same", same({ ...back, nickname: "Monke" }, set), JSON.stringify(back));
    const pieced = { species: "Scrafty", item: "", ability: "Intimidate", level: 100, nature: "", evs: {}, evsListed: false,
      ivs: {}, moves: ["Fake Out"], gender: "" };
    check("Copy set: a hand-made set has no EVs / nature / level lines", LG.setText(pieced) === "Scrafty\nAbility: Intimidate\n- Fake Out",
      LG.setText(pieced));
  }
  // ---- share links (League.navQuery / readNav) and the stage picker: links posted on Discord keep opening the same view ----
  {
    const LG = window.League;
    const q = (st, search = "") => LG.navQuery(search, st);
    const links = [
      [{ mode: "one", r: "", pick: "", set: "" }, ""],
      [{ mode: "games", r: "", pick: "", set: "" }, "?tab=games"],
      [{ mode: "one", r: "gen9nationaldex-123", pick: "", set: "" }, "?r=gen9nationaldex-123"],
      [{ mode: "one", r: "x-1", pick: "", set: "gen9nationaldex-1,gen9nationaldex-2" }, "?set=gen9nationaldex-1,gen9nationaldex-2"],
      [{ mode: "players", r: "", pick: "nezergy", set: "" }, "?tab=players&player=nezergy"],
      [{ mode: "mons", r: "", pick: "Iron Valiant", set: "" }, "?tab=mons&mon=Iron+Valiant"],
      [{ mode: "draft", r: "", pick: "zolo", set: "" }, "?tab=draft&player=zolo"],
      [{ mode: "games", r: "", pick: "nezergy", set: "" }, "?tab=games"],  // no pick on a tab without one
    ];
    const bad = links.filter(([st, want]) => q(st) !== want).map(([st, want]) => `${JSON.stringify(st)}: ${q(st)} (want ${want})`);
    check("share links: each view's address", !bad.length, bad.join("\n"));
    check("share links: other params stay, the old view's go", q({ mode: "mons", r: "", pick: "Kingambit" },
      "?online&results&tab=players&player=zolo&r=a-1&set=a-1,a-2") === "?online=&results=&tab=mons&mon=Kingambit",
      q({ mode: "mons", r: "", pick: "Kingambit" }, "?online&results&tab=players&player=zolo&r=a-1&set=a-1,a-2"));
    const back = (st) => LG.readNav(q(st));
    check("share links: read back the same", same(back(links[4][0]), { r: "", set: "", tab: "players", player: "nezergy", mon: "" }) &&
      back(links[5][0]).mon === "Iron Valiant" && back(links[3][0]).set === "gen9nationaldex-1,gen9nationaldex-2" &&
      back(links[2][0]).r === "gen9nationaldex-123" && back(links[6][0]).player === "zolo",
      JSON.stringify(links.map(([st]) => back(st))));
    check("share links: ?tab=bet (old name) opens Fantasy; nothing asked: all blank",
      LG.readNav("?tab=bet").tab === "fantasy" && same(LG.readNav(""), { r: "", set: "", tab: "", player: "", mon: "" }));
    check("stage picker: Week <n> is the regular season, any other label playoffs",
      !LG.isPlayoffWeek("Week 1") && !LG.isPlayoffWeek("Week 10") && LG.isPlayoffWeek("Quarterfinals") &&
      LG.isPlayoffWeek("Finals") && LG.isPlayoffWeek("Playoffs Round 1"));
  }
  // ---- Pick'em: bracket maths and scoring (6 players: A 4v5, B 3v6; seeds 1 and 2 wait in C and D; E the final) ----
  {
    const LG = window.League;
    const mini = (w = {}) => ({
      rounds: [{ round: 1, points: 1 }, { round: 2, points: 2 }, { round: 3, points: 4 }],
      matches: [{ id: "A", round: 1, p1: { seed: 4 }, p2: { seed: 5 } }, { id: "B", round: 1, p1: { seed: 3 }, p2: { seed: 6 } },
        { id: "C", round: 2, p1: { seed: 1 }, p2: { from: "A" } }, { id: "D", round: 2, p1: { seed: 2 }, p2: { from: "B" } },
        { id: "E", round: 3, p1: { from: "C" }, p2: { from: "D" } }].map((m) => ({ ...m, winner: w[m.id] ?? null })),
    });
    check("Pick'em: changing an early pick drops the later picks that followed it",
      same(LG.pickemClean(mini(), { A: 4, B: 3, C: 5, D: 2, E: 5 }), { A: 4, B: 3, D: 2 }),
      JSON.stringify(LG.pickemClean(mini(), { A: 4, B: 3, C: 5, D: 2, E: 5 })));
    const slots = LG.pickemSlots(mini(), { A: 4, B: 3 });
    check("Pick'em: a match's players follow the picks before it", same(slots, { A: [4, 5], B: [3, 6], C: [1, 4], D: [2, 3], E: [null, null] }),
      JSON.stringify(slots));
    const res = mini({ A: 5, B: 6, C: 5 });
    const s1 = LG.pickemScore(res, { A: 5, B: 3, C: 5, D: 2, E: 5 });
    check("Pick'em: points by round, and what's still possible", same(s1, { points: 3, right: 2, played: 3, possible: 9, picked: 5 }), JSON.stringify(s1));
    const s2 = LG.pickemScore(res, { A: 4, B: 6, C: 1, D: 6, E: 1 });
    check("Pick'em: a knocked-out player's later picks can't score", same(s2, { points: 1, right: 1, played: 3, possible: 3, picked: 5 }), JSON.stringify(s2));
    const ranks = LG.pickemRanks([{ name: "b", points: 5 }, { name: "a", points: 5 }, { name: "c", points: 9 }, { name: "d", points: 0 }]);
    check("Pick'em: equal points share a place", ranks.map((e) => e.name + e.place).join(" ") === "c1 a2 b2 d4", JSON.stringify(ranks));
    const left = [90061000, 3600000, 61000, 999, 0, -5000].map(LG.countdown);
    check("Pick'em: countdown from the largest unit, a part of a second counts", same(left, ["1d 1h 1m 1s", "1h 0m 0s", "1m 1s", "1s", "0s", "0s"]), JSON.stringify(left));
  }
  // ---- team sheets ----
  const TS = window.TeamSheets;
  const EXPORT = `=== [gen9nationaldex] League ===

Chompy (Garchomp) (M) @ Rocky Helmet
Ability: Rough Skin
EVs: 252 HP / 4 Def / 252 Spe
Jolly Nature
- Stealth Rock
- Earthquake
- Dragon Tail
- Spikes

Blissey (F) @ Heavy-Duty Boots\r
Ability: Natural Cure\r
Level: 50\r
EVs: 252 HP / 252 Def / 4 SpD\r
IVs: 0 Atk\r
Bold Nature\r
- Soft-Boiled\r

Shedinja @ Focus Sash
Ability: Wonder Guard
EVs: 252 HP
- Shadow Sneak

Zamazenta-Crowned @ Rusted Shield
Ability: Dauntless Shield
IVs: 20 HP
- Body Press

Mr. Mime-Galar
Ability: Screen Cleaner
- Rapid Spin
`;
  const sets = TS.parseTeam(EXPORT);
  check("sheet: 5 sets", sets.length === 5, JSON.stringify(sets.map((s) => s.species)));
  check("sheet: nickname, gender, item, EVs, nature, moves", same(sets[0], {
    nickname: "Chompy", species: "Garchomp", gender: "M", item: "Rocky Helmet", ability: "Rough Skin",
    level: 100, nature: "Jolly", evs: { hp: 252, def: 4, spe: 252 }, evsListed: true, ivs: {},
    moves: ["Stealth Rock", "Earthquake", "Dragon Tail", "Spikes"] }), JSON.stringify(sets[0]));
  check("sheet: level, IVs, CRLF lines", sets[1].species === "Blissey" && sets[1].nickname === "" &&
    sets[1].gender === "F" && sets[1].level === 50 && same(sets[1].ivs, { atk: 0 }) && sets[1].nature === "Bold",
    JSON.stringify(sets[1]));
  check("sheet: species with a dot, no item", sets[4].species === "Mr. Mime-Galar" && sets[4].item === "",
    JSON.stringify(sets[4]));
  // base HP from Showdown's pokedex.json: Garchomp 108, Blissey 255, Shedinja 1, Zamazenta-Crowned 92, Mr. Mime-Galar 50
  const DEX = { garchomp: { baseStats: { hp: 108 } }, blissey: { baseStats: { hp: 255 } },
    shedinja: { baseStats: { hp: 1 } }, zamazentacrowned: { baseStats: { hp: 92 } },
    mrmimegalar: { baseStats: { hp: 50 } } };
  const hp = sets.map((s) => TS.maxHp(s, DEX));
  check("max HP: 420, 362, 1, 314, 241", same(hp, [420, 362, 1, 314, 241]), JSON.stringify(hp));
  {
    const gap = TS.parseTeam("Azelf @ Life Orb\nTimid Nature\n\n- Psychic\n* Fire Blast\n\nBronzong\n\n- Stealth Rock");
    check("sheet: moves after a blank line (and '* ' bullets) stay with their set", same(gap.map((s) => [s.species, s.moves]),
      [["Azelf", ["Psychic", "Fire Blast"]], ["Bronzong", ["Stealth Rock"]]]), JSON.stringify(gap.map((s) => [s.species, s.moves])));
  }
  check("max HP: unknown species -> null", TS.maxHp({ species: "Missingno", evs: {}, ivs: {} }, DEX) === null);
  {
    // max HP guesses (no sheet): 0 or 252 HP EVs. Garchomp base 108: 357 / 420. Blissey 255: 651 / 714.
    const G = { garchomp: { baseStats: { hp: 108, atk: 130, def: 95, spa: 80, spd: 85, spe: 102 } },
      blissey: { baseStats: { hp: 255, atk: 10, def: 10, spa: 75, spd: 135, spe: 55 } } };
    const set = (sp, hp) => ({ set: { species: sp, evs: { hp }, ivs: {} }, label: "Week 1" });
    const SMOGON = { mons: { garchomp: { hp: 252, share: 0.6 } } };
    const g1 = TS.guessMaxHp("Garchomp", [set("Garchomp", 4), set("Garchomp", 0), set("Garchomp", 248)], SMOGON, G);
    check("max HP guess: Smogon first, over the player's other sheets (252 HP)", g1.max_hp === 420 && g1.from === "smogon", JSON.stringify(g1));
    const g1b = TS.guessMaxHp("Garchomp", [set("Garchomp", 4), set("Garchomp", 0), set("Garchomp", 248)], {}, G);
    check("max HP guess: no Smogon entry -> the player's other sheets, majority (0 HP)", g1b.max_hp === 357 && g1b.from === "player", JSON.stringify(g1b));
    const g2 = TS.guessMaxHp("Garchomp", [set("Garchomp", 0), set("Garchomp", 252)], {}, G);
    check("max HP guess: a tie on the sheets goes to base stats (offensive: 0 HP)", g2.max_hp === 357 && g2.from === "stats", JSON.stringify(g2));
    const g3 = TS.guessMaxHp("Blissey", [set("Garchomp", 0)], SMOGON, G);
    check("max HP guess: no sheet or Smogon entry -> base stats (bulky: 252)", g3.max_hp === 714 && g3.from === "stats", JSON.stringify(g3));
    check("max HP guess: unknown species -> null", TS.guessMaxHp("Missingno", [], SMOGON, G) === null);
    // a set pieced together from a game has no EVs line: not "0 HP EVs", so it never counts towards a guess
    const noEvs = TS.parseTeam("Nightwing (Suicune) @ Leftovers\nAbility: Pressure\n- Calm Mind\n\nGarchomp\nEVs: 252 HP\n- Earthquake");
    const g4 = TS.guessMaxHp("Garchomp", [{ set: noEvs[0], label: "Week 1" }, { set: { ...noEvs[0], species: "Garchomp" }, label: "Week 2" },
      set("Garchomp", 252)], {}, G);
    check("sheet set with no EVs line: unknown, not 0 HP (its own max HP is a guess)", same(noEvs.map((x) => x.evsListed), [false, true]) &&
      g4.max_hp === 420 && g4.from === "player", JSON.stringify([noEvs.map((x) => x.evsListed), g4]));
    const rows = [
      { replay_id: "g", player: "A", opponent: "B", mon_key: "p1: X", max_hp: 400, max_hp_from: "sheet", damage_taken_pct: 10,
        healing_pct: 0, hits_dealt: [["p2: Y", 50, false, "Tackle"]], move_stats: [{ move: "Tackle" }] },
      { replay_id: "g", player: "B", opponent: "A", mon_key: "p2: Y", max_hp: 300, max_hp_from: "Smogon", damage_taken_pct: 50,
        healing_pct: 0, hits_dealt: [["p1: X", 0, false, "Tackle"]] },
    ];
    RS.addDamageHp(rows);
    check("raw HP: a guessed max HP marks every figure that used it", rows[0].damage_dealt_hp === 150 && rows[0].hp_est.damage_dealt_hp &&
      !rows[0].hp_est.damage_taken_hp && rows[0].move_stats[0].dealt_hp_est && rows[1].hp_est.damage_taken_hp &&
      !rows[1].hp_est.damage_dealt_hp, JSON.stringify(rows.map((r) => r.hp_est)));
    const sum = RS.summarize(rows.map((r) => ({ ...r, brought: 1, won: 0, mvp: 0, mvp_score: 0 })));
    check("summary: a guess in any game marks the total", sum.find((a) => a.player === "A").hp_est.damage_dealt_hp === true);
  }
  {
    // what the game showed: first item / ability; nothing once Trick or Skill Swap could have changed it
    const rows = RS.gameRows({ id: "seen", log: ["|player|p1|A|", "|player|p2|B|", "|poke|p1|Gardevoir|", "|poke|p1|Ferrothorn|",
      "|poke|p2|Garchomp|", "|start", "|switch|p1a: Gardevoir|Gardevoir|100/100", "|switch|p2a: Garchomp|Garchomp|100/100",
      "|-ability|p1a: Gardevoir|Rough Skin|[from] ability: Trace|[of] p2a: Garchomp", "|turn|1",
      "|move|p1a: Gardevoir|Trick|p2a: Garchomp", "|-item|p2a: Garchomp|Choice Scarf|[from] move: Trick",
      "|-item|p1a: Gardevoir|Rocky Helmet|[from] move: Trick", "|move|p2a: Garchomp|Earthquake|p1a: Gardevoir",
      "|-damage|p1a: Gardevoir|50/100", "|-damage|p2a: Garchomp|84/100|[from] item: Rocky Helmet|[of] p1a: Gardevoir",
      "|turn|2", "|switch|p1a: Ferrothorn|Ferrothorn|100/100", "|-heal|p1a: Ferrothorn|100/100|[from] item: Leftovers",
      "|turn|3", "|win|A"].join("\n") });
    const got = Object.fromEntries(rows.map((r) => [r.pokemon, [r.seen_item, r.seen_ability]]));
    const exp = { Gardevoir: ["", "Trace"], Ferrothorn: ["Leftovers", ""], Garchomp: ["", "Rough Skin"] };
    check("seen set: Trace / Trick / Leftovers", same(got, exp), JSON.stringify(got));
  }

  // the user's league team, as copied off its Pokepaste page (``` around each set, trailing spaces)
  const FENCED = "```\nCeruledge @ Weakness Policy  \nAbility: Weak Armor  \nHappiness: 0  \nEVs: 4 HP / 252 Atk / 252 Spe  \n" +
    "Adamant Nature  \n- Will-O-Wisp  \n\n\n```\n\n\n```\nLopunny-Mega @ Lopunnite  \nAbility: Limber  \n" +
    "EVs: 252 Atk / 4 SpD / 252 Spe  \n\n\n```\n\n\n```\nSlowbro @ Heavy-Duty Boots  \nEVs: 248 HP / 252 Def / 8 SpD  \n" +
    "IVs: 0 Atk / 0 Spe  \n\n```\n\n```\nEnamorus (F) @ Choice Scarf  \nEVs: 4 HP / 252 SpA / 252 Spe  \n```\n\n```\n" +
    "Tinkaton @ Air Balloon  \nTera Type: Water  \nEVs: 4 HP / 252 SpD / 252 Spe  \n```\n\n```\nFlygon @ Life Orb  \n" +
    "EVs: 4 HP / 252 Atk / 252 Spe  \n\nhttps://pokepast.es/64b1ebbc35388025\n\n```\n";
  const league = TS.parseTeam(FENCED);
  // base HP (pokedex.json): Ceruledge 75, Lopunny-Mega 65, Slowbro 95, Enamorus 74, Tinkaton 85, Flygon 80
  const LDEX = { ceruledge: { baseStats: { hp: 75 } }, lopunnymega: { baseStats: { hp: 65 } },
    slowbro: { baseStats: { hp: 95 } }, enamorus: { baseStats: { hp: 74 } }, tinkaton: { baseStats: { hp: 85 } },
    flygon: { baseStats: { hp: 80 } } };
  check("fenced paste: 6 sets, items kept", same(league.map((s) => s.species + "@" + s.item), ["Ceruledge@Weakness Policy",
    "Lopunny-Mega@Lopunnite", "Slowbro@Heavy-Duty Boots", "Enamorus@Choice Scarf", "Tinkaton@Air Balloon", "Flygon@Life Orb"]),
    JSON.stringify(league.map((s) => s.species + "@" + s.item)));
  const lhp = league.map((s) => TS.maxHp(s, LDEX));
  check("fenced paste: max HP 292, 271, 393, 290, 312, 302", same(lhp, [292, 271, 393, 290, 312, 302]), JSON.stringify(lhp));
  check("fenced paste: Lopunny at team preview pairs with Lopunny-Mega",
    !!TS.pairSets(["Lopunny", "Ceruledge", "Slowbro", "Enamorus", "Tinkaton", "Flygon"], league));

  const PASTES = [
    ["https://pokepast.es/0123456789abcdef", "0123456789abcdef"],
    ["pokepast.es/ABCDEF0123456789/raw", "abcdef0123456789"],
    ["https://pokepast.es/1234", "1234"],
    ["Garchomp @ Choice Scarf", null],
  ];
  for (const [input, want] of PASTES) {
    const got = TS.pokepasteIdFrom(input);
    check(`pokepaste link: ${input}`, got === want, `got ${got}`);
  }
  const FITS = [["Zamazenta-*", "Zamazenta-Crowned", 1], ["Zamazenta-*", "Zamazenta", 1], ["Mew", "Mewtwo", 0],
    ["Zacian-Crowned", "Zacian", 1], ["Garchomp", "Garchomp", 2], ["Rotom-Wash", "Rotom-Heat", 0]];
  for (const [a, b, want] of FITS) check(`species fit: ${a} / ${b}`, TS.speciesFit(a, b) === want);
  const mews = TS.pairSets(["Mewtwo", "Mew"], TS.parseTeam("Mew\n\nMewtwo"));
  check("pair sets: Mew and Mewtwo not swapped", mews && mews[0].species === "Mewtwo" && mews[1].species === "Mew");

  {
    const replay = await (await fetch("fixtures/gen9nationaldex-2705111047.json")).json();
    const rows = RS.gameRows(replay);
    const jin = TS.parseTeam("Kingambit @ Black Glasses\n\nZoroark-Hisui @ Choice Specs\n\nGarchomp\n\n" +
      "Volcarona\n\nMamoswine\n\nGardevoir @ Choice Scarf");
    const flomarFive = TS.parseTeam("Weavile\n\nAmoonguss\n\nExcadrill\n\nSableye\n\nPrimarina");
    const matches = TS.attachSheets(rows, [{ sets: flomarFive }, { sets: jin }]);
    check("attach: only the full 6 matches", same(matches, [[], [["gen9nationaldex-2705111047", "jinrachi"]]]),
      JSON.stringify(matches));
    const item = (p, sp) => { const r = rows.find((x) => x.player === p && x.pokemon === sp); return r.set ? r.set.item : null; };
    check("attach: each row gets its own set", item("jinrachi", "Zoroark-Hisui") === "Choice Specs" &&
      item("jinrachi", "Gardevoir") === "Choice Scarf" && item("flomarV2", "Primarina") === null &&
      rows.find((x) => x.pokemon === "Gardevoir").set_from === "sheet");

    // library games, per Pokémon: the side is known, so a paste with one wrong Pokémon still gives the other five
    // their sets; a hand-made set (read first) fills the gap and wins over the paste
    const pairs = TS.pairEach(["Garchomp", "Mew", "Latios"], TS.parseTeam("Latios\n\nGarchomp"));
    check("pair each: a species with no set gets null, the rest still pair", same(pairs.map((s) => s && s.species), ["Garchomp", null, "Latios"]));
    const wrong = TS.parseTeam("Kingambit @ Black Glasses\n\nZoroark-Hisui @ Choice Specs\n\nGarchomp\n\nVolcarona\n\nMamoswine\n\nVaporeon @ Leftovers");
    const fix = TS.parseTeam("Gardevoir @ Choice Scarf\nAbility: Trace\n- Moonblast");
    const id = "gen9nationaldex-2705111047";
    const src = (from, sets, player = "jinrachi") => ({ gameId: id, player, sets, from });
    for (const r of rows) { delete r.set; delete r.set_from; }
    const used = TS.attachSets(rows, [src("sheet", wrong)]);
    const got = rows.filter((r) => r.player === "jinrachi" && r.set).map((r) => r.pokemon);
    check("attach sets: 5 of 6 from a paste with one wrong Pokémon, Gardevoir none", got.length === 5 && !got.includes("Gardevoir") &&
      same(used, [[{ replay_id: id, player: "jinrachi", paired: 5, of: 6 }]]) && rows.every((r) => r.player === "jinrachi" || !r.set),
      JSON.stringify(used));
    for (const r of rows) { delete r.set; delete r.set_from; }
    const other = TS.parseTeam("Gardevoir @ Life Orb");  // flomarV2's sheet: never applies to jinrachi's Gardevoir
    TS.attachSets(rows, [src("sheet", other, "flomarV2"), src("pieced", fix), src("sheet", wrong, "Jin Rachi")]);
    const gard = rows.find((r) => r.pokemon === "Gardevoir");
    check("attach sets: the hand-made set fills the gap, marked pieced; the player matches by Showdown ID",
      gard.set.item === "Choice Scarf" && gard.set_from === "pieced" &&
      rows.find((r) => r.pokemon === "Zoroark-Hisui").set_from === "sheet", JSON.stringify([gard.set, gard.set_from]));
    const before = TS.attachSets(rows, [src("sheet", TS.parseTeam("Kingambit @ Leftovers"))]);
    check("attach sets: rows that have a set keep it", rows.find((r) => r.pokemon === "Kingambit").set.item === "Black Glasses" &&
      same(before, [[]]));
  }

  {
    // every saved Pinecord sheet, as the site reads them (index.json "fixes" before "sheets"): each side with a
    // sheet gets a set for all its Pokémon. Week 1: Zololab's paste has Vaporeon (game: Scrafty), FingerStripes'
    // Jirachi (game: Suicune); those two come from the hand-made files.
    const index = await (await fetch("../site/ppppp/games/index.json")).json();
    const withSheets = index.games.filter((g) => (g.sheets || []).length);
    let sides = 0, full = 0;
    const pieced = [];
    for (const g of withSheets) {
      const rows = RS.gameRows({ ...(await (await fetch(`../site/ppppp/games/${g.id}.json`)).json()), illusion: g.illusion });
      const files = [...(g.fixes || []).map((p) => [p, ".fix", "pieced"]), ...g.sheets.map((p) => [p, "", "sheet"])];
      const sources = await Promise.all(files.map(async ([player, ext, from]) =>
        ({ gameId: g.id, player, from, sets: TS.parseTeam(await (await fetch(`../site/ppppp/mock/${g.id}-${player}${ext}.txt`)).text()) })));
      TS.attachSets(rows, sources);
      for (const player of g.sheets) {
        const side = rows.filter((r) => TS.toID(r.player) === TS.toID(player));
        sides++;
        if (side.length && side.every((r) => r.set)) full++;
        pieced.push(...side.filter((r) => r.set_from === "pieced").map((r) => r.pokemon));
      }
    }
    // no fixed count: tests/test_tools.py (TeamSheets) checks every saved sheet file is listed and has its game
    check("library sheets: every side with a sheet gets a set for every Pokémon", sides >= 66 && full === sides, `${full} of ${sides}`);
    check("library sheets: the hand-made sets are Week 1's Scrafty and Suicune", same(pieced.sort(), ["Scrafty", "Suicune"]), JSON.stringify(pieced));
  }

  {
    // the Pokémon tab's season sets: one per player and set, moves in any order, most games first
    const S = (t) => TS.parseTeam(t)[0];
    const a = S("Latios @ Choice Scarf\nAbility: Levitate\nEVs: 4 HP / 252 SpA / 252 Spe\nTimid Nature\n- Draco Meteor\n- Ice Beam");
    const a2 = S("Latios @ Choice Scarf\nAbility: Levitate\nEVs: 4 HP / 252 SpA / 252 Spe\nTimid Nature\n- Ice Beam\n- Draco Meteor");
    const b = S("Latios @ Choice Specs\nAbility: Levitate\n- Draco Meteor");
    const rs = [{ player: "Zolo", set: b, set_from: "pieced", replay_id: "w1" }, { player: "zolo", set: a, replay_id: "w2" },
      { player: "Zolo", set: a2, replay_id: "w3" }, { player: "Other", set: a, replay_id: "w3" }, { player: "Zolo", replay_id: "w4" }];
    const got = window.League.monSets(rs, TS.toID, (r) => r.replay_id.replace("w", "Week "));
    check("season sets: grouped by player and set, moves in any order, most games first", same(got.map((s) => [s.player, s.games, s.weeks, s.from]),
      [["zolo", 2, ["Week 2", "Week 3"], "sheet"], ["Zolo", 1, ["Week 1"], "pieced"], ["Other", 1, ["Week 3"], "sheet"]]), JSON.stringify(got));
    check("spread text: nature and EVs; nothing for a set with no EVs line", window.League.spreadText(a) === "Timid, 4 HP / 252 SpA / 252 Spe" &&
      window.League.spreadText(b) === "", window.League.spreadText(a));
  }

  // ---- link parsing ----
  const LINKS = [
    ["https://replay.pokemonshowdown.com/gen9randombattle-2704944065", "gen9randombattle-2704944065"],
    ["https://replay.pokemonshowdown.com/gen9ou-2704944065?p2", "gen9ou-2704944065"],
    ["replay.pokemonshowdown.com/gen9ou-123.json", "gen9ou-123"],
    ["https://replay.pokemonshowdown.com/smogtours-gen9ou-812345", "smogtours-gen9ou-812345"],
    ["https://replay.pokemonshowdown.com/gen9ou-2704944065-abc123xyzpw", "gen9ou-2704944065-abc123xyzpw"],
    ["https://example.com/not-a-replay", null],
    ["hello", null],
    ["video-d5ivr2s_7de", "video-d5ivr2s_7de"],   // a stored game rebuilt from its stream (tools/add_game.py)
    ["video-short", null],
    ["video-ddgy3ibsdpw-g2", "video-ddgy3ibsdpw-g2"],   // the second game of a video that holds a whole set
    ["video-ddgy3ibsdpw-x2", null],
  ];
  for (const [input, want] of LINKS) {
    const got = RS.replayIdFrom(input);
    check(`link: ${input}`, got === want, `got ${got}`);
  }
  check("video game: replay_url is the video", RS.gameRows({ id: "video-d5ivr2s_7de", video: "https://youtu.be/d5iVr2s_7dE",
    log: ["|player|p1|A|", "|player|p2|B|", "|poke|p1|Pikachu|", "|poke|p2|Eevee|", "|start",
      "|switch|p1a: Pikachu|Pikachu|100/100", "|switch|p2a: Eevee|Eevee|100/100", "|turn|1", "|win|A"].join("\n") })[0].replay_url === "https://youtu.be/d5iVr2s_7dE");
  check("links: pasted block with duplicates", same(RS.replayIdsFromText(
    "gen9ou-1, https://replay.pokemonshowdown.com/gen9ou-2\n\ngen9ou-1 junk"), ["gen9ou-1", "gen9ou-2"]));

  // ---- how each game ended: [end_reason, turns] from the last -message / |win| / |turn| lines ----
  const ENDS = {
    "gen9championsvgc2026regmb-2691886643": ["normal", 11], "gen9championsvgc2026regmb-2691890620": ["normal", 10],
    "gen9championsvgc2026regmb-2688661099": ["normal", 7], "gen9championsvgc2026regmbbo3-2685575238": ["normal", 5],
    "gen9randombattle-2704944065": ["normal", 19], "gen9nationaldex-2705111047": ["normal", 19],
    "gen9nationaldex-2705121899": ["timer", 3], "gen9nationaldex-2705117998": ["timer", 22],
  };
  for (const [id, want] of Object.entries(ENDS)) {
    const rows = RS.gameRows(await (await fetch(`fixtures/${id}.json`)).json());
    const got = [...new Set(rows.map((r) => r.end_reason + "/" + r.turns))];
    check(`${id}: end reason, turns`, same(got, [want.join("/")]), `got ${got}`);
  }
  const endOf = (tail) => RS.parseBattle(HEAD + tail);
  const ff = endOf("|turn|2\n|-message|Bob forfeited.\n|win|Alice");
  check("end: forfeit", ff.endReason === "forfeit" && ff.turns === 2 && ff.winner === "Alice", JSON.stringify(ff.endReason));
  check("end: tie", endOf("|turn|4\n|tie").endReason === "tie" && endOf("|turn|4\n|tie").turns === 4);
  check("end: no |win| -> unfinished", endOf("|turn|2").endReason === "unfinished");
  check("end: chat line naming 'inactivity' is not a timer loss",
    endOf("|-message|Bob lost due to inactivity. lol\n|win|Alice").endReason === "normal");

  // ---- hazards, hand-counted: [hazard %, hazard KOs, set, removed] per brought Pokemon with any,
  //      and hazard turns per player ----
  const HAZARD_CASES = {
    // Garchomp: Stealth Rock + 3 Spikes; all 134% it dealt was rocks/spikes, none of it a KO
    "gen9nationaldex-2705111047": { mons: { "jinrachi|Garchomp": [134, 0, 4, 0] },
      turns: { jinrachi: 11, flomarV2: 0 } },
    // Garchomp's rocks (turn 11) Rapid Spun away by Terapagos on turn 13
    "gen9nationaldex-2705117998": { mons: { "RevivalSludge24|Garchomp": [0, 0, 1, 0], "Phlegathon|Terapagos": [0, 0, 0, 1] },
      turns: { RevivalSludge24: 2, Phlegathon: 0 } },
  };
  for (const [id, exp] of Object.entries(HAZARD_CASES)) {
    const rows = RS.gameRows(await (await fetch(`fixtures/${id}.json`)).json());
    const got = {}, turns = {};
    for (const r of rows) {
      turns[r.player] = r.hazard_turns;
      const v = [r.hazard_damage_pct, r.hazard_kills, r.hazards_set, r.hazards_removed];
      if (r.brought && v.some((x) => x)) got[`${r.player}|${r.pokemon}`] = v;
    }
    check(`${id}: hazards per Pokémon`, same(got, exp.mons), `expected ${JSON.stringify(exp.mons)}\ngot      ${JSON.stringify(got)}`);
    check(`${id}: hazard turns`, same(turns, exp.turns), JSON.stringify(turns));
  }
  const cc = RS.parseBattle(HEAD + `|move|p2a: Victim|Stealth Rock|p1a: Burner
|-sidestart|p1: Alice|move: Stealth Rock
|turn|2
|move|p1b: Rocker|Court Change|p1b: Rocker
|-swapsideconditions
|-activate|p1b: Rocker|move: Court Change
|turn|3
|switch|p2a: Third|Charizard, L50|20/100
|-damage|p2a: Third|0 fnt|[from] Stealth Rock
|faint|p2a: Third`);
  const rocker = cc.stats.get("p1: Rocker");
  check("hazards: Court Change user gets the swapped rocks' KO and damage",
    rocker.hazardKills === 1 && rocker.passive === 1 && cc.damage.get("p1: Rocker").hazard === 20 &&
    cc.stats.get("p2: Victim").hazardsSet === 1, JSON.stringify([rocker, cc.damage.get("p1: Rocker")]));
  check("hazards: turns up follow the swap", same(cc.hazardTurns, { p1: 2, p2: 1 }), JSON.stringify(cc.hazardTurns));
  const defog = RS.parseBattle(HEAD + `|move|p2a: Victim|Spikes|p1a: Burner
|-sidestart|p1: Alice|Spikes
|move|p1a: Burner|Stealth Rock|p2a: Victim
|-sidestart|p2: Bob|move: Stealth Rock
|turn|2
|move|p2b: Other|Defog|p1a: Burner
|-sideend|p1: Alice|Spikes|[from] move: Defog|[of] p2b: Other
|-sideend|p2: Bob|Stealth Rock|[from] move: Defog|[of] p2b: Other
|turn|3`);
  check("hazards: Defog counts only its own side", defog.stats.get("p2: Other").hazardsRemoved === 1 &&
    defog.stats.get("p1: Burner").hazardsSet === 1 && same(defog.hazardTurns, { p1: 1, p2: 1 }),
    JSON.stringify([defog.stats.get("p2: Other"), defog.hazardTurns]));

  // ---- healing and switches, hand-counted from gen9nationaldex-2705117998 ----
  {
    const rows = RS.gameRows(await (await fetch("fixtures/gen9nationaldex-2705117998.json")).json());
    const got = {};
    for (const r of rows) {
      const v = [r.healing_pct, r.healing_given_pct, r.switches, r.pivots, r.forced_out, r.faint_switch_ins];
      if (r.brought && v.some((x) => x)) got[r.pokemon] = v;
    }
    // Leftovers: Kingambit 6+7+6, Zamazenta 6+6+6+6+7; Terapagos' Tera Shift refill isn't healing.
    // Kyurem, Zamazenta, Latios switched out once each; Tapu Koko U-turned; 7 came in after a KO.
    const exp = { Kingambit: [19, 0, 0, 0, 0, 0], Zamazenta: [31, 0, 1, 0, 0, 1], Kyurem: [0, 0, 1, 0, 0, 0],
      Latios: [0, 0, 1, 0, 0, 1], "Tapu Koko": [0, 0, 0, 1, 0, 1], Dragonite: [0, 0, 0, 0, 0, 1],
      Garchomp: [0, 0, 0, 0, 0, 1], Mimikyu: [0, 0, 0, 0, 0, 1], Terapagos: [0, 0, 0, 0, 0, 1] };
    check("2705117998: healing and switches", same(got, exp), `expected ${JSON.stringify(exp)}\ngot      ${JSON.stringify(got)}`);
    check("2705117998: no hidden Zoroark", rows.every((r) => r.hidden_zoroark === 0));
    // local version: Showdown requests are refused before fetch is called
    RS.setLocalOnly(true);
    let called = false;
    const local = await RS.fetchReplay("x-1", async () => { called = true; return { ok: true, status: 200, json: async () => ({}) }; }, 50)
      .then(() => "loaded", (e) => e.message);
    RS.setLocalOnly(false);
    check("local version: no Showdown request", !called && /isn't contacted/.test(local), local);
    // game library: a stored game loads from site/ppppp/games/, even in the local version
    RS.setLibrary(["x-2"]);
    RS.setLocalOnly(true);
    const asked = [];
    const stored = await RS.fetchReplay("x-2", async (url) => { asked.push(url); return { ok: true, status: 200, json: async () => ({ id: "x-2" }) }; }, 50)
      .then((r) => r.id, (e) => e.message);
    RS.setLocalOnly(false);
    RS.setLibrary([]);
    check("game library: loads the stored copy", stored === "x-2" && asked.join() === "games/x-2.json", `${stored} ${asked}`);
    // team preview shows 'Zamazenta-*'; the base form Zamazenta came in, so it's one brought row, not two
    const p2 = rows.filter((r) => r.player === "RevivalSludge24").map((r) => r.pokemon + (r.brought ? "" : " (not brought)"));
    check("2705117998: 'Zamazenta-*' matches base Zamazenta", p2.length === 6 && p2.includes("Zamazenta"), JSON.stringify(p2));
  }
  {
    const b = RS.parseBattle(HEAD + `|move|p1a: Burner|Wish|p1a: Burner
|move|p2a: Victim|Earthquake|p1a: Burner
|-damage|p1a: Burner|40/100
|-damage|p1b: Rocker|50/100
|move|p2b: Other|Giga Drain|p1b: Rocker
|-damage|p1b: Rocker|30/100
|-heal|p2b: Other|100/100|[from] drain|[of] p1b: Rocker
|turn|2
|-heal|p1a: Burner|90/100|[from] move: Wish|[wisher] Burner
|move|p1b: Rocker|Heal Pulse|p1a: Burner
|-heal|p1a: Burner|100/100
|move|p1b: Rocker|Rest|p1b: Rocker
|-status|p1b: Rocker|slp|[from] move: Rest
|-heal|p1b: Rocker|100/100 slp|[silent]
|move|p2a: Victim|Earthquake|p1a: Burner
|-damage|p1a: Burner|60/100
|-damage|p2b: Other|80/100
|move|p1b: Rocker|Healing Wish|p1b: Rocker
|faint|p1b: Rocker
|turn|3
|switch|p1b: Third|Clefable, L50|100/100
|detailschange|p1b: Third|Clefable, L50
|-heal|p1b: Third|100/100|[silent]
|move|p1a: Burner|Wish|p1a: Burner
|switch|p1a: Fourth|Blissey, L50|50/100
|-heal|p1a: Fourth|100/100|[from] move: Healing Wish
|turn|4
|-heal|p1a: Fourth|100/100|[from] move: Wish|[wisher] Burner`);
    const heal = (k) => b.healing.get(k) || { self: 0, given: 0 };
    // Burner: Wish on itself 50; Rocker: Heal Pulse 10 + Healing Wish 50 given, Rest 70 self; Other: drain 0
    // (it was at 100) then nothing; Third's forme-change refill and Fourth's capped Wish don't count
    check("healing: self vs given, by source", same(heal("p1: Burner"), { self: 50, given: 0 }) &&
      same(heal("p1: Rocker"), { self: 70, given: 60 }) && same(heal("p2: Other"), { self: 0, given: 0 }) &&
      same(heal("p1: Third"), { self: 0, given: 0 }), JSON.stringify([...b.healing]));
    check("healing: rows split self / given", b.heals.filter(([h]) => h === "p1: Rocker").length === 3, JSON.stringify(b.heals));
  }
  {
    const b = RS.parseBattle(HEAD + `|move|p2a: Victim|Leech Seed|p1a: Burner
|-start|p1a: Burner|move: Leech Seed
|-damage|p2a: Victim|70/100
|-damage|p1a: Burner|88/100|[from] Leech Seed|[of] p2a: Victim
|-heal|p2a: Victim|82/100|[silent]
|turn|2`);
    check("healing: Leech Seed heals the seeder (logged [silent])", same(b.healing.get("p2: Victim"), { self: 12, given: 0 }),
      JSON.stringify([...b.healing]));
  }
  {
    const b = RS.parseBattle(HEAD + `|move|p1a: Burner|U-turn|p2a: Victim
|-damage|p2a: Victim|80/100
|switch|p1a: Fourth|Blissey, L50|100/100|[from] U-turn
|move|p2a: Victim|Roar|p1a: Fourth
|drag|p1a: Burner|Sableye, L50|100/100
|turn|2
|switch|p2a: Fifth|Kingambit, L50|100/100
|move|p1a: Burner|Tackle|p2a: Fifth
|-enditem|p2a: Fifth|Eject Button
|switch|p2a: Victim|Garchomp, L50|80/100
|move|p2b: Other|Knock Off|p1b: Rocker
|-enditem|p1b: Rocker|Eject Button|[from] move: Knock Off|[of] p2b: Other
|move|p2a: Victim|Earthquake|p1b: Rocker
|-damage|p1b: Rocker|0 fnt
|faint|p1b: Rocker
|upkeep
|switch|p1b: Third|Clefable, L50|100/100
|turn|3`);
    const sw = (k) => { const s = b.stats.get(k); return [s.switches, s.pivots, s.forcedOut, s.faintSwitchIns]; };
    check("switches: pivot, dragged, ejected, voluntary, in after KO", same(sw("p1: Burner"), [0, 1, 0, 0]) &&
      same(sw("p1: Fourth"), [0, 0, 1, 0]) && same(sw("p2: Victim"), [1, 0, 0, 0]) && same(sw("p2: Fifth"), [0, 0, 1, 0]) &&
      same(sw("p1: Third"), [0, 0, 0, 1]) && same(sw("p1: Rocker"), [0, 0, 0, 0]),
      JSON.stringify([...b.stats].map(([k, s]) => [k, s.switches, s.pivots, s.forcedOut, s.faintSwitchIns])));
  }
  {
    const zoro = (switchIn) => RS.parseBattle(`|player|p1|Alice|
|player|p2|Bob|
|poke|p1|Zoroark-Hisui, L50|
|poke|p1|Gardevoir, L50|
|poke|p2|Garchomp, L50|
|switch|p1a: Gardy|Gardevoir, L50|100/100
|switch|p2a: Foe|Garchomp, L50|100/100
|turn|1
${switchIn}`).hiddenZoroark;
    check("hidden Zoroark: flagged when it never shows itself", same(zoro(""), { p1: true, p2: false }));
    check("hidden Zoroark: not flagged once revealed",
      same(zoro("|replace|p1a: Zoro|Zoroark-Hisui, L50"), { p1: false, p2: false }));
    // brought 1 of 2 and that one was seen: Zoroark stayed home
    check("hidden Zoroark: not flagged when as many were seen as brought",
      same(zoro("|teamsize|p1|1").p1, false) && same(zoro("|teamsize|p1|2").p1, true));
  }
  // ---- hidden Zoroark: stints read as Zoroark (opts.illusion) and illusion.js's checks ----
  {
    // Zoroark (shown as Gardevoir, stint 1) burns Garchomp (10%) and KOs Foe2 with Night Daze; the real Gardevoir
    // (stint 3) comes in at 100% after "Gardevoir" left at 60%, then KOs Garchomp with Moonblast
    const log = `|player|p1|Alice|
|player|p2|Bob|
|poke|p1|Zoroark, L50|
|poke|p1|Gardevoir, L50|
|poke|p1|Blissey, L50|
|poke|p2|Garchomp, L50|
|poke|p2|Ferrothorn, L50|
|teamsize|p1|3
|switch|p1a: Gardy|Gardevoir, L50|100/100
|switch|p2a: Foe|Garchomp, L50|100/100
|turn|1
|move|p1a: Gardy|Will-O-Wisp|p2a: Foe
|-status|p2a: Foe|brn
|move|p2a: Foe|Stealth Rock|p1a: Gardy
|-damage|p2a: Foe|90/100 brn|[from] brn
|turn|2
|switch|p2a: Foe2|Ferrothorn, L50|100/100
|move|p1a: Gardy|Night Daze|p2a: Foe2
|-damage|p2a: Foe2|0 fnt
|faint|p2a: Foe2
|-damage|p1a: Gardy|60/100|[from] Life Orb
|switch|p2a: Foe|Garchomp, L50|90/100 brn
|turn|3
|switch|p1a: Blob|Blissey, L50|100/100
|-damage|p1a: Blob|88/100|[from] Stealth Rock
|move|p2a: Foe|Earthquake|p1a: Blob
|-damage|p1a: Blob|50/100
|turn|4
|switch|p1a: Gardy|Gardevoir, L50|100/100
|-damage|p1a: Gardy|88/100|[from] Stealth Rock
|move|p1a: Gardy|Moonblast|p2a: Foe
|-damage|p2a: Foe|0 fnt
|faint|p2a: Foe
|win|Alice`;
    const plain = RS.parseBattle(log), moved = RS.parseBattle(log, { illusion: { p1: [1] } });
    const k = (b, key) => { const s = b.stats.get(key) || {}; return [s.direct || 0, s.passive || 0, s.deaths || 0]; };
    check("illusion pick: disguised kill moves to Zoroark", same(k(plain, "p1: Gardy"), [2, 0, 0]) &&
      same(k(moved, "p1: Zoroark"), [1, 0, 0]) && same(k(moved, "p1: Gardy"), [1, 0, 0]),
      JSON.stringify([...moved.stats].map(([key, s]) => [key, s.direct, s.passive, s.deaths])));
    check("illusion pick: burn, Life Orb and moves go with it", same(moved.damage.get("p1: Zoroark"), { dealt: 110, taken: 40, hazard: 0 }) &&
      [...moved.moves.get("p1: Zoroark").keys()].join() === "Will-O-Wisp,Night Daze,Burn (status)" &&
      [...moved.moves.get("p1: Gardy").keys()].join() === "Moonblast",
      JSON.stringify([moved.damage.get("p1: Zoroark"), [...moved.moves.get("p1: Zoroark").keys()]]));
    check("illusion pick: still flagged as hidden", moved.hiddenZoroark.p1 === true && moved.species.get("p1: Zoroark") === "Zoroark");

    const learn = Illusion.parseLearnsets({ zoroark: "willowisp nightdaze uturn", gardevoir: "willowisp moonblast",
      blissey: "softboiled", garchomp: "earthquake stealthrock", ferrothorn: "leechseed" });
    const a = Illusion.analyze(plain.illusion.p1, learn, null);
    const v = Object.fromEntries(a.stints.map((s) => [s.n, s.verdict]));
    // stint 1: Gardevoir can't learn Night Daze; 2 (Blissey): hit by Earthquake; 3: Zoroark can't learn Moonblast
    check("illusion check: proof, hit, move", same(v, { 1: "zoroark", 2: "not", 3: "not" }) && same(a.proven, [1]),
      JSON.stringify(a.stints.map((s) => [s.n, s.verdict, s.why])));
    // without Night Daze: stint 1 left at 60%, stint 3 came in at 100% (no Regenerator), so one of them was Zoroark;
    // stint 3 used Moonblast, so it's stint 1
    const hp = Illusion.analyze(RS.parseBattle(log.replace("Night Daze", "Will-O-Wisp")).illusion.p1, learn, null);
    check("illusion check: HP that doesn't carry over", same(hp.proven, [1]) && /left on turn 3 at 60%/.test(hp.stints[0].why),
      JSON.stringify(hp.stints.map((s) => [s.n, s.verdict, s.why])));
    // with nothing to go on, every stint that wasn't hit stays a maybe and nothing is moved
    const none = Illusion.analyze(RS.parseBattle(log.replace("Night Daze", "Will-O-Wisp").replace("60/100|[from] Life Orb", "100/100|[from] Life Orb")).illusion.p1, learn, null);
    check("illusion check: no proof, no pick", same(none.proven, []) && none.stints[0].verdict === "maybe",
      JSON.stringify(none.stints.map((s) => [s.n, s.verdict, s.why])));
  }
  {
    // gen9nationaldex-2696941700: nezergy's Zoroark-Hisui never revealed; "Donphan" used Shadow Ball (stint 1,
    // turns 1-3) and U-turn (stint 8, turn 10), which Donphan can't learn. Hand-counted: Zoroark-Hisui KOs
    // Rotom-Heat (turn 2, Shadow Ball); Donphan KOs Slowking (turn 28) and faints (turn 29).
    const replay = await (await fetch("fixtures/gen9nationaldex-2696941700.json")).json();
    const learn = await Illusion.loadLearnsets("../site/data/learnsets.json");
    const dex = await (await fetch("../site/data/pokedex.json")).json();
    const b = RS.parseBattle(replay.log);
    const a = Illusion.analyze(b.illusion.p1, learn, dex);
    check("2696941700: stints 1 and 8 proven Zoroark", same(a.proven, [1, 8]),
      JSON.stringify(a.stints.filter((s) => s.verdict !== "not").map((s) => [s.n, s.shown, s.verdict, s.why])));
    const rows = RS.gameRows({ ...replay, illusion: { p1: a.proven } });
    const r = (sp) => rows.find((x) => x.player === "nezergy" && x.pokemon === sp) || {};
    check("2696941700: Zoroark-Hisui 1 kill, Donphan 1 kill 1 death",
      same([r("Zoroark-Hisui").kills, r("Zoroark-Hisui").deaths, r("Zoroark-Hisui").brought, r("Donphan").kills, r("Donphan").deaths], [1, 0, 1, 1, 1]),
      JSON.stringify(rows.filter((x) => x.player === "nezergy").map((x) => [x.pokemon, x.kills, x.deaths, x.brought])));
  }
  {
    const b = RS.parseBattle(HEAD + `|move|p2a: Victim|Earthquake|p1a: Burner
|-damage|p1a: Burner|40/100
|-activate|p1a: Burner|ability: Emergency Exit
|switch|p1a: Fourth|Blissey, L50|50/100
|turn|2
|-enditem|p2b: Other|Eject Pack
|turn|3
|switch|p2b: Fifth|Kingambit, L50|100/100
|move|p1b: Rocker|Surf|p2a: Victim
|-damage|p2a: Victim|60/100
|-heal|p1a: Fourth|100/100|[from] ability: Water Absorb|[of] p1b: Rocker
|move|p1b: Rocker|Parting Shot|p2a: Victim|[zeffect]
|-activate|p1b: Rocker|healreplacement
|switch|p1b: Third|Clefable, L50|100/100|[from] Parting Shot
|-heal|p1b: Third|100/100|[from] move: Parting Shot|[zeffect]`);
    const st = (k) => { const s = b.stats.get(k); return [s.switches, s.forcedOut]; };
    check("switches: Emergency Exit is forced; an unused eject expires at the turn's end",
      same(st("p1: Burner"), [0, 1]) && same(st("p2: Other"), [1, 0]), JSON.stringify([st("p1: Burner"), st("p2: Other")]));
    // Third came in at 100, so the Z heal restores 0; Water Absorb from an ally's Surf counts for the holder
    check("healing: Water Absorb [of] an ally is not healing given", !b.heals.some(([h]) => h === "p1: Rocker") &&
      same(b.healing.get("p1: Fourth"), { self: 50, given: 0 }),
      JSON.stringify(b.heals));
  }
  {
    const b = RS.parseBattle(HEAD + `|move|p1a: Burner|Tackle|p1b: Rocker
|-damage|p1b: Rocker|30/100
|move|p1b: Rocker|Memento|p2a: Victim|[zeffect]
|-activate|p1b: Rocker|healreplacement
|faint|p1b: Rocker
|upkeep
|switch|p1b: Third|Clefable, L50|40/100
|-heal|p1b: Third|100/100|[from] move: Memento|[zeffect]`);
    check("healing: Z-Memento's heal is given by the Memento user", same(b.healing.get("p1: Rocker"), { self: 0, given: 60 }),
      JSON.stringify([...b.healing]));
  }
  {
    // healing in HP: own max HP for self-healing, the teammate's for healing given
    const rows = [
      { replay_id: "g", player: "A", opponent: "B", mon_key: "p1: H", max_hp: 400, damage_taken_pct: 0,
        healing_pct: 25, heals_given: [["p1: T", 50]] },
      { replay_id: "g", player: "A", opponent: "B", mon_key: "p1: T", max_hp: 300, damage_taken_pct: 0,
        healing_pct: 0, heals_given: [] },
    ];
    RS.addDamageHp(rows);
    check("healing HP: self x own max, given x teammate's max", rows[0].healing_hp === 100 && rows[0].healing_given_hp === 150 &&
      rows[1].healing_given_hp === 0, JSON.stringify(rows.map((r) => [r.healing_hp, r.healing_given_hp])));
  }

  // ---- luck: event counts from real replays (hand-counted from each log; unlisted brought Pokemon all 0) ----
  const LUCK_FIELDS = ["crits", "crits_taken", "misses", "dodges", "full_paras", "sleep_turns", "flinched", "confusion_hits", "procs"];
  const LUCK_REAL = {
    // Skeledirge's 2 Torch Song crits; Gardevoir's Focus Blast misses Snorlax; Snorlax sleeps 3 turns (Rest);
    // Pelipper's Scald burns Snorlax (Shedinja's Will-O-Wisp is a status move, not a secondary)
    "gen9nationaldex-2705099074": {
      "keiner23|Skeledirge": { crits: 2 }, "Mrfarofazeze|Snorlax": { crits_taken: 1, dodges: 1, sleep_turns: 3 },
      "Mrfarofazeze|Kingambit": { crits_taken: 1 }, "keiner23|Gardevoir": { misses: 1 }, "keiner23|Pelipper": { procs: 1 } },
    // the disguised Zoroark-Hisui sleeps 2 turns from Spore; Garchomp sleeps 1 turn and wakes; Flame Body is an ability
    "gen9nationaldex-2705111047": { "jinrachi|Zoroark-Hisui": { sleep_turns: 2 }, "jinrachi|Garchomp": { sleep_turns: 1 } },
    "gen9nationaldex-2705117998": {},
    "gen9nationaldex-2705121899": {},
  };
  for (const [id, exp] of Object.entries(LUCK_REAL)) {
    let replay;
    try {
      replay = await (await fetch(`fixtures/${id}.json`)).json();
    } catch (e) {
      check(`${id}: load fixture`, false, String(e));
      continue;
    }
    const got = {}, want = {};
    for (const r of RS.gameRows(replay).filter((r) => r.brought)) {
      const k = r.player + "|" + r.pokemon;
      got[k] = Object.fromEntries(LUCK_FIELDS.map((f) => [f, r[f]]));
      want[k] = Object.fromEntries(LUCK_FIELDS.map((f) => [f, (exp[k] || {})[f] || 0]));
    }
    const diff = Object.keys(want).filter((k) => !same(got[k], want[k]));
    check(`${id}: luck counts`, !diff.length, diff.map((k) => `${k}: expected ${JSON.stringify(want[k])} got ${JSON.stringify(got[k])}`).join("\n"));
  }

  // ---- luck: scoring with a small move table (values worked out by hand from the odds) ----
  const LK = window.Luck;
  const L_MOVES = {
    hurricane: { accuracy: 70, category: "Special", secondary: { chance: 30, volatileStatus: "confusion" } },
    tackle: { accuracy: 100, category: "Physical" },
    stoneedge: { accuracy: 80, category: "Physical", critRatio: 2 },
    scald: { accuracy: 100, category: "Special", secondary: { chance: 30, status: "brn" } },
    ironhead: { accuracy: 100, category: "Physical", secondary: { chance: 30, volatileStatus: "flinch" } },
    toxic: { accuracy: 90, category: "Status" }, spore: { accuracy: 100, category: "Status" },
    protect: { accuracy: true, category: "Status" }, rest: { accuracy: true, category: "Status" },
    focusenergy: { accuracy: true, category: "Status" },
    seismictoss: { accuracy: 100, category: "Physical", damage: "level" },
    focusblast: { accuracy: 70, category: "Special", secondary: { chance: 10, boosts: { spd: -1 } } },
    tripleaxel: { accuracy: 90, category: "Physical", multihit: 3, multiaccuracy: true },
    bulletseed: { accuracy: 100, category: "Physical", multihit: [2, 5] },
  };
  const L_DEX = { pelipper: { types: ["Water", "Flying"] }, garchomp: { types: ["Dragon", "Ground"] },
    toxapex: { types: ["Poison", "Water"] }, heatran: { types: ["Fire", "Steel"] },
    dragonite: { types: ["Dragon", "Flying"], abilities: { 0: "Inner Focus", H: "Multiscale" } },
    togekiss: { types: ["Fairy", "Flying"], abilities: { 0: "Hustle", 1: "Serene Grace", H: "Super Luck" } } };
  const lhead = (a = "Pelipper, L50|100/100", b = "Garchomp, L50|100/100") =>
    `|player|p1|Alice|\n|player|p2|Bob|\n|switch|p1a: A|${a}\n|switch|p2a: B|${b}\n|turn|1\n`;
  const luckOf = (log, sets) => {
    const { byMon } = LK.scoreGame(RS.parseBattle(log).rolls, { moves: L_MOVES, dex: L_DEX }, sets);
    return Object.fromEntries([...byMon].map(([k, v]) => [k, [Math.round(v.luck * 1000) / 1000, Math.round(v.against * 1000) / 1000]]));
  };
  const hitB = "|-damage|p2a: B|60/100";
  const LUCK_CASES = {
    "70% move hits: +0.3 (and a normal hit -1/24)": [lhead() + `|move|p1a: A|Hurricane|p2a: B\n${hitB}`,
      { "p1: A": [0.258, 0], "p2: B": [0, 0.258] }],
    "70% move misses: -0.7": [lhead() + "|move|p1a: A|Hurricane|p2a: B|[miss]\n|-miss|p1a: A|p2a: B",
      { "p1: A": [-0.7, 0], "p2: B": [0, -0.7] }],
    "Hurricane in rain can't miss": [lhead() + `|-weather|RainDance\n|move|p1a: A|Hurricane|p2a: B\n${hitB}`,
      { "p1: A": [-0.042, 0], "p2: B": [0, -0.042] }],
    "Protect: no accuracy roll": [lhead() + "|move|p2a: B|Protect|p2a: B\n|-singleturn|p2a: B|Protect\n" +
      "|move|p1a: A|Hurricane|p2a: B\n|-activate|p2a: B|move: Protect", {}],
    "crit: +23/24": [lhead() + `|move|p1a: A|Tackle|p2a: B\n|-crit|p2a: B\n${hitB}`, { "p1: A": [0.958, 0], "p2: B": [0, 0.958] }],
    "Stone Edge: 80% hit + 1/8 crit": [lhead() + `|move|p1a: A|Stone Edge|p2a: B\n|-crit|p2a: B\n${hitB}`,
      { "p1: A": [1.075, 0], "p2: B": [0, 1.075] }],
    "Focus Energy + Stone Edge always crits": [lhead() + "|move|p1a: A|Focus Energy|p1a: A\n|-start|p1a: A|move: Focus Energy\n" +
      `|turn|2\n|move|p1a: A|Stone Edge|p2a: B\n|-crit|p2a: B\n${hitB}`, { "p1: A": [0.2, 0], "p2: B": [0, 0.2] }],
    "Seismic Toss: no crit roll": [lhead() + `|move|p1a: A|Seismic Toss|p2a: B\n${hitB}`, {}],
    "Scald burns: +0.7": [lhead() + `|move|p1a: A|Scald|p2a: B\n${hitB}\n|-status|p2a: B|brn`,
      { "p1: A": [0.658, 0], "p2: B": [0, 0.658] }],
    "Scald doesn't burn: -0.3": [lhead() + `|move|p1a: A|Scald|p2a: B\n${hitB}`, { "p1: A": [-0.342, 0], "p2: B": [0, -0.342] }],
    "Scald on a Fire type: no burn roll": [lhead(undefined, "Heatran, L50|100/100") + `|move|p1a: A|Scald|p2a: B\n${hitB}`,
      { "p1: A": [-0.042, 0], "p2: B": [0, -0.042] }],
    "Scald on a statused target: no burn roll": [lhead(undefined, "Garchomp, L50|100/100 par") + `|move|p1a: A|Scald|p2a: B\n${hitB}`,
      { "p1: A": [-0.042, 0], "p2: B": [0, -0.042] }],
    "Iron Head flinches: +0.7": [lhead() + `|move|p1a: A|Iron Head|p2a: B\n${hitB}\n|cant|p2a: B|flinch`,
      { "p1: A": [0.658, 0], "p2: B": [0, 0.658] }],
    "Iron Head, target moves after: -0.3": [lhead() + `|move|p1a: A|Iron Head|p2a: B\n${hitB}\n|move|p2a: B|Tackle|p1a: A\n|-damage|p1a: A|50/100`,
      { "p1: A": [-0.342, -0.042], "p2: B": [-0.042, -0.342] }],
    "Iron Head after the target moved: no flinch roll": [lhead() + `|move|p2a: B|Tackle|p1a: A\n|-damage|p1a: A|50/100\n|move|p1a: A|Iron Head|p2a: B\n${hitB}`,
      { "p1: A": [-0.042, -0.042], "p2: B": [-0.042, -0.042] }],
    "paralysis: full para -0.75, moving +0.25": [lhead("Pelipper, L50|100/100 par") +
      "|cant|p1a: A|par\n|turn|2\n|move|p1a: A|Protect|p1a: A", { "p1: A": [-0.5, 0] }],
    "sleep: 1st turn no roll, stays asleep on the 2nd -1/3, wakes on the 3rd +1/2": [lhead() +
      "|move|p2a: B|Spore|p1a: A\n|-status|p1a: A|slp|[from] move: Spore\n|turn|2\n|cant|p1a: A|slp\n|turn|3\n|cant|p1a: A|slp\n" +
      "|turn|4\n|-curestatus|p1a: A|slp|[msg]\n|move|p1a: A|Protect|p1a: A", { "p1: A": [0.167, 0] }],
    "Rest: fixed sleep, no luck": [lhead() + "|move|p1a: A|Rest|p1a: A\n|-status|p1a: A|slp|[from] move: Rest\n|turn|2\n" +
      "|cant|p1a: A|slp\n|turn|3\n|cant|p1a: A|slp\n|turn|4\n|-curestatus|p1a: A|slp|[msg]\n|move|p1a: A|Protect|p1a: A", {}],
    "Chesto Berry wake-up isn't a roll": [lhead() + "|move|p2a: B|Spore|p1a: A\n|-status|p1a: A|slp|[from] move: Spore\n|turn|2\n" +
      "|cant|p1a: A|slp\n|turn|3\n|-enditem|p1a: A|Chesto Berry|[eat]\n|-curestatus|p1a: A|slp|[msg]\n|move|p1a: A|Protect|p1a: A", {}],
    "confusion: self-hit -0.67, passing +0.33": [lhead() + "|-activate|p1a: A|confusion\n|-damage|p1a: A|80/100|[from] confusion\n" +
      "|turn|2\n|-activate|p1a: A|confusion\n|move|p1a: A|Protect|p1a: A", { "p1: A": [-0.34, 0] }],
    "freeze: stays frozen -0.2, thaws +0.8": [lhead("Pelipper, L50|100/100 frz") + "|cant|p1a: A|frz\n|turn|2\n" +
      "|-curestatus|p1a: A|frz|[msg]\n|move|p1a: A|Protect|p1a: A", { "p1: A": [0.6, 0] }],
    "Toxic by a Poison type can't miss": [lhead("Toxapex, L50|100/100") + "|move|p1a: A|Toxic|p2a: B\n|-status|p2a: B|tox", {}],
    "Toxic by a non-Poison type: 90%": [lhead() + "|move|p1a: A|Toxic|p2a: B\n|-status|p2a: B|tox", { "p1: A": [0.1, 0], "p2: B": [0, 0.1] }],
  };
  for (const [name, [log, expected]] of Object.entries(LUCK_CASES)) {
    const got = luckOf(log);
    check(`luck: ${name}`, same(got, expected), `expected ${JSON.stringify(expected)}\ngot      ${JSON.stringify(got)}`);
  }
  // ---- key moments: which rolls count, their words and turns ----
  {
    const named = (id, name) => ({ ...L_MOVES[id], name });
    const KM_MOVES = { ...L_MOVES, tackle: named("tackle", "Tackle"), hurricane: named("hurricane", "Hurricane"),
      scald: named("scald", "Scald"), stoneedge: named("stoneedge", "Stone Edge"),
      hydropump: { accuracy: 80, category: "Special", name: "Hydro Pump" } };
    const momentsOf = (log) => LK.keyMoments(LK.scoreGame(RS.parseBattle(log).rolls, { moves: KM_MOVES, dex: L_DEX }).events)
      .map((m) => `${m.turn} ${m.form}: ${m.text} ${Math.round(m.chance * 100)}`);
    const KM_CASES = {
      "crit KO": [lhead() + "|move|p1a: A|Tackle|p2a: B\n|-crit|p2a: B\n|-damage|p2a: B|0 fnt\n|faint|p2a: B",
        ["1 Pelipper: crit Tackle KO'd Garchomp 4"]],
      "normal hit: nothing": [lhead() + `|move|p1a: A|Tackle|p2a: B\n${hitB}`, []],
      "crit that didn't KO": [lhead() + `|move|p1a: A|Tackle|p2a: B\n|-crit|p2a: B\n${hitB}`, ["1 Pelipper: crit Tackle on Garchomp 4"]],
      "70% move misses: under 80%, nothing": [lhead() + "|move|p1a: A|Hurricane|p2a: B|[miss]\n|-miss|p1a: A|p2a: B", []],
      "80% move misses": [lhead() + "|move|p1a: A|Stone Edge|p2a: B|[miss]\n|-miss|p1a: A|p2a: B",
        ["1 Pelipper: Stone Edge missed Garchomp (80% to hit) 20"]],
      "Hydro Pump misses: always, even at -1 accuracy": [lhead() + "|-unboost|p1a: A|accuracy|1\n" +
        "|move|p1a: A|Hydro Pump|p2a: B|[miss]\n|-miss|p1a: A|p2a: B", ["1 Pelipper: Hydro Pump missed Garchomp (60% to hit) 40"]],
      "Scald burns": [lhead() + `|turn|2\n|move|p1a: A|Scald|p2a: B\n${hitB}\n|-status|p2a: B|brn`, ["2 Pelipper: Scald burned Garchomp 30"]],
      "fully paralyzed twice in a row: one moment": [lhead() + "|-status|p1a: A|par\n|cant|p1a: A|par\n|turn|2\n|cant|p1a: A|par",
        ["1 Pelipper: fully paralyzed 2 turns in a row 6"]],
    };
    for (const [name, [log, expected]] of Object.entries(KM_CASES)) {
      const got = momentsOf(log);
      check(`key moments: ${name}`, same(got, expected), `expected ${JSON.stringify(expected)}\ngot      ${JSON.stringify(got)}`);
    }
  }
  {
    const hurricane = lhead() + `|move|p1a: A|Hurricane|p2a: B\n${hitB}`;
    const ng = luckOf(hurricane, new Map([["p1: A", { ability: "No Guard", item: "" }]]));
    check("luck: No Guard from a team sheet: no accuracy roll", same(ng, { "p1: A": [-0.042, 0], "p2: B": [0, -0.042] }), JSON.stringify(ng));
    const ce = luckOf(lhead() + `|move|p1a: A|Focus Blast|p2a: B\n${hitB}`, new Map([["p1: A", { ability: "Compound Eyes", item: "" }]]));
    check("luck: Compound Eyes 70% -> 91%", same(ce, { "p1: A": [0.048, 0], "p2: B": [0, 0.048] }), JSON.stringify(ce));
    const revealed = luckOf(lhead() + "|-ability|p1a: A|No Guard\n" + `|move|p1a: A|Hurricane|p2a: B\n${hitB}`);
    check("luck: No Guard revealed in the log", same(revealed, { "p1: A": [-0.042, 0], "p2: B": [0, -0.042] }), JSON.stringify(revealed));

    // abilities nobody revealed: a roll counts only if every ability the species can have gives the same odds
    const sheet = (key, ability, item = "") => new Map([[key, { ability, item }]]);
    const dnite = lhead(undefined, "Dragonite, L50|100/100") + `|move|p1a: A|Iron Head|p2a: B\n${hitB}\n|cant|p2a: B|flinch`;
    const AB_CASES = {
      "maybe-Inner Focus Dragonite: no flinch roll": [dnite, undefined, { "p1: A": [-0.042, 0], "p2: B": [0, -0.042] }],
      "Dragonite with Multiscale on its sheet: flinch counts": [dnite, sheet("p2: B", "Multiscale"),
        { "p1: A": [0.658, 0], "p2: B": [0, 0.658] }],
      "revealed Mold Breaker ignores Inner Focus": [lhead(undefined, "Dragonite, L50|100/100") + "|-ability|p1a: A|Mold Breaker\n" +
        `|move|p1a: A|Iron Head|p2a: B\n${hitB}\n|cant|p2a: B|flinch`, undefined, { "p1: A": [0.658, 0], "p2: B": [0, 0.658] }],
      "maybe-Super Luck Togekiss: no crit roll": [lhead("Togekiss, L50|100/100") + `|move|p1a: A|Tackle|p2a: B\n${hitB}`, undefined, {}],
      "Togekiss with Serene Grace on its sheet: crit counts": [lhead("Togekiss, L50|100/100") + `|move|p1a: A|Tackle|p2a: B\n${hitB}`,
        sheet("p1: A", "Serene Grace"), { "p1: A": [-0.042, 0], "p2: B": [0, -0.042] }],
    };
    // multi-hit: Triple Axel rolls accuracy per hit (an early stop is the unlogged miss); 2-5 hits score
    // P(fewer) - P(more): 2 = -0.65, 3 = +0.05, 4 = +0.55, 5 = +0.85; Loaded Dice 4 = -0.5, 5 = +0.5
    const axel = (n) => lhead() + "|move|p1a: A|Triple Axel|p2a: B\n" +
      ["|-damage|p2a: B|80/100", "|-damage|p2a: B|60/100", "|-damage|p2a: B|40/100"].slice(0, n).join("\n") + `\n|-hitcount|p2a: B|${n}`;
    const seed = (hps) => lhead() + "|move|p1a: A|Bullet Seed|p2a: B\n" + hps.map((h) => `|-damage|p2a: B|${h}`).join("\n") +
      `\n|-hitcount|p2a: B|${hps.length}`;
    const known = sheet("p1: A", "Drizzle", "Leftovers");
    Object.assign(AB_CASES, {
      "Triple Axel, item unknown: first accuracy roll only": [axel(2), undefined, { "p1: A": [0.017, 0], "p2: B": [0, 0.017] }],
      "Triple Axel stops after 2 hits: +0.1 +0.1 -0.9": [axel(2), known, { "p1: A": [-0.783, 0], "p2: B": [0, -0.783] }],
      "Triple Axel hits 3 times: 3 x +0.1": [axel(3), known, { "p1: A": [0.175, 0], "p2: B": [0, 0.175] }],
      "Bullet Seed 5 hits: +0.85": [seed(["90/100", "80/100", "70/100", "60/100", "50/100"]), known,
        { "p1: A": [0.642, 0], "p2: B": [0, 0.642] }],
      "Bullet Seed, item unknown: no hit-count roll": [seed(["90/100", "80/100", "70/100", "60/100", "50/100"]), undefined,
        { "p1: A": [-0.208, 0], "p2: B": [0, -0.208] }],
      "Bullet Seed with Loaded Dice, 4 hits: -0.5": [seed(["90/100", "80/100", "70/100", "60/100"]), sheet("p1: A", "Drizzle", "Loaded Dice"),
        { "p1: A": [-0.667, 0], "p2: B": [0, -0.667] }],
      "Bullet Seed KOs on hit 3: count cut short, no roll": [seed(["50/100", "20/100", "0 fnt"]), known,
        { "p1: A": [-0.125, 0], "p2: B": [0, -0.125] }],
    });
    // variance: a yes/no roll with chance p adds p(1 - p) (a crit roll 23/576); 2-5 hits 0.3025, Loaded Dice 0.25
    const varOf = (log, sets) => Math.round(LK.scoreGame(RS.parseBattle(log).rolls, { moves: L_MOVES, dex: L_DEX }, sets)
      .byMon.get("p1: A").luckVar * 10000) / 10000;
    const vs = [varOf(seed(["90/100", "80/100", "70/100", "60/100", "50/100"]), known),
      varOf(seed(["90/100", "80/100", "70/100", "60/100"]), sheet("p1: A", "Drizzle", "Loaded Dice"))];
    check("luck variance: 5 crit rolls + hit count; with Loaded Dice 4 + 0.25", JSON.stringify(vs) === "[0.5022,0.4097]", JSON.stringify(vs));
    for (const [name, [log, sets, expected]] of Object.entries(AB_CASES)) {
      const got = luckOf(log, sets);
      check(`luck: ${name}`, same(got, expected), `expected ${JSON.stringify(expected)}\ngot      ${JSON.stringify(got)}`);
    }

    // the page's path: a sheet matched to a side (row.set) settles the ability for addLuck
    {
      const rows = RS.gameRows({ id: "test-2", log: "|poke|p1|Pelipper|\n|poke|p2|Dragonite|\n" + dnite + "\n|win|Alice" });
      LK.addLuck(rows, { moves: L_MOVES, dex: L_DEX });
      const before = rows.find((r) => r.player === "Alice").luck;
      rows.find((r) => r.player === "Bob").set = { ability: "Multiscale", item: "" };
      LK.addLuck(rows, { moves: L_MOVES, dex: L_DEX });
      const after = rows.find((r) => r.player === "Alice").luck;
      check("luck rows: a team sheet's ability turns the flinch roll on", before === -0.04 && after === 0.66, JSON.stringify([before, after]));
    }

    // rows: player_luck = own side's luck - the opponent's; blanks without move data
    const replay = { id: "test-1", log: "|poke|p1|Pelipper|\n|poke|p2|Garchomp|\n" + lhead("Pelipper, L50|100/100 par") +
      "|cant|p1a: A|par\n|turn|2\n|move|p2a: B|Tackle|p1a: A\n|-crit|p1a: A\n|-damage|p1a: A|10/100\n|win|Bob" };
    const rows = RS.gameRows(replay);
    LK.addLuck(rows, { moves: L_MOVES, dex: L_DEX });
    const lr = rows.map((r) => [r.player, r.luck, r.luck_against, r.player_luck]);
    check("luck rows: luck, luck against, player luck", same(lr, [["Alice", -0.75, 0.96, -1.71], ["Bob", 0.96, 0, 1.71]]), JSON.stringify(lr));
    // full para roll 3/4 * 1/4 = 0.1875; Bob's crit roll 23/576; the game's spread is both sides'
    const lv = rows.map((r) => [r.luck_var, r.player_luck_var]);
    check("luck rows: variance of luck and player luck", same(lv, [[0.1875, 0.2274], [0.0399, 0.2274]]), JSON.stringify(lv));
    // what the hover lists (moves without a name in the data show their id)
    const top = (r, f) => r[f].map((g) => `${g.label} ${g.v} ${g.n}`).join("; ");
    check("luck top: a Pokémon's own rolls", top(rows[0], "luck_top") === "fully paralyzed -0.75 1", top(rows[0], "luck_top"));
    check("luck top: player's view, opponent's rolls counted against", top(rows[0], "player_luck_top") ===
      "their Garchomp: crit with tackle -0.96 1; Pelipper: fully paralyzed -0.75 1", top(rows[0], "player_luck_top"));
    const grouped = LK.topContributors([{ label: "no crits", v: -0.04 }, { label: "no crits", v: -0.04 }, { label: "x", v: 0.01 }], () => 1);
    check("luck top: same label adds up, tiny ones dropped", JSON.stringify(grouped) === '[{"label":"no crits","v":-0.08,"n":2}]', JSON.stringify(grouped));
    const sum = RS.summarize(rows);
    check("luck summary: totals per Pokémon", sum.find((a) => a.player === "Bob").luck === 0.96, JSON.stringify(sum.map((a) => a.luck)));
    LK.addLuck(rows, null);
    check("luck rows: blank without move data", rows.every((r) => r.luck === "" && r.player_luck === ""),
      JSON.stringify(rows.map((r) => r.luck)));
    check("luck summary: blank when a game has no score", RS.summarize(rows).every((a) => a.luck === ""));
  }

  // ---- Performance (mvp_score): +1 per 100% dealt, +1 per kill, +0.5 per 100% taken, +0.05 per turn on field,
  // +0.5 for surviving; the top one per team is Team MVP ----
  {
    const log = "|poke|p1|Pelipper|\n|poke|p1|Blissey|\n|poke|p2|Garchomp|\n|poke|p2|Dragonite|\n" + lhead() +
      "|move|p1a: A|Hurricane|p2a: B\n|-damage|p2a: B|40/100\n|move|p2a: B|Earthquake|p1a: A\n|-damage|p1a: A|50/100\n|turn|2\n" +
      "|move|p1a: A|Hurricane|p2a: B\n|-damage|p2a: B|0 fnt\n|faint|p2a: B\n|switch|p2a: D|Dragonite, L50|100/100\n|turn|3\n" +
      "|move|p2a: D|Extreme Speed|p1a: A\n|-damage|p1a: A|0 fnt\n|faint|p1a: A\n|switch|p1a: C|Blissey, L50|100/100\n|turn|4\n" +
      "|move|p2a: D|Extreme Speed|p1a: C\n|-damage|p1a: C|70/100\n|move|p1a: C|Soft-Boiled|p1a: C\n|-heal|p1a: C|100/100\n|win|Bob";
    const rows = RS.gameRows({ id: "test-mvp", log });
    const got = Object.fromEntries(rows.map((r) => [r.pokemon, [r.mvp_score, r.mvp]]));
    // Performance: A: 100% dealt + 1 KO + 100% taken x0.5 + 3 turns x0.05 = 2.65; C: 30% taken x0.5 + 1 turn + survived = 0.7;
    // B: 50% dealt + 100% taken x0.5 + 2 turns = 1.1; D: 80% dealt + 1 KO + 2 turns + survived = 2.4
    const exp = { Pelipper: [2.65, 1], Blissey: [0.7, 0], Garchomp: [1.1, 0], Dragonite: [2.4, 1] };
    check("mvp: score and one MVP per team", same(got, exp), `expected ${JSON.stringify(exp)}\ngot      ${JSON.stringify(got)}`);
    const d = RS.summarize(rows).find((a) => a.pokemon === "Dragonite");
    check("mvp summary: MVPs and score per game", d.mvps === 1 && d.mvp_score_per_game === 2.4 && !("mvp" in d), JSON.stringify(d));
    const bad = [];
    for (const id of Object.keys(REAL)) {
      const rs = RS.gameRows(await (await fetch(`fixtures/${id}.json`)).json());
      for (const p of new Set(rs.map((r) => r.player))) {
        const n = rs.filter((r) => r.player === p && r.mvp).length;
        if (n !== 1 || rs.some((r) => r.mvp && !r.brought)) bad.push(`${id} ${p}: ${n}`);
      }
    }
    check("mvp: exactly one brought MVP per team in every real replay", !bad.length, bad.join("\n"));
  }

  // ---- Revival Blessing: a fainted Pokemon brought back on the bench (|-heal|<it>|..|[from] move: Revival Blessing)
  // is alive at the end and counts in momentum again. Real: DEJIME's Pawmot (Pinkachu) in two stream-video games, where
  // each revived one came back in and fainted again; synthetic: one that stays on the bench to the end ----
  for (const [id, before, after, revived] of [["video-yj0pgvbcbli", 19, 20, 1], ["video-xcoo3lljspm", 12, 14, 2]]) {
    const replay = await (await fetch(`../site/ppppp/games/${id}.json`)).json();
    const m = RS.parseBattle(replay.log).momentum;
    const left = (t) => (m.find((p) => p.turn === t) || {}).p1;
    check(`Revival Blessing, ${id}: Pokemon left goes up by ${revived} when revived`,
      left(before) && left(after) && left(after).left === left(before).left + revived,
      JSON.stringify([left(before), left(after)]));
  }
  {
    const rows = RS.gameRows(await (await fetch("../site/ppppp/games/video-yj0pgvbcbli.json")).json());
    const gambit = rows.find((r) => r.pokemon === "Kingambit");
    check("Revival Blessing, video-yj0pgvbcbli: Kingambit fainted twice, not alive at the end",
      gambit && gambit.deaths === 2 && gambit.survived === 0, JSON.stringify(gambit && [gambit.deaths, gambit.survived]));
  }
  {
    const log = "|poke|p1|Pelipper|\n|poke|p1|Pawmot|\n|poke|p2|Garchomp|\n" + lhead() +
      "|move|p2a: B|Earthquake|p1a: A\n|-damage|p1a: A|0 fnt\n|faint|p1a: A\n|switch|p1a: C|Pawmot, L50|100/100\n|turn|2\n" +
      "|move|p1a: C|Revival Blessing|p1a: C\n|-heal|p1: A|50/100|[from] move: Revival Blessing\n|turn|3\n|win|Bob";
    const got = Object.fromEntries(RS.gameRows({ id: "test-revive", log }).map((r) => [r.pokemon, [r.deaths, r.survived]]));
    check("Revival Blessing: revived on the bench is alive at the end, its faint still counted",
      same(got, { Pelipper: [1, 1], Pawmot: [0, 1], Garchomp: [0, 1] }), JSON.stringify(got));
    const m = RS.parseBattle(log).momentum;
    const last = m[m.length - 1].p1;
    check("Revival Blessing: momentum has both Pokemon left, the revived one at its HP", last.left === 2 && last.hp === 75,
      JSON.stringify(m));
  }

  // ---- hits taken: damage straight from the other side's moves, not a burn tick (report cards' Bulk) ----
  {
    const log = "|poke|p1|Pelipper|\n|poke|p2|Garchomp|\n" + lhead() + "|move|p1a: A|Hurricane|p2a: B\n|-damage|p2a: B|60/100\n" +
      "|move|p2a: B|Earthquake|p1a: A\n|-immune|p1a: A\n|-status|p2a: B|brn\n|-damage|p2a: B|54/100 brn|[from] brn\n|turn|2\n" +
      "|move|p1a: A|Hurricane|p2a: B\n|-damage|p2a: B|10/100 brn\n|win|Alice";
    const got = Object.fromEntries(RS.gameRows({ id: "test-hits", log }).map((r) => [r.pokemon, r.hits_taken]));
    check("hits taken: two Hurricanes count, the burn tick and a miss don't", same(got, { Pelipper: 0, Garchomp: 2 }), JSON.stringify(got));
  }

  // ---- gameRows takes the caller's plain parse (prepareIllusion's), only with no Zoroark picks ----
  {
    const log = "|poke|p1|Pelipper|\n|poke|p2|Garchomp|\n" + lhead() + "|move|p1a: A|Hurricane|p2a: B\n|-damage|p2a: B|60/100\n|win|Alice";
    const replay = { id: "test-parsed", log };
    const plain = RS.parseBattle(log);
    plain.turns = 99;  // marked: rows from this parse say 99 turns
    const turnsOf = (rs) => rs[0].turns;
    check("gameRows: uses the parse it's given, else reads the log", turnsOf(RS.gameRows(replay, plain)) === 99 &&
      turnsOf(RS.gameRows(replay)) === 1 && !("parsed" in replay), `${turnsOf(RS.gameRows(replay, plain))} ${turnsOf(RS.gameRows(replay))}`);
    const picked = { id: "test-parsed", log, illusion: { p1: [1] } };
    check("gameRows: with Zoroark picks the log is read again", turnsOf(RS.gameRows(picked, plain)) !== 99);
  }

  // ---- survival, Mega Evolution, Z-moves ----
  {
    const log = "|poke|p1|Pelipper|\n|poke|p1|Blissey|\n|poke|p2|Garchomp|\n|poke|p2|Dragonite|\n" + lhead() +
      "|detailschange|p2a: B|Garchomp-Mega, L50\n|-mega|p2a: B|Garchomp|Garchompite\n" +
      "|-zpower|p1a: A\n|move|p1a: A|Supersonic Skystrike|p2a: B|[zeffect]\n|-damage|p2a: B|40/100\n" +
      "|move|p2a: B|Earthquake|p1a: A\n|-damage|p1a: A|50/100\n|turn|2\n" +
      "|move|p1a: A|Hurricane|p2a: B\n|-damage|p2a: B|0 fnt\n|faint|p2a: B\n|switch|p2a: D|Dragonite, L50|100/100\n|turn|3\n" +
      "|move|p2a: D|Extreme Speed|p1a: A\n|-damage|p1a: A|0 fnt\n|faint|p1a: A\n|switch|p1a: C|Blissey, L50|100/100\n|turn|4\n" +
      "|move|p2a: D|Extreme Speed|p1a: C\n|-damage|p1a: C|70/100\n|move|p1a: C|Soft-Boiled|p1a: C\n|-heal|p1a: C|100/100\n|win|Bob";
    const rows = RS.gameRows({ id: "test-surv", log });
    const got = Object.fromEntries(rows.map((r) => [r.pokemon,
      [r.turns_on_field, r.survived, r.ko_before_moving, r.mega, r.mega_turn, r.z_move, r.z_turn, r.mega_form]]));
    const exp = { Pelipper: [3, 0, 0, 0, "", "Supersonic Skystrike", 1, ""], Blissey: [1, 1, 0, 0, "", "", "", ""],
      Garchomp: [2, 0, 0, 1, 1, "", "", "Garchomp-Mega"], Dragonite: [2, 1, 0, 0, "", "", "", ""] };
    check("survival / Mega / Z per game", same(got, exp), `expected ${JSON.stringify(exp)}\ngot      ${JSON.stringify(got)}`);
    const sum = Object.fromEntries(RS.summarize(rows).map((a) => [a.pokemon, [a.megas, a.mega_wins, a.z_moves, a.z_wins, a.survived]]));
    check("survival / Mega / Z summary", same(sum.Garchomp, [1, 1, 0, 0, 0]) && same(sum.Pelipper, [0, 0, 1, 0, 0]) &&
      same(sum.Dragonite, [0, 0, 0, 0, 1]), JSON.stringify(sum));
    // switched in and KO'd before it could act; a forfeit at the start of a turn adds no turn
    const b = RS.parseBattle(lhead() + "|switch|p1a: C|Blissey, L50|100/100\n|move|p2a: B|Close Combat|p1a: C\n" +
      "|-damage|p1a: C|0 fnt\n|faint|p1a: C\n|switch|p1a: A|Pelipper, L50|100/100\n|turn|2\n|-message|Alice forfeited.\n|win|Bob");
    const s = (k) => [b.stats.get(k).turnsOnField, b.stats.get(k).koBeforeMoving];
    // real replays, Mega / Z turns read off the logs
    const megaZ = {};
    for (const id of ["gen9nationaldex-2705117998", "gen9nationaldex-2705099074"]) {
      for (const r of RS.gameRows(await (await fetch(`fixtures/${id}.json`)).json())) {
        if (r.mega || r.z_move) megaZ[r.pokemon] = [r.mega_turn, r.z_move, r.z_turn, r.mega_form];
      }
    }
    // mega_form: the form it turned into (the site names a row after it, or after the drafted Mega)
    const expMZ = { Diancie: [1, "", "", "Diancie-Mega"], Latios: [17, "", "", "Latios-Mega"], Kyurem: ["", "Tectonic Rage", 1, ""],
      Gallade: [1, "", "", "Gallade-Mega"], Gardevoir: [24, "", "", "Gardevoir-Mega"] };
    check("Mega / Z in real Nat Dex replays", same(megaZ, expMZ), `expected ${JSON.stringify(expMZ)}\ngot      ${JSON.stringify(megaZ)}`);
    // singles: one Pokemon per side per turn played, so a side's turns on field add up to the game's turns
    const off = [];
    for (const id of Object.keys(REAL).filter((x) => x.startsWith("gen9nationaldex"))) {
      const rs = RS.gameRows(await (await fetch(`fixtures/${id}.json`)).json());
      for (const p of new Set(rs.map((r) => r.player))) {
        const n = rs.filter((r) => r.player === p).reduce((t, r) => t + r.turns_on_field, 0);
        if (n > rs[0].turns || n < rs[0].turns - 1) off.push(`${id} ${p}: ${n} of ${rs[0].turns} turns`);
      }
    }
    check("turns on field add up to the game's turns (singles)", !off.length, off.join("\n"));
    check("survival: KO'd before moving, no turn for a forfeit", same([s("p1: A"), s("p1: C"), s("p2: B")], [[1, 0], [0, 1], [1, 0]]),
      JSON.stringify([s("p1: A"), s("p1: C"), s("p2: B")]));
  }

  // ---- status inflicted, info shown, game length, momentum (worked out by hand from this log) ----
  {
    const log = "|t:|1000\n|poke|p1|Pelipper|\n|poke|p1|Blissey|\n|poke|p2|Garchomp|\n|poke|p2|Dragonite|\n" +
      "|teamsize|p1|2\n|teamsize|p2|2\n" + lhead() +
      "|move|p1a: A|Scald|p2a: B\n|-damage|p2a: B|60/100\n|-status|p2a: B|brn\n" +
      "|move|p2a: B|Earthquake|p1a: A\n|-damage|p1a: A|50/100\n|-damage|p2a: B|54/100|[from] brn\n|-ability|p1a: A|Drizzle\n" +
      "|t:|1030\n|turn|2\n" +
      "|-zpower|p1a: A\n|move|p1a: A|Hydro Vortex|p2a: B\n|-damage|p2a: B|0 fnt\n|faint|p2a: B\n" +
      "|switch|p2a: D|Dragonite, L50|100/100\n|-item|p2a: D|Leftovers\n|move|p1a: A|Scald|p2a: D\n|-damage|p2a: D|80/100\n" +
      "|move|p2a: D|Toxic|p1a: A\n|-status|p1a: A|tox\n|-damage|p1a: A|44/100|[from] psn\n" +
      "|t:|1090\n|turn|3\n|-message|Bob forfeited.\n|win|Alice\n|t:|1150";
    const rows = RS.gameRows({ id: "test-info", log });
    const got = Object.fromEntries(rows.map((r) => [r.pokemon, [r.statuses_inflicted, r.status_damage_pct, r.moves_revealed,
      r.item_revealed, r.ability_revealed, r.info_revealed_pct]]));
    // Pelipper: Scald (the Z-move isn't a move shown), item via the Z-crystal; info = (1+1+1+1) / 14, (2 + 3) / 14
    const exp = { Pelipper: [1, 6, 1, 1, 1, 28.6], Blissey: [0, 0, 0, 0, 0, 28.6],
      Garchomp: [0, 0, 1, 0, 0, 35.7], Dragonite: [1, 6, 1, 1, 0, 35.7] };
    check("status inflicted and info shown", same(got, exp), `expected ${JSON.stringify(exp)}\ngot      ${JSON.stringify(got)}`);
    // Blissey never came in, but 2 of 2 were brought: it played (a game, survived, nothing else)
    const bl = rows.find((r) => r.pokemon === "Blissey");
    check("bring all: a Pokémon that never came in still played", same([bl.brought, bl.survived, bl.turns_on_field, bl.mon_key],
      [1, 1, 0, null]), JSON.stringify([bl.brought, bl.survived, bl.turns_on_field, bl.mon_key]));
    // VGC, bring 4 of 6: only the 4 that came in count (singles 2705121899: all 12 shown count, 6 of 6)
    const count = async (id) => RS.gameRows(await (await fetch(`fixtures/${id}.json`)).json()).filter((r) => r.brought).length;
    const broughtGot = [await count("gen9championsvgc2026regmb-2688661099"), await count("gen9nationaldex-2705121899")];
    check("brought: VGC 4 of 6 per side, singles all 6", same(broughtGot, [8, 12]), JSON.stringify(broughtGot));
    check("game length from timestamps", same([rows[0].game_seconds, rows[0].seconds_per_turn], [150, 50]),
      JSON.stringify([rows[0].game_seconds, rows[0].seconds_per_turn]));
    const mom = rows[0].momentum.map((p) => [p.turn, p.p1.left, p.p1.hp, p.p2.left, p.p2.hp]);
    const expMom = [[0, 2, 100, 2, 100], [1, 2, 75, 2, 77], [2, 2, 72, 1, 40], [3, 2, 72, 1, 40]];
    check("momentum: team HP and Pokemon left after each turn", same(mom, expMom),
      `expected ${JSON.stringify(expMom)}\ngot      ${JSON.stringify(mom)}`);
    // a misread name from a rebuilt video log: a Pokemon that never switched in doesn't hold the line up
    const misread = RS.gameRows({ id: "test-misread", log: log.replace("|turn|2\n", "|turn|2\n|-damage|p1a: The opposing|70/100\n") })[0];
    const momM = misread.momentum.map((p) => [p.turn, p.p1.left, p.p1.hp, p.p2.left, p.p2.hp]);
    check("momentum: a misread name isn't a Pokemon", same(momM, expMom), `expected ${JSON.stringify(expMom)}\ngot      ${JSON.stringify(momM)}`);
    const noTime = RS.gameRows({ id: "test-notime", log: log.replace(/^\|t:\|\d+\n?/gm, "") })[0];
    const timed = RS.gameRows({ id: "test-timer", log: log.replace("|teamsize|p1|2\n",
      "|teamsize|p1|2\n|inactive|Battle timer is ON: inactive players will automatically lose when time's up. (requested by alice)\n") });
    const tOn = [...new Set(timed.map((r) => r.player + " " + r.timer_on))];
    check("timer on: credited to who asked (any case), the other player 0", same(tOn, ["Alice 1", "Bob 0"]) &&
      rows.every((r) => r.timer_on === 0), JSON.stringify(tOn));
    check("no timestamps: game length blank", noTime.game_seconds === "" && noTime.seconds_per_turn === "",
      JSON.stringify([noTime.game_seconds, noTime.seconds_per_turn]));
    const sum = Object.fromEntries(RS.summarize(rows).map((a) => [a.pokemon, [a.statuses_inflicted, a.status_damage_pct]]));
    check("status in the summary", same(sum.Pelipper, [1, 6]) && same(sum.Dragonite, [1, 6]), JSON.stringify(sum));
  }
  // real replays: status damage is the "(status)" rows of the move lists, and every finished game ends with a side at 0
  {
    const off = [];
    for (const id of Object.keys(REAL).filter((x) => x.startsWith("gen9nationaldex"))) {
      const rs = RS.gameRows(await (await fetch(`fixtures/${id}.json`)).json());
      const a = rs.reduce((t, r) => t + r.status_damage_pct, 0);
      const b = rs.reduce((t, r) => t + (r.move_stats || []).filter((m) => / \(status\)$/.test(m.move)).reduce((u, m) => u + m.dealt_pct, 0), 0);
      if (Math.abs(a - b) > 0.01) off.push(`${id}: status ${a} vs move list ${b}`);
      const last = rs[0].momentum[rs[0].momentum.length - 1];
      if (rs[0].end_reason === "normal" && last.p1.left && last.p2.left) off.push(`${id}: nobody at 0 at the end`);
      if (rs.some((r) => r.moves_revealed > 4)) off.push(`${id}: more than 4 moves shown`);
    }
    check("status damage, momentum end, moves shown on real replays", !off.length, off.join("\n"));
  }
  // the league library (rebuilt video logs included): a side with no Pokemon left has 0% HP on the chart
  {
    const off = [];
    for (const g of (await (await fetch("../site/ppppp/games/index.json")).json()).games) {
      const rs = RS.gameRows(await (await fetch(`../site/ppppp/games/${g.id}.json`)).json());
      for (const p of rs[0].momentum) {
        for (const side of ["p1", "p2"]) if (!p[side].left && p[side].hp) off.push(`${g.id} turn ${p.turn}: ${side} 0 left, ${p[side].hp}% HP`);
      }
    }
    check("momentum: 0 left means 0% HP in every saved game", !off.length, off.slice(0, 10).join("\n"));
  }

  // ---- library snapshot (snapshot.js): every saved league game counts as it did when tests/snapshot.json was written.
  // "Unchanged", not "right". A changed number after a rule change: check it, then write-snapshot.ps1 and review the diff.
  // Games added since the snapshot only show in the name, so adding a game never stops a deploy.
  {
    const stored = await (await fetch("snapshot.json")).json();
    const { changed, added, removed } = LibrarySnapshot.diff(stored, await LibrarySnapshot.compute());
    const extra = [added.length && `${added.length} new, not in it yet`, removed.length && `${removed.length} in it no longer saved`].filter(Boolean);
    check(`library snapshot: ${Object.keys(stored.games).length - removed.length} games unchanged` + (extra.length ? ` (${extra.join(", ")})` : ""),
      !changed.length, changed.length + " numbers changed:\n" + changed.slice(0, 30).join("\n") + (changed.length > 30 ? "\n..." : ""));
  }

  // ---- fetching: time limit and "site is down" errors (fake fetch functions, 50 ms limit) ----
  {
    const fail = async (fetchFn) => {
      try { await RS.fetchReplay("x-1", fetchFn, 50); return null; } catch (e) { return [!!e.down, e.message]; }
    };
    const hang = await fail(() => new Promise(() => {}));
    check("fetch: no answer -> times out as down", hang && hang[0] && hang[1].includes("didn't answer within 0.05 s"), JSON.stringify(hang));
    const cf = await fail(async () => ({ ok: false, status: 522 }));
    check("fetch: Cloudflare 522 -> down", cf && cf[0] && cf[1].includes("HTTP 522"), JSON.stringify(cf));
    const net = await fail(async () => { throw new TypeError("Failed to fetch"); });
    check("fetch: network error -> down", net && net[0] && net[1].includes("couldn't be reached"), JSON.stringify(net));
    const nf = await fail(async () => ({ ok: false, status: 404 }));
    check("fetch: 404 is not 'down'", nf && !nf[0] && nf[1].startsWith("not found"), JSON.stringify(nf));
    const okReplay = await RS.fetchReplay("x-1", async () => ({ ok: true, status: 200, json: async () => ({ id: "x-1" }) }), 50);
    check("fetch: 200 returns the replay", okReplay.id === "x-1", JSON.stringify(okReplay));
  }

  // ---- CSV / TSV escaping ----
  const csv = RS.toCsv(["a", "b"], [{ a: 'x,"y"', b: "Pokémon" }]);
  check("csv escaping", csv === 'a,b\r\n"x,""y""",Pokémon\r\n', JSON.stringify(csv));
  const formula = [{ a: "+2 Atk", b: -0.25 }, { a: "=1+1", b: "@x" }];
  check("csv / tsv: text starting like a formula gets a ', numbers don't",
    RS.toCsv(["a", "b"], formula) === "a,b\r\n'+2 Atk,-0.25\r\n'=1+1,'@x\r\n" &&
    RS.toTsv(["a", "b"], formula) === "a\tb\r\n'+2 Atk\t-0.25\r\n'=1+1\t'@x\r\n", JSON.stringify(RS.toTsv(["a", "b"], formula)));
  check("tsv strips tabs", RS.toTsv(["a"], [{ a: "x\ty" }]) === "a\r\nx y\r\n");

  // ---- Fantasy tab (bet.js) ----
  const recs = Bet.records([
    { players: ["Ann", "Bob"], winner: "ann" },
    { players: ["Bob", "Cy"], winner: "Bob" },
    { players: ["Cy", "Ann"], winner: "" },
  ]);
  check("bet: records, names ignore case, no winner skipped", recs.map((p) => `${p.name} ${p.wins}-${p.losses}`).join(", ") ===
    "Ann 1-0, Bob 1-1, Cy 0-1", JSON.stringify(recs));
  const draft = { costs: { OU: 7, UU: 5, RU: 3 }, players: { "ANN": [{ pokemon: "Garchomp", tier: "OU" }, { pokemon: "Swampert-Mega", tier: "UU" }] } };
  check("bet: a Mega seen as its base species finds its draft entry", (Bet.drafted(draft, "ann", "Swampert") || {}).tier === "UU");
  check("bet: undrafted Pokémon has no entry", Bet.drafted(draft, "Ann", "Toxapex") === null && Bet.drafted(draft, "Bob", "Garchomp") === null);
  const forms = { costs: {}, aliases: { "Ann 17": "ann" }, players: { Ann: [{ pokemon: "Enamorus-Therian", tier: "RU" },
    { pokemon: "Sinistcha", tier: "RU" }, { pokemon: "Arcanine", tier: "UU" }, { pokemon: "Arcanine-Hisui", tier: "RU" }] } };
  check("bet: another form of the pool's only entry of that species matches, both ways",
    (Bet.drafted(forms, "Ann", "Enamorus") || {}).pokemon === "Enamorus-Therian" &&
    (Bet.drafted(forms, "Ann", "Sinistcha-Masterpiece") || {}).pokemon === "Sinistcha");
  check("bet: two forms of one species drafted, only the exact one matches",
    (Bet.drafted(forms, "Ann", "Arcanine-Hisui") || {}).tier === "RU" && Bet.drafted(forms, "Ann", "Arcanine-Paldea") === null);
  check("bet: a player's other Showdown name finds their pool through aliases", (Bet.drafted(forms, "ANN17", "Sinistcha") || {}).tier === "RU");
  const aliasRecs = Bet.records([{ players: ["Ann 17", "Bob"], winner: "Ann 17" }, { players: ["Ann", "Bob"], winner: "Bob" }], forms);
  check("bet: records count a player's other Showdown name as them", aliasRecs.map((p) => `${p.id} ${p.wins}-${p.losses}`).join(", ") ===
    "ann 1-1, bob 1-1", JSON.stringify(aliasRecs));
  const aliasFan = Bet.fantasy([
    { player: "Ann 17", pokemon: "Sinistcha", brought: 1, kills: 1, damage_dealt_pct: 0, survived: 0, won: 0 },
    { player: "Ann", pokemon: "Sinistcha", brought: 1, kills: 1, damage_dealt_pct: 0, survived: 0, won: 0 },
  ], forms);
  check("bet: fantasy, one row per Pokémon across a player's Showdown names", aliasFan.length === 1 && aliasFan[0].games === 2,
    JSON.stringify(aliasFan));
  check("bet: playerKey, the draft name's ID for an alias, else the name's own",
    Bet.playerKey(forms, "ANN17") === "ann" && Bet.playerKey(forms, "Bob B") === "bobb" && Bet.playerKey(null, "Ann 17") === "ann17");
  {
    // trades (Draft tab): Ann's sheet still lists Aron (traded away) but no longer Copperajah; Bob's free-agent move
    // names several Pokémon; Cy's Xatu came in and later went out
    const td = { costs: { UU: 10, PU: 3, ZU: 1 }, aliases: { ANN17: "Ann" },
      players: { Ann: [{ pokemon: "Swampert-Mega", tier: "UU" }, { pokemon: "Glimmet", tier: "PU" }, { pokemon: "Aron", tier: "ZU" }],
        Bob: [{ pokemon: "Toxapex", cost: 4 }, { pokemon: "Mimikyu", cost: 5 }], Cy: [{ pokemon: "Zapdos", tier: "UU" }], Dee: [] },
      trades: { _note: "after Week 4", ann: [{ out: "Copperajah", in: "Glimmet", after: "Week 4" }, { out: "Aron", in: "", after: "Week 5" }],
        Bob: [{ out: "Ferrothorn, Skarmory", in: "Toxapex, Mimikyu", after: "Week 1" }],
        Cy: [{ out: "Natu", in: "Xatu", after: "Week 1" }, { out: "Xatu", in: "Zapdos", after: "Week 2" }] } };
    const view = (player) => {
      const dp = Bet.draftPool(td, player);
      return dp && { name: dp.name, spent: dp.spent, pool: dp.pool.map((p) => [p.entry.pokemon, p.trade ? p.trade.label : "", p.trade ? p.trade.title : ""]) };
    };
    const ann = view("ANN17");
    check("draftPool: the sheet's Pokémon, then a traded-away one it no longer lists, each with its trade (alias, trades keyed in any case)",
      same(ann, { name: "Ann", spent: 13, pool: [["Swampert-Mega", "", ""], ["Glimmet", "Traded in", "Came in for Copperajah after Week 4"],
        ["Aron", "Traded away", "Traded for (not known yet) after Week 5"], ["Copperajah", "Traded away", "Traded for Glimmet after Week 4"]] }),
      JSON.stringify(ann));
    const bob = view("Bob");
    check("draftPool: a trade naming several Pokémon gives each its own row; points spent only on the ones still held",
      same(bob, { name: "Bob", spent: 9, pool: [["Toxapex", "Traded in", "Came in for Ferrothorn, Skarmory after Week 1"],
        ["Mimikyu", "Traded in", "Came in for Ferrothorn, Skarmory after Week 1"],
        ["Ferrothorn", "Traded away", "Traded for Toxapex, Mimikyu after Week 1"], ["Skarmory", "Traded away", "Traded for Toxapex, Mimikyu after Week 1"]] }),
      JSON.stringify(bob));
    const cy = view("Cy");
    check("draftPool: traded in, then away: the last trade wins", cy.pool.map((p) => p[0] + ":" + p[1]).join() ===
      "Zapdos:Traded in,Natu:Traded away,Xatu:Traded away" && cy.spent === 10, JSON.stringify(cy));
    check("draftPool: no trades, no badges; no pool, null", same(view("Dee"), { name: "Dee", spent: 0, pool: [] }) &&
      Bet.draftPool(td, "Nobody") === null && Bet.trades(td, "Dee").length === 0);
    const typed = { ...td, players: { Eve: [{ pokemon: "Great Tusk", tier: "UU" }, { pokemon: "Glimmet", tier: "PU" }] },
      trades: { Eve: [{ out: "great tusk", in: "GLIMMET", after: "Week 3" }] } };
    const eve = Bet.draftPool(typed, "Eve");
    check("draftPool: trade names match the sheet ignoring case and spaces (no extra row, the badge on the sheet's row)",
      eve.pool.map((p) => p.entry.pokemon + ":" + (p.trade ? p.trade.label : "")).join() === "Great Tusk:Traded away,Glimmet:Traded in" &&
      eve.spent === 3, JSON.stringify(eve.pool));
    // a traded-away Pokémon's games before the trade count for its row (the same entry draftPool lists), not as "not on the sheet"
    const cop = Bet.draftPool(td, "Ann").pool.find((p) => p.entry.pokemon === "Copperajah").entry;
    check("drafted: a traded-away Pokémon the sheet no longer lists is still theirs, as draftPool's entry",
      Bet.drafted(td, "Ann", "Copperajah") === cop && Bet.drafted(td, "Bob", "Skarmory").pokemon === "Skarmory" &&
      Bet.drafted(td, "Bob", "Copperajah") === null);
    const tf = Bet.fantasy([{ player: "Ann", pokemon: "Copperajah", brought: 1, kills: 1, damage_dealt_pct: 50, survived: 0, won: 1 }], td);
    check("fantasy: a traded-away Pokémon has no tier or cost", tf[0].tier === "" && tf[0].cost === null && tf[0].perCost === null, JSON.stringify(tf));
  }
  {
    // draft report cards (Bet.reportCards): one game, Ann beat Bo. Firepower = 3 a KO + 1 per 100% damage. RU has 3
    // picks brought (Toxapex 0, Clefable 0.5, Pikachu 0: 1/6 a game; hits 5, 3, 0: 8/3); OU only 2, so it's held to the
    // league's average pick (firepower 11 / 5 = 2.2, hits 11 / 5 = 2.2). Top-10% game: 7 (the 5th of 5 sorted).
    const rd = { costs: { OU: 7, RU: 3 }, players: {
      Ann: [{ pokemon: "Garchomp", tier: "OU" }, { pokemon: "Toxapex", tier: "RU" }, { pokemon: "Hattrem", tier: "RU" }],
      Bo: [{ pokemon: "Kingambit", tier: "OU" }, { pokemon: "Clefable", tier: "RU" }, { pokemon: "Pikachu", tier: "RU" }],
      Cy: [{ pokemon: "Mew", tier: "OU" }] } };
    const rr = (player, pokemon, kills, dmg, hits, won = 0) => ({ replay_id: "g1", player, pokemon, brought: 1, kills,
      damage_dealt_pct: dmg, hits_taken: hits, survived: 1, won });
    const cards = Bet.reportCards(rd, [rr("Ann", "Garchomp", 2, 100, 1, 1), rr("Ann", "Toxapex", 0, 0, 5, 1),
      { replay_id: "g1", player: "Ann", pokemon: "Hattrem", brought: 0 },
      rr("Bo", "Kingambit", 1, 50, 2), rr("Bo", "Clefable", 0, 50, 3), rr("Bo", "Pikachu", 0, 0, 0)]);
    const card = (c) => [c.name, c.grade, c.firepower.grade + c.bulk.grade + c.peaks.grade + c.even.grade, c.firepower.perGame,
      c.bulk.perGame, `${c.peaks.count}/${c.peaks.of}`, c.even.spread, c.best && c.best.pokemon, c.bust && c.bust.pokemon].join(" ");
    check("report cards: firepower and bulk against the tier (a small tier against the league), peaks, even use, each graded, then overall",
      cards.map(card).join(" | ") === "Ann A AAAD 4.6 1.1 1/2 0.71 Garchomp Toxapex | Bo D DDDA 1.5 -2.5 0/3 0 Kingambit Pikachu | Cy   0 0 0/0 0  ",
      cards.map(card).join(" | "));
    const ann = cards[0].picks;
    check("report cards: each pick's expected firepower a game, what it did above that, its hits and best game",
      same(ann.map((p) => [p.pokemon, p.group, p.expected, p.above, p.hits, p.peak]),
        [["Garchomp", "OU", 2.2, 4.8, 1, 7], ["Toxapex", "RU", 0.2, -0.2, 5, 0], ["Hattrem", "RU", 0.2, null, 0, null]]) &&
      cards[0].peaks.line === 7 && ann[0].points === 9, JSON.stringify(ann));
    // priced per Pokémon (no tiers): bands of 5
    const priced = Bet.reportCards({ costs: {}, players: { Dee: [{ pokemon: "Mew", cost: 12 }, { pokemon: "Eevee", cost: 1 }, { pokemon: "Ditto" }] } }, []);
    check("report cards: a league priced per Pokémon groups picks in price bands of 5", same(priced[0].picks.map((p) => p.group), ["11–15", "1–5", ""]) &&
      priced[0].grade === "" && priced[0].bulk.grade === "", JSON.stringify(priced[0]));
    // letters from distance to the league's average in its spread, no set number each: 5 drafts well above 7 others
    // (z about +1.2 against -0.8) are 5 As
    const cuts = [1, 0.99, 0.35, 0.34, -0.35, -0.36, -1, -1.01].map(Bet.letterFor).join("");
    check("report cards: A from +1, B from +0.35, C from -0.35, D from -1, else F", cuts === "ABBCCDDF", cuts);
    // a tie shares the place (and, from the same numbers, the letter): Ann and Bo with the same game; a pick traded in after the last week played is left
    // out of even use (Ann's Mew, no game yet)
    const tie = { costs: { OU: 7 }, players: { Ann: [{ pokemon: "Garchomp", tier: "OU" }, { pokemon: "Mew", tier: "OU" }],
      Bo: [{ pokemon: "Kingambit", tier: "OU" }] }, trades: { Ann: [{ out: "Clefable", in: "Mew", after: "Week 1" }] } };
    const tc = Bet.reportCards(tie, [rr("Ann", "Garchomp", 1, 0, 2), rr("Bo", "Kingambit", 1, 0, 2)], ["Week 1"]);
    check("report cards: tied drafts share the place and letter; a pick traded in after the last week isn't held against even use",
      tc.map((c) => c.grade + c.place + c.even.grade).join() === "C1C,C1C" && tc.find((c) => c.name === "Ann").even.spread === 0,
      JSON.stringify(tc.map((c) => [c.name, c.grade, c.place, c.score, c.even])));
    // the cut-offs are exact, not on a rounded z: firepower a game +3, +2, 0, -5 against the league is z 0.97, 0.65,
    // 0, -1.62: B (not A), B, C, F
    const four = { costs: { OU: 7 }, players: Object.fromEntries(["Ann", "Bo", "Cy", "Di"].map((p, i) => [p, [{ pokemon: ["Garchomp", "Kingambit", "Mew", "Clefable"][i], tier: "OU" }]])) };
    const fr = (player, pokemon, kills, dmg, id) => ({ replay_id: id, player, pokemon, brought: 1, kills, damage_dealt_pct: dmg, hits_taken: 0, survived: 1, won: 0 });
    const fc = Bet.reportCards(four, [fr("Ann", "Garchomp", 2, 200, "a"), fr("Bo", "Kingambit", 2, 100, "b"), fr("Cy", "Mew", 1, 200, "c"), fr("Di", "Clefable", 0, 0, "d")]);
    const fg = fc.map((c) => c.name + c.firepower.grade).join();
    check("report cards: a part's letter from the exact z (0.97 is a B, A only from 1)", fg === "AnnB,BoB,CyC,DiF", fg);
    // a league with nothing in it yet has no top-10% games
    const flat = Bet.reportCards(four, [fr("Ann", "Garchomp", 0, 0, "a"), fr("Bo", "Kingambit", 0, 0, "b")]);
    check("report cards: a game with no KOs or damage is no peak", flat.every((c) => c.peaks.count === 0), JSON.stringify(flat.map((c) => c.peaks)));
    // a pick traded in after Week 2 of 4, brought in both weeks since, is used as evenly as one brought every week
    const mid = { costs: { OU: 7 }, players: { Ann: [{ pokemon: "Garchomp", tier: "OU" }, { pokemon: "Mew", tier: "OU" }] },
      trades: { Ann: [{ out: "Clefable", in: "Mew", after: "Week 2" }] } };
    const mr = ["g1", "g2", "g3", "g4"].map((id) => fr("Ann", "Garchomp", 0, 0, id)).concat(["g3", "g4"].map((id) => fr("Ann", "Mew", 0, 0, id)));
    const mc = Bet.reportCards(mid, mr, ["Week 1", "Week 2", "Week 3", "Week 4"])[0];
    check("report cards: a mid-season trade-in's even use counts the weeks since it came in", mc.even.spread === 0 && mc.picks.find((p) => p.pokemon === "Mew").weeksHeld === 2,
      JSON.stringify([mc.even.spread, mc.picks.map((p) => [p.pokemon, p.games, p.weeksHeld])]));
  }
  {
    // reads and misplays (Plays.analyze), a real game checked by hand (Week 1, Nezergy vs potatoesareyum): T2 Tapu Fini in on
    // Close Combat (resisted), T5 Donphan's Earthquake into Enamorus-Therian (on the field), T8 Tyranitar in on Moonblast
    // (super effective; Houndstone, Ghost, wouldn't have been), T10 Corviknight in on Play Rough, T11 Great Tusk in on U-turn
    const [dex, moves, rp] = await Promise.all(["../site/data/pokedex.json", "../site/data/moves.json",
      "../site/ppppp/games/gen9nationaldex-2677227914.json"].map((u) => fetch(u).then((r) => r.json())));
    const pa = Plays.analyze(rp.log, { dex, moves });
    const got = pa.events.map((e) => [e.turn, e.side, e.kind].join(" "));
    check("plays: a real game's reads and misplays, by turn", same(got, ["2 p1 switch-resisted", "5 p1 immune", "8 p2 switch-weak", "8 p1 predicted",
      "10 p1 switch-resisted", "11 p2 switch-resisted"]) && pa.p1.name === "Nezergy" && pa.p1.good === 3 && pa.p1.bad === 1, JSON.stringify(pa.events));
    // made up: Encore makes the move not a choice; an ability immunity counts once that ability has been seen; a
    // replacement after a faint isn't a switch by choice; a locked Outrage isn't a choice; a stat drop blocked by an ability isn't a misplay
    const head = "|player|p1|Alice|\n|player|p2|Bob|\n|switch|p1a: A|Raging Bolt|100/100\n|switch|p2a: B|Heatran|100/100\n|turn|1\n";
    const log = head +
      "|move|p1a: A|Fire Blast|p2a: B\n|-immune|p2a: B|[from] ability: Flash Fire\n|move|p2a: B|Encore|p1a: A\n|-start|p1a: A|Encore\n|upkeep\n|turn|2\n" +
      "|move|p1a: A|Fire Blast|p2a: B\n|-immune|p2a: B|[from] ability: Flash Fire\n|-end|p1a: A|Encore\n|upkeep\n|turn|3\n" +
      "|move|p1a: A|Fire Blast|p2a: B\n|-immune|p2a: B|[from] ability: Flash Fire\n|move|p2a: B|Earth Power|p1a: A\n|-damage|p1a: A|0 fnt\n|faint|p1a: A\n|upkeep\n" +
      "|switch|p1a: C|Garchomp|100/100\n|turn|4\n|move|p1a: C|Outrage|p2a: B|[from]lockedmove\n|-fail|p1a: C\n" +
      "|move|p2a: B|Parting Shot|p1a: C\n|-fail|p1a: C|unboost|[from] ability: Clear Body|[of] p1a: C\n|upkeep\n|turn|5\n" +
      "|move|p2a: B|Ice Beam|p1a: C\n|-supereffective|p1a: C\n|-damage|p1a: C|10/100\n|upkeep\n|win|Bob";
    const syn = Plays.analyze(log).events.map((e) => [e.turn, e.side, e.kind].join(" "));
    check("plays: Encore, an ability not seen yet, a replacement, a locked move and a blocked stat drop aren't counted",
      same(syn, ["3 p1 immune"]), JSON.stringify(syn));

    // brilliant plays, a real game checked by hand (Week 4, Nezergy's p2): T11 Donphan (Champlin) lives on Sturdy at 1%
    // and KOs Nidoking with Ice Spinner; T17 Iron Valiant (DeFalco) uses Destiny Bond and takes Gholdengo down with it
    const [rb] = await Promise.all(["../site/ppppp/games/gen9nationaldex-2689027321.json"].map((u) => fetch(u).then((r) => r.json())));
    const pb = Plays.analyze(rb.log, { dex, moves });
    const bril = pb.events.filter((e) => e.brilliant).map((e) => [e.turn, e.side, e.kind, e.mon].join(" "));
    check("plays: a real game's brilliant plays (Sturdy then a KO, Destiny Bond)", same(bril, ["11 p2 survived Donphan", "17 p2 destinybond Iron Valiant"]) &&
      pb.p2.brilliant === 2 && pb.p1.brilliant === 0 && pb.events.filter((e) => e.brilliant).every((e) => e.good), JSON.stringify(pb.events.filter((e) => e.brilliant)));
    // made up, one log per pattern: [name, turns after the leads (p1 Alice's A, p2 Bob's B, Bob's C in the back), calls]
    const bh = "|player|p1|Alice|\n|player|p2|Bob|\n|switch|p1a: A|Gengar|100/100\n|switch|p2a: B|Garchomp|100/100\n|turn|1\n";
    const ko = (who) => `|-damage|${who}|0 fnt\n|faint|${who}\n`;
    const T = (n) => `|upkeep\n|turn|${n}\n`;
    const sd = "|move|p2a: B|Swords Dance|p2a: B\n|-boost|p2a: B|atk|2\n";
    const cases = [
      ["Destiny Bond takes the attacker down", "|move|p1a: A|Destiny Bond|p1a: A\n|move|p2a: B|Earthquake|p1a: A\n" + ko("p1a: A") +
        "|-activate|p1a: A|move: Destiny Bond\n|faint|p2a: B\n", ["destinybond p1 Gengar"]],
      ["Destiny Bond the attacker lives through", "|move|p1a: A|Destiny Bond|p1a: A\n|move|p2a: B|Earthquake|p1a: A\n|-damage|p1a: A|20/100\n", []],
      ["Counter KOs", "|move|p2a: B|Shadow Ball|p1a: A\n|-damage|p1a: A|50/100\n|move|p1a: A|Mirror Coat|p2a: B\n" + ko("p2a: B"), ["counter p1 Gengar"]],
      ["Counter that doesn't KO", "|move|p2a: B|Shadow Ball|p1a: A\n|-damage|p1a: A|50/100\n|move|p1a: A|Mirror Coat|p2a: B\n|-damage|p2a: B|10/100\n", []],
      ["Pursuit KOs a switch", "|-activate|p2a: B|move: Pursuit\n|move|p1a: A|Pursuit|p2a: B|[from] move: Pursuit\n" + ko("p2a: B"), ["pursuit p1 Gengar"]],
      ["Pursuit KOs a Pokémon staying in", "|move|p1a: A|Pursuit|p2a: B\n" + ko("p2a: B"), []],
      ["Encore on a setup move, used again", sd + T(2) + "|move|p1a: A|Encore|p2a: B\n|-start|p2a: B|Encore\n" + sd, ["encore p1 Gengar"]],
      ["Encore on a setup move, then a switch", sd + T(2) + "|move|p1a: A|Encore|p2a: B\n|-start|p2a: B|Encore\n" + T(3) + "|switch|p2a: C|Toxapex|100/100\n", ["encore p1 Gengar"]],
      ["Encore on an attack that worked, used again", "|move|p2a: B|Earthquake|p1a: A\n|-immune|p1a: A\n" + T(2) +
        "|move|p1a: A|Encore|p2a: B\n|-start|p2a: B|Encore\n|move|p2a: B|Earthquake|p1a: A\n", []],
      ["Encore on a setup move, then dragged out", sd + T(2) + "|move|p1a: A|Encore|p2a: B\n|-start|p2a: B|Encore\n" + T(3) +
        "|move|p1a: A|Roar|p2a: B\n|drag|p2a: C|Toxapex|100/100\n", ["phaze p1 Gengar"]],
      ["Taunt stops a status move (once)", "|move|p1a: A|Taunt|p2a: B\n|-start|p2a: B|move: Taunt\n" + T(2) + "|cant|p2a: B|move: Taunt|Stealth Rock\n" + T(3) +
        "|cant|p2a: B|move: Taunt|Spikes\n", ["taunt p1 Gengar"]],
      ["Taunt, then an attack", "|move|p1a: A|Taunt|p2a: B\n|-start|p2a: B|move: Taunt\n" + T(2) + "|move|p2a: B|Earthquake|p1a: A\n|-immune|p1a: A\n", []],
      ["Haze wipes +2", sd + T(2) + "|move|p1a: A|Haze|p1a: A\n|-clearallboost\n", ["haze p1 Gengar"]],
      ["Haze on +1, and on its own boosts", "|move|p2a: B|Hone Claws|p2a: B\n|-boost|p2a: B|atk|1\n|move|p1a: A|Nasty Plot|p1a: A\n|-boost|p1a: A|spa|2\n" + T(2) +
        "|move|p1a: A|Haze|p1a: A\n|-clearallboost\n", []],
      ["Clear Smog wipes +2", sd + T(2) + "|move|p1a: A|Clear Smog|p2a: B\n|-damage|p2a: B|80/100\n|-clearboost|p2a: B\n", ["haze p1 Gengar"]],
      ["Roar on +2", sd + T(2) + "|move|p1a: A|Roar|p2a: B\n|drag|p2a: C|Toxapex|100/100\n", ["phaze p1 Gengar"]],
      ["Roar after the boosted one switched out and back", sd + T(2) + "|switch|p2a: C|Toxapex|100/100\n" + T(3) + "|switch|p2a: B|Garchomp|100/100\n" + T(4) +
        "|move|p1a: A|Roar|p2a: B\n|drag|p2a: C|Toxapex|100/100\n", []],
      ["Trick a Choice Scarf, then a status move", "|move|p1a: A|Trick|p2a: B\n|-activate|p1a: A|move: Trick|[of] p2a: B\n|-item|p2a: B|Choice Scarf|[from] move: Trick\n" +
        "|-item|p1a: A|Leftovers|[from] move: Trick\n" + T(2) + "|move|p2a: B|Stealth Rock|p1a: A\n", ["trick p1 Gengar"]],
      ["Trick a Choice Scarf, then an attack, then a status move", "|move|p1a: A|Trick|p2a: B\n|-item|p2a: B|Choice Scarf|[from] move: Trick\n" + T(2) +
        "|move|p2a: B|Earthquake|p1a: A\n|-immune|p1a: A\n" + T(3) + "|move|p2a: B|Stealth Rock|p1a: A\n", []],
      ["Trick a Leftovers, then a switch", "|move|p1a: A|Trick|p2a: B\n|-item|p2a: B|Leftovers|[from] move: Trick\n" + T(2) + "|switch|p2a: C|Toxapex|100/100\n", []],
      ["Perish Song KOs a foe, not its own", "|move|p1a: A|Perish Song|p1a: A\n|-fieldstart|move: Perish Song\n" + T(2) + T(3) + T(4) +
        "|-start|p1a: A|perish0\n|-start|p2a: B|perish0\n|faint|p1a: A\n|faint|p2a: B\n", ["perishsong p1 Gengar"]],
      ["Focus Sash, then a KO", "|move|p2a: B|Earthquake|p1a: A\n|-enditem|p1a: A|Focus Sash\n|-damage|p1a: A|1/100\n|move|p1a: A|Shadow Ball|p2a: B\n" + ko("p2a: B"), ["survived p1 Gengar"]],
      ["Focus Sash, then down with no KO; a Sash knocked off", "|move|p2a: B|Earthquake|p1a: A\n|-enditem|p1a: A|Focus Sash\n|-damage|p1a: A|1/100\n" +
        "|move|p1a: A|Shadow Ball|p2a: B\n|-damage|p2a: B|50/100\n" + T(2) + "|move|p2a: B|Earthquake|p1a: A\n" + ko("p1a: A") +
        "|switch|p1a: D|Weavile|100/100\n" + T(3) + "|move|p2a: B|Knock Off|p1a: D\n|-enditem|p1a: D|Focus Sash|[from] move: Knock Off|[of] p2a: B\n" +
        "|move|p1a: D|Ice Shard|p2a: B\n" + ko("p2a: B"), []],
      ["Focus Sash or Mirror Coat, then the foe faints to sand, not the move", "|move|p2a: B|Earthquake|p1a: A\n|-enditem|p1a: A|Focus Sash\n|-damage|p1a: A|1/100\n" +
        "|move|p1a: A|Mirror Coat|p2a: B\n|-damage|p2a: B|5/100\n|-weather|Sandstorm|[upkeep]\n|-damage|p2a: B|0 fnt|[from] Sandstorm\n|faint|p2a: B\n", []],
      ["Both sides sing: the foe's count is the first singer's", "|move|p1a: A|Perish Song|p1a: A\n|-fieldstart|move: Perish Song\n" + T(2) +
        "|switch|p1a: D|Weavile|100/100\n|move|p2a: B|Perish Song|p2a: B\n" + T(3) + T(4) + "|-start|p2a: B|perish0\n|faint|p2a: B\n", ["perishsong p1 Gengar"]],
    ];
    const wrong = [];
    for (const [name, body, want] of cases) {
      const got = Plays.analyze(bh + body + "|upkeep\n|win|Bob", { dex, moves }).events.filter((e) => e.brilliant).map((e) => [e.kind, e.side, e.mon].join(" "));
      if (!same(got, want)) wrong.push(`${name}: ${JSON.stringify(got)}, wanted ${JSON.stringify(want)}`);
    }
    check(`plays: brilliant plays count only with their payoff (${cases.length} made-up logs)`, !wrong.length, wrong.join("\n"));
    // without move data an Encore counts only on a move that had failed, a Trick only on a switch
    const nod = Plays.analyze(bh + sd + T(2) + "|move|p1a: A|Encore|p2a: B\n|-start|p2a: B|Encore\n" + sd + T(3) +
      "|move|p2a: B|Sucker Punch|p1a: A\n|-fail|p2a: B\n" + T(4) + "|move|p1a: A|Encore|p2a: B\n|-start|p2a: B|Encore\n" + T(5) +
      "|move|p2a: B|Sucker Punch|p1a: A\n|-fail|p2a: B\n|upkeep\n|win|Bob").events.filter((e) => e.brilliant).map((e) => e.turn + " " + e.kind);
    check("plays: with no move data, Encore counts on a move that failed only", same(nod, ["5 encore"]), JSON.stringify(nod));
    let ffa = null;
    try { ffa = Plays.analyze("|player|p1|Alice|\n|player|p3|Cy|\n|turn|1\n").p1.name; } catch (e) { ffa = String(e); }
    check("plays: a third player's line (free-for-all) doesn't throw", ffa === "Alice", ffa);
  }
  // Megas are their own Pokémon: Latios (Bob's) and Latios-Mega (Ann's) never merge
  const megas = { costs: {}, players: { Ann: [{ pokemon: "Latios-Mega" }, { pokemon: "Charizard-Mega-X" }], Bob: [{ pokemon: "Latios" }],
    Cy: [{ pokemon: "Gyarados" }, { pokemon: "Gyarados-Mega" }] } };
  const mn = (player, pokemon, mega_form, league = true) => Bet.megaName(megas, { player, pokemon, mega_form }, league);
  check("bet: megaName, the drafted Mega even when it didn't Mega Evolve; the base pick stays base",
    mn("Ann", "Latios", "") === "Latios-Mega" && mn("Ann", "Charizard", "") === "Charizard-Mega-X" && mn("Bob", "Latios", "") === "Latios",
    [mn("Ann", "Latios", ""), mn("Ann", "Charizard", ""), mn("Bob", "Latios", "")].join(", "));
  check("bet: megaName, the Mega it turned into when the draft doesn't say (not drafted, both forms drafted, not a league game)",
    mn("Dee", "Latios", "Latios-Mega") === "Latios-Mega" && mn("Cy", "Gyarados", "Gyarados-Mega") === "Gyarados-Mega" &&
    mn("Cy", "Gyarados", "") === "Gyarados" && mn("Ann", "Latios", "", false) === "Latios" && mn("Ann", "Latios", "Latios-Mega", false) === "Latios-Mega");
  const fan = Bet.fantasy([
    { player: "Ann", pokemon: "Garchomp", brought: 1, kills: 2, damage_dealt_pct: 150, survived: 1, won: 1 },
    { player: "ann", pokemon: "Garchomp", brought: 1, kills: 0, damage_dealt_pct: 50, survived: 0, won: 0 },
    { player: "Bob", pokemon: "Garchomp", brought: 1, kills: 1, damage_dealt_pct: 0, survived: 0, won: 0 },
    { player: "Bob", pokemon: "Toxapex", brought: 0, kills: 0, damage_dealt_pct: 0, survived: 0, won: 0 },
  ], draft);
  // Ann's: 2 KOs (6) + 200% damage (2) + survived once (1) + one win (1) = 10 over 2 games; OU costs 7 -> 1.4 a point
  check("bet: fantasy per player's Pokémon, unbrought skipped, cost from the draft", fan.map((f) =>
    `${f.player} ${f.pokemon} ${f.points} ${f.perGame} ${f.tier || "-"} ${f.cost} ${f.perCost}`).join(", ") ===
    "Ann Garchomp 10 5 OU 7 1.4, Bob Garchomp 3 3 - null null", JSON.stringify(fan));
  const fanHp = Bet.fantasy([
    { player: "Ann", pokemon: "Garchomp", brought: 1, kills: 0, damage_dealt_pct: 100, damage_dealt_hp: 350, hp_est: {}, survived: 0, won: 0 },
    { player: "Ann", pokemon: "Garchomp", brought: 1, kills: 0, damage_dealt_pct: 50, damage_dealt_hp: 200, hp_est: { damage_dealt_hp: true }, survived: 0, won: 0 },
    { player: "Bob", pokemon: "Toxapex", brought: 1, kills: 0, damage_dealt_pct: 30, damage_dealt_hp: 90, survived: 0, won: 0 },
    { player: "Bob", pokemon: "Toxapex", brought: 1, kills: 0, damage_dealt_pct: 10, damage_dealt_hp: "", survived: 0, won: 0 },
  ], draft);
  const ann = fanHp.find((f) => f.player === "Ann"), bob = fanHp.find((f) => f.player === "Bob");
  check("bet: damage in HP summed, ~ when a guess went in, blank when a game has none; points still per 100%",
    ann.damageHp === 550 && ann.damageHpEst && ann.points === 1.5 && bob.damageHp === "" && !bob.damageHpEst,
    JSON.stringify(fanHp.map((f) => [f.damageHp, f.damageHpEst, f.points])));

  // ---- report ----
  const failed = results.filter((r) => !r.ok);
  const out = document.getElementById("out");
  out.textContent = `${results.length - failed.length}/${results.length} passed\n\n` + results.map((r) =>
    (r.ok ? "PASS " : "FAIL ") + r.name + (r.ok ? "" : "\n     " + r.detail.replace(/\n/g, "\n     "))).join("\n");
  document.title = failed.length ? `FAIL (${failed.length})` : "PASS";
  document.body.dataset.result = failed.length ? "fail" : "pass";
})().catch((e) => {
  document.getElementById("out").textContent = "Test run crashed: " + (e && e.stack || e);
  document.title = "CRASH";
});
