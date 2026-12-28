# Little One — Baby Tracker 👣

A private, mobile-friendly web app for following your baby's first two years:
what she's likely doing right now, the milestones ahead and how to encourage
them, her growth against reference percentile curves, the daily rhythm of
feeds / sleep / diapers, and a journal of firsts.

It works offline and can be added to your phone's home screen like an app. By
default everything stays **on your device only**; deploy the small sync server
in [`worker/`](worker/README.md) and both parents' phones share one live log,
still with no accounts and nothing sold or tracked.

## Features

- **Home ("Today")** — her exact age in weeks and days (with adjusted age for
  babies born early), one-tap quick logging, whether she's asleep or how long she's been awake, and
  today's milk / sleep / nappy totals at a glance. Quick logging can be set
  back 5–30 minutes in one tap, or to any day and time with the 🕑 picker
  (the wheel picker on iPhone).
- **What's next** — when she's likely to wake, or to be ready for sleep, and
  whether a feed or a change is about due. All four are read off *her own*
  recent log at this time of day, so they follow her as she grows rather than
  telling you what a baby "should" do. See *Reading her rhythm* below. In
  day mode, the ready-for-sleep card and the feed and change rows turn light
  yellow from half an hour before her usual time to half an hour after, and
  light pink once she's further past it, which is often why she's cranky.
  Night mode leaves them uncoloured.
- **Catching up** — when today is behind her own usual by this time of day,
  a short suggestion appears under the card it belongs to:
  - **Milk** (from midday): how much to add to the bottles still to come, up
    to her biggest usual bottle, or an extra feed before bed.
  - **An extra nap**, when day sleep is behind and her next nap is still to come.
  - **A longer nap**, after a nap of one sleep cycle (under 30 minutes).
  - **An earlier bedtime**, when day sleep is behind and bed is next.
  The suggestions follow Australian guidance where there is some, and the card
  says so. See *Catching up* below.
- **Milestones** — checklists for 0–24 months based on the "Learn the Signs.
  Act Early." checklists (what 75%+ of babies do by each age). These come from
  the US CDC, and NSW Health uses the same checklists in the Blue Book. They're
  organised by age band with her current band highlighted. Every
  milestone explains what it looks like **and concrete ways to help her get
  there**. Tap the circle when she does it — the date is recorded and recent
  wins show up on Home.
- **Growth** — log weight, length and head circumference; see them plotted
  over shaded percentile bands (3rd–97th) approximating the WHO Child Growth
  Standards, with an estimated percentile for each entry. Between weigh-ins
  it estimates her weight today as a range: the low end assumes she stays on
  her percentile, and the high end assumes she keeps gaining at her recent
  rate. The range is rounded to 0.1 kg and moves a little each day. It shows
  from three days to eight weeks after the last weigh-in, and the formula
  guide uses it. On her own weigh-ins, neither end was reliably closer, and
  holding the last weight was off by 0.6–1.5 kg. A new weigh-in replaces the
  estimate, and a home weigh-in every week or two beats it.
- **Babies around her age** — on the Growth tab, the ranges Australian
  guidance gives for sleep, naps, day sleep in total, wake windows, feeds,
  formula, wet nappies and weight gain at her age, with her own last seven
  days alongside. The bands go month by month where the guidance does (every
  month or half-month through the first year), and the card moves to the next
  band by itself as she grows. Each range names its source, and the ones that
  are popular advice rather than published guidance say so. It is there to read and nothing more: no prediction uses it (a test
  makes sure of that).
- **Daily log** — the day in one place:
  - **Milk** — nursing with a live per-side timer (start on the left, switch to
    the right, finish; minutes are banked to each breast), or a bottle with what
    was in it (formula or expressed breast milk) and how many ml. Solids too,
    when she gets there. Before a feed it suggests which side to start on:
    the other one from last time, or the side that got less time if the
    start wasn't recorded.
  - **Nappies** — wet, poo or both, with the time.
  - **Sleep** — tap when she goes down, tap again when she wakes; the gaps in
    between are shown as **wake windows**.
  - **Pumping** — how much and how long: one total by default (two numbers in
    the middle of the night), or flip the toggle to log the left and right
    breast separately. Each phone remembers which way it was last used.
  - **Medicine** — what, how much, and when it was last given.
  - **Coming up** — anything set for a time later on waits here, with Edit and
    Delete, until that time comes. Until then it counts for nothing: Right now
    stays as it was, totals leave it out, and no prediction learns from it.
  - Each day gets a 24-hour strip (sleep as bars, feeds / nappies / pumping as
    marks) plus totals: milk in, nursing minutes per side, nappies by type,
    total and longest sleep, and how much was pumped. A sleep that crosses
    midnight counts on each day for the part that falls in it, so at 2am
    "Today" already includes the night since midnight.
  - The last week is shown, with earlier days a tap away — drawing two months
    at once took seven seconds on a phone.
