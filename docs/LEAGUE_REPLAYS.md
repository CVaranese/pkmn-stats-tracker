# League replays

Every league replay link the user has given, so none get lost before they're in `site/games/`.
Add them with `python -I tools/add_game.py <link> --week "<week>"` (the `add-game` skill), in play order.

| Replay | Week | In site/games/ |
|---|---|---|
| https://replay.pokemonshowdown.com/gen9nationaldex-2684999355 | Week 3 | yes |
| https://replay.pokemonshowdown.com/gen9nationaldex-2689027321 | Week 4 | yes |
| https://replay.pokemonshowdown.com/gen9nationaldex-2693018008 | Week 5 | yes |
| https://replay.pokemonshowdown.com/gen9nationaldex-2696941700 | Week 6 | yes |
| https://replay.pokemonshowdown.com/gen9nationaldex-2705148353 | Week 8 | yes |
| https://replay.pokemonshowdown.com/gen9nationaldex-2705157049 | Week 8 | yes |
| https://replay.pokemonshowdown.com/gen9nationaldex-2705438906 | Week 8 (2026-10-27, PotatoesAreYum won vs Big Large; week from date and replay ID next to the other Week 8 games) | yes, 2026-10-27 (both sheets full) |
| https://replay.pokemonshowdown.com/gen9nationaldex-2677227914 | Week 1 (2026-09-07, Nezergy won; matches round 1 of the bracket) | yes, 2026-10-27 |

Weeks confirmed 2026-10-27 from each replay's date and winner against the bracket (Week N = Swiss round N).
All 48 Swiss games (weeks 1-8) are saved: 13 Showdown replays, 35 rebuilt from stream videos; checked against Challonge 2026-10-29 (every winner matches).

## Stream videos (no replay; rebuilt with tools/video/video_to_replay.py)

Playlists: Week 1 https://youtube.com/playlist?list=PLe1tROU59cYo, Week 2 https://www.youtube.com/playlist?list=PLc3TezsXgkoE, Week 3 https://www.youtube.com/playlist?list=PLGJlQdSaplkQ.

| Video | Week | Match | In site/games/ |
|---|---|---|---|
| https://youtu.be/9STJZ-Xvmj8 | Week 7 | Sneez vs Karm | yes, 2026-10-27 |
| https://youtu.be/7RgyqzI7yNI | Week 1 | DEJIME vs Fingy | replaced by replay 2676843288 (found 2026-10-27) |
| https://youtu.be/ff5WImD_i3k | Week 1 | Bad Bully vs Big Large | yes, 2026-10-27 |
| https://youtu.be/OA6m3wXIO6s | Week 1 | Pikmon vs Dox | replay 2676850166 found 2026-10-27, in site/games/ |
| https://youtu.be/0ML97b25TdI | Week 1 | PotatoesAreYum vs Nezergy | has a replay (2677227914) |
| https://youtu.be/XmltgmaqObg | Week 1 | Sneez vs Zololab | replaced by replay 2677236487 (the Future Sight guess was right) |
| https://youtu.be/d5iVr2s_7dE | Week 1 | Cloudburst vs Karm | yes, 2026-10-27 |
| https://youtu.be/d1nX5QVh-CA | Week 2 | Sneez vs Nezergy | yes, 2026-10-27 |
| https://youtu.be/yytUZXI96hg | Week 2 | Cloudburst vs Fingy | yes, 2026-10-27 |
| https://youtu.be/dk3Loza-MK4 | Week 2 | PotatoesAreYum vs Zololab | replaced by replay 2680876325 |
| https://youtu.be/Yj0PgVbcblI | Week 2 | DEJIME vs Karm | yes, 2026-10-27 (Kingambit faints twice: Revival Blessing) |
| https://youtu.be/JJaCbPX4g2E | Week 2 | Pikmon vs Big Large | yes, 2026-10-27 (dark theme read with invert) |
| https://youtu.be/4fACABLYaoc | Week 2 | Bad Bully vs Dox | yes, 2026-10-27 (small text garbled; HP numbers rougher) |
| https://youtu.be/27AboXcD_Hk | Week 3 | Pikmon vs Nezergy | has a replay (2684999355) |
| https://youtu.be/OQAm2AwTtBc | Week 3 | Zololab vs Bad Bully | yes, 2026-10-27 |
| https://youtu.be/BGMHhByBbaM | Week 3 | Big Large vs Karm | yes, 2026-10-27 (ElkG forfeited) |
| https://youtu.be/I21S40QI4EM | Week 3 | Dox vs DEJIME | yes, 2026-10-27 |
| https://youtu.be/UFfx_QuquZw | Week 3 | Cloudburst vs PotatoesAreYum | yes, 2026-10-27 (last KO hand-filled from the message box) |
| https://youtu.be/mqDA-Z2vZ9E | Week 3 | Sneez vs Fingy | yes, 2026-10-27 (turn 43 hand-filled from the video) |