- **By day** — today against the week behind it for milk, nursing, sleep,
  naps, nappies and pumping, compared at the same time of day. Below that, the
  last fortnight stacked on one 24-hour line, today at the top: sleep as bars,
  feeds as dots, so a rhythm shows as the bars lining up. Tap a bar or dot to
  read it, or open it as a table.
- **What's changed** — when her nights break up, her naps shorten or her feeds
  bunch, Home says so, for example "She is feeding more often: 11 feeds a day
  lately, usually 9". Nothing shows when nothing has changed. By day has the
  full picture, plus a **4-month sleep regression watch**. See *Noticing
  changes* below.
- **Night mode** — near-black and warm, with no blue light and bigger quick-log
  buttons. *Auto* turns it on from 7pm to 7am; *Always* and *Off* are there
  too, under *Settings & data*. It is set per phone.
- **Memories** — dated journal entries for the firsts (first smile, first
  laugh…), each shown with how old she was at the time.
- **Shared log** — one phone creates the shared log and shows a family code;
  the other joins with it, and from then on both see the same day. Entries you
  make with no signal queue up and go across as soon as you have one. See
  *Sharing between two phones* below.
- **Backup** — download all data as JSON from *Settings & data* on the Home
  screen, and restore it from the same place.

## Getting started

```bash
npm install
npm run dev        # start the dev server
npm run build      # type-check + production build (output in dist/)
npm test           # unit tests (age math, storage, percentiles)
```

Open the printed URL on your phone or desktop. On first launch you'll be asked
for your baby's name, birth date, sex (used to pick the right growth curves,
and for "she/her" or "he/him" throughout the app, milestones included) and,
optionally, the due date — if the baby arrived more than two weeks early, the
app uses the adjusted age for milestone windows.

Deploy the `dist/` folder to any static host (Netlify, Vercel, GitHub Pages…).

## Sharing between two phones

Out of the box the app is device-local. To share a log:

1. Deploy the sync server once — a Cloudflare Worker plus a D1 database, both
   on the free tier. No terminal needed: follow
   [`worker/SETUP-WITHOUT-A-TERMINAL.md`](worker/SETUP-WITHOUT-A-TERMINAL.md)
   to do it by clicking. Or, from a terminal
   ([`worker/README.md`](worker/README.md)):

   ```bash
   cd worker && npm install
   npx wrangler login
   npx wrangler d1 create baby-log     # paste the id into wrangler.toml
   npm run db:init && npm run deploy   # prints your Worker URL
   ```

2. On the first phone: *Settings & data → Share with your partner → Create
   shared log*, paste the Worker URL. The app shows a **family code**.
3. On the second phone: same screen, *Join with a code*, paste the code. Any
   entries already on that phone are merged in.

After that both phones sync when the app is open (every 20 seconds, on
returning to the app, and a second or two after each entry). A banner appears
when something is waiting to go up.

**How conflicts resolve.** Every record carries the time it was last changed;
if you both edit the same entry the later edit wins. Different entries never
conflict, so the normal case — one of you logs a nappy while the other logs a
feed — just merges. Deleting an entry deletes it on both phones rather than
having it reappear.

**The family code is the key to the log.** Anyone who has it can read and add
to it, so treat it like a house key; it is stored only on your phones and is
deliberately left out of the JSON backup. If you both lose it there is no way
back into that log — keep a backup.

**Pre-filling the server URL.** Typing the Worker URL on each phone is a
one-off, but you can bake it into the deployed site instead — either way works:

- Uncomment the `VITE_SYNC_URL=` line in [`.env.production`](.env.production),
  paste your Worker URL, and commit. Nothing to configure on GitHub.
- Or set a repository variable named `VITE_SYNC_URL` (repo *Settings →
  Secrets and variables → Actions → Variables*); the deploy workflow passes it
  through, and it overrides the file.

The URL is not a secret — it ends up in the built JavaScript either way, and
it is the family code that protects the log.

## Reading her rhythm

Five things on Home are predicted rather than recorded: when she'll wake, when
she'll be ready for sleep, when the next feed is due and roughly how much it
will be, and when the next change is due.

Three ideas do the work, and each one was kept only because a backtest against
her real logs said it earned its place.

**Time of day.** Babies are far more predictable by the hour than on average.
Past stretches are bucketed by the hour they began, the bucket widened until
there are at least five, and the median taken.

**Time already served** (feeds and changes). Once she has gone two hours
without a feed, "how long does she go at 2pm?" is the wrong question — the
right one is "how long do the 2pm stretches that got past two hours last?",
which is a different and longer answer. Only the past stretches that got at
least this far are counted, so the "in about…" keeps up as you wait.

**Fixed times** (wake-up and wind-down). These show a clock time to plan
around, so they are worked out once, when the sleep or wake window begins, and
then left alone. Counting the time already served would make them a little
more accurate, but it also made the time slide forward minute by minute once
she ran past it — no use for planning. Instead the time stays put and the card
says "Any time now — 20 min past her usual wake-up".

**Short naps.** A catnap isn't real rest, so the wake window after one is
shorter. On her log, after a nap under 15 minutes she stayed up about half her
usual, and after 15–25 minutes about seven-tenths; after anything longer, no
different. The app learns that fraction from her own last three weeks of short
naps (it waits until it has five) and shortens the next wind-down by it, saying
so on the card. Scored once per short nap on her log to 2 October (54 of them):
typical error 40 → 23 min, and within 30 minutes 37% → 59% of the time,
improving on both halves of the data. The
exception is when she skips the nap altogether and pushes on for two hours or
more; the earlier time then sits at "any time now" for longer.

**Amounts are counted per feed.** A top-up given within the same feed is part
of it. Counted bottle by bottle, her top-ups after nursing (about 55 ml lately)
and her full bottle feeds (85–100 ml) averaged out to a figure that fitted
neither. Per feed, the time of day matters, so the amount is her median at the
hour the next feed is due. Whichever way she's been fed most often lately
decides the unit.

**Her most recent weeks count most.** Every prediction learns from her last
two weeks only — her last week, for feed sizes — so as she grows the estimates
move with her and nothing about a ten-week-old is hard-coded. When her *nights*
visibly change — the *What's changed* card is showing a change in her longest
stretch, night wakings or night sleep, as it would at the start of a
regression — the wake-up prediction narrows further, to just the days since
the change began (at least five), and the card says so. The wind-down never
narrows: two weeks did best for it in every case tested.

It first narrowed on any sleep change, for both predictions. Her log to
16 October showed the flaw: her naps shortening narrowed it to five days, too
few bedtime sleeps to learn from, just as her bedtime sleeps grew to six to
nine hours. Over 2–16 October, wake-ups were off by 71 minutes that way, 58
with no narrowing, and 48 narrowing on night changes only; wind-down went from
19 to 17 minutes (76% within half an hour).

Then on 40 simulated babies, 10 for each kind of change at day 35, with the
best possible prediction worked out from the rules they follow — wake-up error
in the two weeks after the change:

| Change | Narrow on any sleep change | Never narrow | Night changes only | Best possible |
| --- | --- | --- | --- | --- |
| None, steady growth | 47 min | 46 min | 47 min | 40 min |
| Regression | 24 min | 29 min | 24 min | 20 min |
| Nights lengthen fast | 124 min | 152 min | 128 min | 70 min |
| Naps shorten only | 53 min | 50 min | 53 min | 37 min |

So it keeps the head start in a regression, costs nothing when nothing
changes, and nights lengthening fast stays hard for any method — the best
possible is still 70 minutes off while it happens.

Scored the way the card is actually read: played forward through her log from
29 July to 2 October (the first two weeks only taught it), asked every 15
minutes using only what had been logged by then, and checked against what
happened next. The last two columns are simple rules of thumb on the same
history — her plain median, and "same as last time" — to show what the model
is worth.