Given 2026-10-27 as "all the replays we have for the draft league to this date". Not downloaded that day:
Showdown's replay server was down (`tools/showdown_status.py`: Replays timed out, twice). A background retry
saved them later that day; added with `--file`.

Bracket: https://challonge.com/peepeepeepeepiss, a Swiss tournament with 12 players, one round a week (round 1 done
2026-09-07/08, round 8 under way 2026-10-27). The web page refuses automated fetches (HTTP 403); the v1 API works
with the user's key, kept in `%USERPROFILE%\.challonge_key` (never in the repo). Bracket names are real names
(Karm, Joey, Peter...), not Showdown usernames, so a replay is matched to a match by date + who won, or the user
says who is who.

The three games in site/games/ before this (2705117998, 2705111047, 2705121899, labelled Week 1 / Week 2) were test
entries. The user asked to keep them for trying the site while Showdown is down: they're under week "Samples" with
the note "Test game, not league".

## Replays found on Showdown's search (2026-10-27)

`search.json?user=<name>` for every league Showdown name, matched to Challonge pairings: five league games were
saved after all and are in site/games/: 2676843288 (R1 DEJIME vs Fingy), 2676850166 (R1 Dox vs Pikmon),
2677236487 (R1 Zololab vs Sneez), 2680876325 (R2 Zololab vs PotatoesAreYum), 2696935281 (R6 Zololab vs Dox).
Bracket pairings found with dates long before their round (practice): 2678643274 Fingy vs Sneez (09-10, R3 pair),
2680364125 / 2680371180 Sneez vs Pikmon (09-13, R4 pair), 2684486357 Fingy vs Pikmon (09-20, R5 pair). Not added.

Week 4 (playlist PLOM0N8ucrccY, stream 2026-09-29): Zololab vs DEJIME, PotatoesAreYum vs Bad Bully, Dox vs
Cloudburst, Big Large vs Fingy are in site/games/ from their videos with the winner from Challonge round 4 and the
last KO missing (the stream cut to a replay). Pikmon vs Sneez (ktYq3NES_GM): OCR too poor; added 2026-10-27 from the user's 16 screenshots of the log (turns 1-24, then pee nation forfeited; Peter won round 4 on Challonge). Karm vs Nezergy
has a replay (2689027321).

Week 5 (playlist PLV29dBZQCWjY, uploaded 2026-10-07; added 2026-10-27): Pikmon vs Fingy (CKLxgWZL3HM), Dox vs
PotatoesAreYum (vXg51MJkSSw), Zololab vs Karm (oPUD2yUnQrs), Bad Bully vs Sneez (4n49BQ2LQsY), DEJIME vs Big Large
(xcoo3llJSpM) are in site/games/ from their videos, every winner matching Challonge round 5 and the last KO read
from the video (four were added by hand from frames, see docs/knowledge/video-recordings.md). Cloudburst vs
Nezergy (E7IuvY-7OBU) has a replay (2693018008).

Week 6 (playlist PLO8Z8KH9KMh8, uploaded 2026-10-13; added 2026-10-27): Cloudburst vs Bad Bully (-ZRRN-yi98U), Sneez
vs DEJIME (D-SnlPgNt04), PotatoesAreYum vs Fingy (FiVtP9WAcTA) are in site/games/ from their videos, every winner
matching Challonge round 6 and every KO checked against the video. The Cloudburst vs Bad Bully video holds two full
games with the same teams: a played-back one weedinmyhonda won (3:20-11:30) and the live one azpmCloudburst won
(21:50-28:40); only the second is in: the first was illegal and the set was replayed (user, 2026-10-27). Pikmon vs Karm (efjkWhTidmM): OCR too
poor (dark theme, small text, 190 unconverted lines over 47 turns); added 2026-10-27 from the user's screenshots of
the log (turns 1-46, turn 47 told in words), PeterPikmon won, matching Challonge round 6. Big Large vs Nezergy and Dox vs
Zololab have replays.