| Prediction | Typical error | Within 30 min | Her usual | Same as last time |
| --- | --- | --- | --- | --- |
| When she'll wake (fixed time) | 30 min | 50% | 70 min | 70 min |
| Next wind-down (fixed time) | 18 min | 69% | 26 min | 31 min |
| Next feed | 29 min | 52% | 66 min | 74 min |
| Next change | 35 min | 44% | 55 min | 81 min |
| Size of the next feed | 10 ml | 81% (within 30 ml) | 10 ml (71%) | 15 ml (69%) |

Wake-ups are the hardest right now. Over the last two weeks her night sleeps
grew fast (her typical night sleep went from about 2 h 50 m to 4 h 24 m), and
every way of learning from the past trails a change like that: wake-ups were
off by a typical 37 minutes over those weeks, against 45 before the changes
above. Wind-down over the same weeks was 19 minutes (66% within half an hour),
feeds 31 and changes 30. Counting the time already served is what makes feeds
and changes work — without it the same model is off by 43 and 42 minutes.

Her feeds come in two sizes (a top-up after nursing, or a full bottle), and
which comes next isn't predictable from her log — the two even swapped sizes
between the first and second halves of it to 7 September. On that log, asked
with the exact feed time already known, which no app can, the amount would
only have improved from 25.5 to 25.2 ml on average in the first half and 19.1
to 17.2 in the second, so it is close to as good as her log allows.

**Against a simulated baby.** To see how close to *possible* this is, the same
test was run on eight weeks of log made up from known rules — stretches that
depend on the hour, lengthen as she grows, and vary randomly the way hers do.
Knowing the rules gives the best prediction anyone could make:

| Prediction | The app | Best possible |
| --- | --- | --- |
| Wake-up | 45 min (40% within 30) | 39 min (41%) |
| Wind-down | 14 min (77%) | 13 min (82%) |
| Next feed | 36 min (43%) | 32 min (47%) |
| Next change | 54 min (30%) | 49 min (31%) |
| Size of the next feed | 10 ml (97% within 30 ml) | 5 ml (99%) |

The rest of the error is her being a baby: no model can call a wake-up closer
than the randomness in it.

A feed logged as a top-up within 45 minutes of the start of the last one
counts as the same feed, so a cluster feed doesn't teach it that she eats every
ten minutes.

It stays quiet until there's something to learn from: a handful of logged
stretches for each, and it says so plainly until then. While she's asleep, a
feed or change that's fallen due reads "when she wakes" rather than telling you
to wake her.

### Catching up

"Behind" means behind *her own* last week at the same time of day, using the
comparison the By day tab already makes:
- **Milk:** at least 60 ml and a fifth of her usual bottle milk by now, unless
  she has nursed 15 minutes longer than usual.
- **Day sleep:** at least 40 minutes of nap time.

On her log to 22 November, replayed every half hour over the last 14 days,
milk was flagged on 6 days, day sleep on 3, and a one-cycle nap on 5. Before midday, a feed given a little
late reads as a bottle behind, so milk stays quiet until then.

**How milk is made up.**
1. The shortfall is spread over the bottles she usually still has from this
   time of day.
2. Each bottle goes no bigger than her biggest usual bottle (the 90th
   percentile of her feeds over a fortnight; about 110–120 ml lately).
3. Anything those bottles can't carry becomes an extra feed before bed.
4. A shortfall bigger than one evening can make up is said plainly, with
   "don't push it".

**What to do follows Australian guidance, not her log.**
- **Settle her on her tired signs** (yawning, rubbing her eyes, staring)
  rather than the clock, even before her usual bedtime: RCH Melbourne, Raising
  Children Network, Pregnancy, Birth and Baby.
- **Resettle after a short nap.** If she wakes after 20–30 minutes, stroke or
  pat her in the cot for about 10 minutes before getting her up: RCH Melbourne.
- **Sleep safely when out.** Red Nose and Product Safety Australia say a pram
  isn't a safe place to sleep unsupervised and a carrier, sling or wrap isn't
  safe for sleep. So the extra-nap point says to stay with her, keep her face
  uncovered, and move her to a cot when you can.
- **Milk** has no Australian rule for catching up. Topping up and an extra
  feed are general advice, and the card says to let her appetite lead.

Her own log doesn't back up the usual rules of thumb either, so the app
doesn't claim to:
- On days with under 3 h 20 m of day sleep, her first night stretch was, if
  anything, longer.
- How much milk she had in the day barely related to her night.

Being behind is real. That it costs her sleep is not something her data shows.

### Time zones (built for travel, not shown in the app yet)

Every prediction compares her with herself at the same time of day. Read on
the phone's current clock, a fortnight logged in Sydney would land 11 hours
out after a flight to London: her 8:30pm bedtimes would read as 9:30am.

**What's recorded.**
- Each new log entry records the phone's time zone (`tz`, e.g.
  `Australia/Sydney`).
- An edit keeps the zone the entry already had.
- Entries from before this, or synced from a phone without it, take the zone
  of the nearest entry that has one.

**How it's used** (`src/lib/clock.ts`).
- Her past is read on the clock of where it happened. The wake-up, wind-down,
  feed and change predictions, bottle sizes and her usual bedtime keep to her
  routine on the local clock after landing. That's what travelling parents aim
  for; the jet-lagged first days stay hard to call whatever the model.
- Days logged on another clock are left out of the comparisons that line days
  up hour by hour: the catch-up points and the change detector. After a flight
  they stay quiet until there are local days to compare with, rather than
  reporting nonsense.

**What it changes at home: nothing.** On her log to 22 November, the
predictions, catch-up points and daily measures were identical with every
entry tagged as Sydney, across 811 checks through November.

**Tested** by a fortnight on a Sydney routine and two days in London on the
same local routine (`src/lib/clock.test.ts`). With the phone in London, the
bedtime, nap and bedtime-hour tests fail on the old phone-clock reading and
pass on hers.

### Things that were tried and didn't help

Worth recording so they aren't tried again. None of these beat the model above
on the same backtest:

- **Smooth kernel weighting** by hour and recency instead of hard buckets — no
  better, on any bandwidth or half-life.
- **The size of the last feed** predicting how long she'd go. Raw correlation
  looked promising (r = 0.36) but it vanishes once you condition on the hour,
  and every weighting made the error worse.
- **The wake window before a sleep** predicting how long the sleep lasts
  (r = −0.11 — essentially nothing). The *sleep before a wake window* was
  listed here too, on a similar overall correlation, but that test was
  wrong-shaped: the effect only shows for short naps, and a few hundred long
  sleeps drowned it out. It is now used — see *Short naps* above.
- **A growth trend line** (Theil–Sen) for bottle size instead of the median —
  identical error at every window length.
- **Predicting changes from feeds.** 71% of changes happen within 15 minutes of
  a feed, but she's fed about twice as often as she's changed, so "the next
  feed" is a much worse guess (163 min vs 44) and snapping the gap estimate to
  a predicted feed is worse still (59 min vs 38).
- **Learning the nap-length effect for every nap**, not just short ones. After
  a 40–90 minute nap she does stay up about 9% longer, but using it made
  wind-down slightly worse (16.0 → 16.1 min).
- **Time awake before a sleep, or a feed just before it**, predicting how long
  she sleeps. Neither held up: the halves of the data disagreed, and she is
  fed before nearly every sleep, so there is nothing to compare against.
- **Weighting recent days more** (a recency-weighted median, half-lives of 3
  to 7 days) instead of a hard two-week cut-off, retried on her log to
  2 October — wake-ups got worse on the newest weeks (37–41 min against 35).
- **Separate night and day pools for sleep length**, so 6pm catnaps don't
  pull down a bedtime sleep — a minute's difference at most, either way.
- **Shorter windows for feed and change timing** (5 to 10 days instead of
  14) — tied on her log, but 2–4 minutes worse on the simulated baby, where
  fewer stretches mean more noise. Feed sizes did move to one week: no better
  on her log to 7 September, but on the log to 2 October it tied or did a
  little better on both.
- **Tuning the history window, bucket width and minimum sample count.** The
  differences across ninety-odd combinations were around a minute — noise at
  this sample size — so the defaults stayed put.

## Noticing changes

Every morning her night (7pm to 7am) is measured: the longest stretch, how many
times she woke, and how long she slept. Every evening her day is measured: how
long her naps were and how long she slept, and every midnight how many feeds
she had (top-ups counted in). Each measure is compared with her own fortnight
before. A change is reported only when **3 days in a row** all sit outside the
middle half of that fortnight, the same way, and by enough to matter: a quarter
for times, 1 waking, or 2 feeds. One bad night is a bad night.