Week 7 (playlist PLZdfOlhvaGgA, uploaded 2026-10-21; added 2026-10-27): Bad Bully vs Nezergy (eCis5-Ls6i0), Big Large
vs Zololab (IYsf4aQc3jQ), Pikmon vs PotatoesAreYum (ek4VkZvwnY0), Dox vs Fingy (pq9jWAX63Pc), DEJIME vs Cloudburst
(s2ZnFx4iR1M) are in site/games/ from their videos, every winner matching Challonge round 7. The Pikmon vs
PotatoesAreYum stream shows the live battle id gen9nationaldex-2701939365 in the address bar; it isn't uploaded (404).
Sneez vs Karm (9STJZ-Xvmj8) was already in.

Week 8 (playlist PLGVNUmNrNtGo, uploaded 2026-10-29; added 2026-10-29): Karm vs Fingy (X2MvT-7opZc), Dox vs Sneez
(BFmITCpOwYA), Cloudburst vs Zololab (Hdoj_RkUOiw) are in site/ppppp/games/ from their videos, every winner matching
Challonge round 8 (Karm, Dox, Zolo). Big Large vs PotatoesAreYum, Nezergy vs DEJIME and Bad Bully vs Pikmon have replays.
All six Week 8 games are in.

Playoffs R1 (playlist PLCVU9pDoWZ0w, uploaded 2026-11-11; added 2026-11-11, no replays saved): each video holds the
whole set, so each game is `video-<youtube id>-g<n>` and its link starts the video at that game. All nine games are in,
every set's winner matching Challonge round 1:
- Dox vs PotatoesAreYum (3x6D9zYjfKs): Robert 2-0. Game 1's stream cut away on the last hit (Ice Spinner took
  Flygon's last 89%): the faint and the win are added, not seen (confirmed by Dox, 2026-11-11, with the Cresselia
  faint in Zolo's game 1 and the message-box turns of Zolo's game 2).
- DEJIME vs bah booey (ddGy3IBsDPw): Sean 2-0. Game 1's last two turns were read from the message box.
- Sneez vs Fingy (97Fk-1fdRaI): Fingy, then Eric twice (2-1).
- Zolo vs Cloudburst (YLN1tuKZ5t0): Zolo 2-0. In game 2 a Discord window covers the log from turn 24 to 49: those
  turns come from the scene's message box (every faint was read, and every turn has both sides' moves; a
  line shown for under half a second may still be missing). Game 1 ends on a Moonblast for Cresselia's last 20%: its faint is added, the win
  line was read.

Quarterfinals (Challonge round 2), replays from the user:
- Karm vs PotatoesAreYum (match E), added 2026-11-16, set "QF Karm-Robert": game 1
  https://replay.pokemonshowdown.com/gen9nationaldex-2714679376 (Karm, 17 turns), game 2
  https://replay.pokemonshowdown.com/gen9nationaldex-2714684792 (Karm, 25 turns). Karm 2-0, in the bracket file and
  the picks store since 2026-11-16.
- Jake (Nezergy) vs Eric (pee nation, "Sneez") (match G), added 2026-11-25, set "QF Jake-Eric": game 1
  https://replay.pokemonshowdown.com/gen9nationaldex-2714705744 (Jake, 13 turns), game 2
  https://replay.pokemonshowdown.com/gen9nationaldex-2714709140 (Jake, 16 turns). Jake 2-0, in the bracket file and
  the picks store since 2026-11-16.
- Joey (ElkGBigLarge) vs Sean (DEJIME) (match F), added 2026-11-19, set "QF Joey-Sean": game 1
  https://replay.pokemonshowdown.com/gen9nationaldex-2716294964 (Joey, 23 turns), game 2
  https://replay.pokemonshowdown.com/gen9nationaldex-2716299413 (Sean, 22 turns), game 3
  https://replay.pokemonshowdown.com/gen9nationaldex-2716304517 (Sean, 28 turns). Sean 2-1, in the bracket file and
  the picks store since 2026-11-19.