A change is measured against the fortnight before *it began*, not the
fortnight before today. Otherwise, a week into a rough patch, the rough nights
would have become her "usual" and the alert would quietly vanish while it was
still going on. A change is shown for up to two weeks. After that it is her new
normal, and the predictions, which learn from her last fortnight, have caught
up with it.

Run back over her log from 25 July to 7 September, the rule raised 8 changes,
about one every five days. Each was shown for 3 to 13 days, and they matched
what happened: feeds jumping from 12 to 15 a day at three and a half weeks, naps
shortening at the end of July, and her longest night stretch growing through
August as her nights drew out.

A sleep belongs to whichever of the night or the day holds most of it, so a
6:20pm bedtime that runs to 10:30 counts as the start of her night, not a nap.
A night isn't measured while she is still asleep in it.

**The 4-month sleep regression.** It is a lasting change in how her sleep
cycles work. It commonly starts between about 12 and 20 weeks and settles
within 2 to 6 weeks. No log can tell in advance *when* it will start, so the
watch looks for its signs instead: more night wakings, a shorter longest
stretch, less night sleep, and naps cut to one cycle (45 minutes or less). One
night sign held for 3 nights makes it *Maybe starting*. Two night signs, or one
with one-cycle naps, make it *Likely started*. It watches from 10 to 24 weeks
and keeps following a regression for up to six weeks. To test it, a regression
was planted into her real log at different dates: night sleep broken every 90
minutes, naps cut to 40 minutes, or a milder version where each long night
sleep is split once.

| | |
|---|---|
| Nights to notice it | 1–3 |
| While it went on | flagged every day, both versions |
| Once it ended | cleared after 2 normal nights |
| On her real log, 25 Jul – 7 Sep, age ignored | never flagged (0 of 45 days) |

While a change in her nights is showing, the wake-up prediction learns only
from the days since it began (see *Her most recent weeks count most* above).
Nothing else here feeds a prediction.

## If the published site stops working

If `https://kennytseau.github.io/Baby-monitoring/` shows GitHub's "There isn't a
GitHub Pages site here" page, Pages has been switched off for the repository —
the app itself is fine. Turn it back on:

**Settings → Pages → Build and deployment → Source: GitHub Actions.**

Then go to the **Actions** tab, open the most recent *Deploy to GitHub Pages*
run on the default branch and click **Re-run all jobs**. The site is back a
minute later.

Two things unpublish a site by accident, both on that Settings → Pages screen:
changing *Source* away from **GitHub Actions**, and the **Unpublish site**
button lower down the page.

A failed deploy never takes the site down on its own — the previous
deployment keeps serving until a new one succeeds.

## How it's built

- **Vite + React + TypeScript**, React Router for the tab navigation
- Plain CSS design system in `src/styles/global.css` (mobile-first, automatic
  light/dark mode). Built for recent iPhones:
  - every control is at least 44pt tall, and every button dips when pressed;
  - it keeps clear of the Dynamic Island and the home indicator;
  - taps paint within about 100 ms even on a months-long log.
- **Opens offline.** A service worker, written at build time by `vite.config.ts`,
  keeps the app's own files on the phone, so it opens at once with no network
  (in flight mode, or roaming abroad). It caches no data, and sync requests go
  straight to the network. A new version downloads in the background and takes
  over the next time the app is opened fresh.
- Hand-rolled SVG growth charts (`src/components/GrowthChart.tsx`) — no chart
  library
- All state in a single versioned `localStorage` document
  (`src/lib/storage.ts`) behind a React context (`src/hooks/useAppState.tsx`).
  The document is migrated on load, so data logged under an older schema keeps
  working
- Local-first sync: the device is always the source of truth for what you can
  see, and `src/lib/sync.ts` merges the server's records into it last-write-wins
  (tombstones for deletes, a pending queue for changes made offline). The
  server (`worker/`) is a dependency-free Cloudflare Worker over D1
- A running nursing session is just a log entry with the side and its start
  time on it, so the timer survives a reload (and a flat battery)
- Every prediction shares one estimator (`src/lib/patterns.ts`) — recent
  samples, bucketed by hour of day, median and quartiles — so sleep, feeds and
  nappies cannot drift apart in how they are worked out

```
src/
  lib/        age math, storage + schema migrations, log maths (durations,
              wake windows, day totals), the shared hour-of-day estimator and
              the sleep / feed / nappy predictions built on it, sync merge +
              client, percentiles, formatting
  data/       milestone dataset (Learn the Signs. Act Early.), growth curve tables (WHO),
              typical ranges by age (for reading only)
  hooks/      app state provider, quick-log actions, ticking clock, night mode
  pages/      Onboarding, Home, Milestones, Growth, DailyLog, Trends, Memories
  components/ TabBar, GrowthChart, QuickLog, NursingTimer, DayTimeline,
              DayTotalsCard, RhythmCard, NeedsCard, TrendChart,
              SleepPatternChart, AgeGuidesCard, SharingPanel, SyncBanner
worker/       sync server: Cloudflare Worker + D1 schema
```

## Data & privacy

Unpaired, all data lives in your browser's `localStorage` and never leaves the
device. Paired, it also lives in the D1 database of the Worker **you** deployed
to **your** Cloudflare account — nobody else's server is involved, and the only
thing that opens it is the family code. Either way there are no accounts, no
third-party analytics and nothing sold.

Clearing site data still erases the copy on that phone (a paired phone pulls it
back from the shared log; an unpaired one does not), so download a JSON backup
from *Settings & data* before clearing or switching devices.

## Ideas for later

- Photos on memories (needs IndexedDB — `localStorage` is too small)
- Per-entry attribution ("logged by Mum") now that two devices share a log
- Pruning old tombstones so a long-running log stays small
- Reminders (tummy time, vitamin D drops), and a service worker for full
  offline installs

## A note on the data sources

Her age is shown in weeks and days for as long as that is useful. Switching to
months later is one constant, `AGE_IN_MONTHS_FROM_DAYS` in `src/lib/age.ts`.

The typical ranges on the Growth tab come from Australian guidance, as
narrow as it goes. The national guidelines give one range for most of the
first year, so the month-by-month bands come from Karitane and Tresillian, the
NSW parenting services, with NSW Health's own figures alongside where they
add something:

| Guide | Bands and sources |
| --- | --- |
| Sleep in 24 hours | 24-Hour Movement Guidelines to 3 months and from 1 year; Karitane 3–6 months (14–15 h) and 7–12 months (12–14 h) |
| Naps | Tresillian at 6–12 weeks, 3–5, 6–8, 9–12 and 12–18 months; Sydney Children's Hospitals Network (NSW Health) at 3–6 and 6–9 months, where it counts a nap more; Raising Children Network for toddlers |
| Day sleep in total | Tresillian 3–5 months (3–4 h), 6–8 and 9–12 months (2–3 h), 12–18 months; Raising Children Network for toddlers |
| Awake between sleeps | Tresillian to 3 months and at 9–12 months; Karitane at 3–4½, 4½–6 and 6–9 months |
| Feeds | Raising Children Network and Pregnancy, Birth and Baby to 4 months; Tresillian 4–5 months; Karitane 6–12 months; checked against South Eastern Sydney Local Health District (NSW Health) |
| Formula | NHMRC Infant Feeding Guidelines, as South Eastern Sydney Local Health District (NSW Health) gives them: about 150 ml per kg a day to 3 months, about 120 to 6, then about 100 (90 for some) alongside solids |
| Wet nappies | Raising Children Network; South Eastern Sydney Local Health District (NSW Health) |
| Weight gain | Tresillian and RCH Melbourne |

Wake windows after 12 months and the newborn nap pattern are commonly quoted
rather than published guidance, and the card says so.

Growth curves closely approximate the WHO Child Growth Standards percentiles
(transcribed values for visualization, not the official LMS tables). These
are the charts Australia uses from birth to 2 years. Milestone content follows
the 2022 "Learn the Signs. Act Early." checklists from the US CDC. NSW Health
uses the same checklists in the Blue Book as its main developmental monitoring
tool, so the milestones match what your child health nurse checks against.

**None of this is medical advice.** Every baby develops at her own pace. Your
maternal and child health nurse or GP is the reference for anything that
concerns you, especially missed milestones, lost skills, or growth worries.