- Peter (PeterPikmon) vs Zolo (Zololab) (match H), added 2026-11-27, set "QF Peter-Zolo": game 1
  https://replay.pokemonshowdown.com/gen9nationaldex-2719102300 (Peter, 33 turns), game 2
  https://replay.pokemonshowdown.com/gen9nationaldex-2719108877 (Peter, 32 turns). Peter 2-0, in the bracket file and
  the picks store since 2026-11-27.

Semifinals (Challonge round 3):
- Peter (PeterPikmon) vs Jake (Nezergy) (match J), set "SF Peter-Jake":
  https://replay.pokemonshowdown.com/gen9nationaldex-2723127167 (Peter, 22 turns),
  https://replay.pokemonshowdown.com/gen9nationaldex-2723134761 (Peter, 17 turns). Peter 2-0.
- Karm vs Sean (DEJIME) (match I), added 2026-12-16, set "SF Karm-Sean": game 1
  https://replay.pokemonshowdown.com/gen9nationaldex-2723506022 (Karm, 23 turns), game 2
  https://replay.pokemonshowdown.com/gen9nationaldex-2723518280 (Sean, 27 turns), game 3
  https://replay.pokemonshowdown.com/gen9nationaldex-2723534930 (Sean, 42 turns). Sean 2-1, as on Challonge. Games 1
  and 3 from the user; game 2 found in Showdown's replay search (same players, uploaded between the other two).

Final (Challonge round 4):
- Peter (PeterPikmon) vs Sean (DEJIME) (match K), added 2026-12-16, set "Final Peter-Sean":
  https://replay.pokemonshowdown.com/gen9nationaldex-2728707049 (Peter, 10 turns). Peter 2-0 on Challonge. The other
  game has no public replay (searched 2026-12-16), so it's in index.json `missing` as game 2. That the saved one is game 1 is inferred from its opening
  chat ("did u verify", "aight lets just go then"), not confirmed.
- Not league games: five public Peter vs Sean replays of 2026-12-03 (2723245060, 2723251281, 2723258864, 2723262034,
  2723269255). They're from before Sean's semifinal, with Peter playing Karm's Pokémon: practice (inferred, not asked).

## Super Champions League (site/scl/games/, done 2026-10-28)

Every regular-season and playoff set with a replay is in (165 games). Weeks 1-8 from the league sheet's schedule;
Weeks 9-11 aren't on the sheet and were worked out (the only split of the remaining pairs into rounds where each
coach plays once). Free-agent moves are in draft.json `trades`.
## Team sheets

Saved in `site/mock/<game id>-<player>.txt`; each game lists its players' sheets in `site/games/index.json` (`sheets`).
- Week 8 PeterPikmon vs weedinmyhonda, Week 8 ElkGBigLarge vs potatoesareyum: both sheets, from the user.
- doxsego's own sheets (from the user), matched to games by team: Weeks 1-6. On the Week 2 sheet (vs weedinmyhonda) the opponent is "Bah Booey"; the
  Week 6 sheet's "Week 7" label was a typo.
- potatoesareyum, Week 7 vs peterpikmon.
- FingerStripes (Fingy), from the user 2026-10-28: Weeks 1-7 saved and matched (all 6 Pokémon each). Week 1 (vs DEJIME,
  2676843288): the sheet had Jirachi but the game brought Suicune; user: swap in what the game shows, so the Suicune set
  is only that (Nightwing, shiny, Leftovers, Pressure, Calm Mind / Substitute / Ice Beam; no EVs line, so its max HP
  is a guess). Nothing else in that game contradicts the sheet. Week 8 vs Karm saved 2026-10-29 with its video game
  (all six Pokémon match).
- PeterPikmon (Pikmon), 2026-11-11: Weeks 1 to 7 saved (Week 8 was already in), each matching the six Pokémon that
  game brought. Week 1 (vs Dox) is the player's recollection of a team brought by mistake ("I believe this is what I
  brought"); it does match the game.
- Playoffs R1, 2026-11-11: both sides of DEJIME vs weedinmyhonda, FingerStripes vs pee nation and Zololab vs
  azpmCloudburst, per game where the sheet changed between games (DEJIME, pee nation, FingerStripes game 3);
  potatoesareyum's and doxsego's (one sheet each for both games).
- azpmCloudburst (Cloudburst), 2026-10-29: Weeks 2 and 4-8 saved, every nickname in each game on its sheet (Week 6's
  "Bad Bully" is weedinmyhonda). No sheets for Weeks 1 and 3.
