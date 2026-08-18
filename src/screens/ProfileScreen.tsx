import { motion } from 'framer-motion';
import { useMemo, useState } from 'react';
import type { Course } from '@/content/types';
import { COURSES, vocabIndex } from '@/content';
import { Mascot, type MascotOutfit } from '@/components/mascot/Mascot';
import { Button, IconButton } from '@/components/ui/Button';
import { AnimatedNumber, BerryIcon, Chip, Modal, ProgressBar, StreakFlame } from '@/components/ui/Bits';
import { BarChart, LineChart, SERIES, StreakCalendar, TopicBars } from '@/components/charts/Charts';
import {
  ACHIEVEMENT_DEFS,
  DAILY_GOALS,
  OUTFITS,
  STREAK_FREEZE_COST,
  dateKeyOffset,
  levelProgress,
  useStore,
  type DailyGoal,
} from '@/store/useStore';
import { masteryLevel, MASTERY_META, strength } from '@/lib/srs';
import { listVoices, speak } from '@/audio/tts';
import { setSfxEnabled, sfx } from '@/audio/sfx';

/* ============================================================================
   PROFILE / STATS
   ----------------------------------------------------------------------------
   Four tabs: Stats (real charts), Achievements, Shop, Settings — plus the
   weekly recap, which summarises the last seven days.
   ========================================================================== */

type Tab = 'stats' | 'awards' | 'shop' | 'settings';

export function ProfileScreen({ course, onBack }: { course: Course; onBack: () => void }) {
  const [tab, setTab] = useState<Tab>('stats');

  const learnerName = useStore((s) => s.learnerName);
  const xp = useStore((s) => s.xp);
  const streak = useStore((s) => s.streak);
  const bestStreak = useStore((s) => s.bestStreak);
  const outfit = useStore((s) => s.outfit);
  const berries = useStore((s) => s.berries);

  const level = levelProgress(xp);

  return (
    <div className="mx-auto min-h-dvh w-full max-w-2xl px-5 py-6">
      <header className="flex items-center gap-3">
        <IconButton label="Back to path" onClick={onBack}>
          <BackIcon />
        </IconButton>
        <h1 className="font-display text-2xl font-extrabold">Profile</h1>
      </header>

      {/* --------------------------------------------------------- hero */}
      <motion.section
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="mt-5 overflow-hidden rounded-3xl border-2 border-surface-3 bg-gradient-to-br from-surface-2 to-surface p-6"
      >
        <div className="flex items-center gap-5">
          <Mascot mood="happy" outfit={outfit} size={104} />
          <div className="min-w-0 flex-1">
            <h2 className="truncate font-display text-2xl font-extrabold">
              {learnerName || 'Learner'}
            </h2>
            <p className="text-sm text-lilac">
              {course.flag} {course.name} · Level {level.level}
            </p>

            <div className="mt-3 flex items-center gap-2">
              <ProgressBar value={level.pct} className="h-2.5 flex-1" />
              <span className="shrink-0 text-xs font-extrabold text-lilac-dim tabular-nums">
                {level.into}/{level.needed}
              </span>
            </div>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-4 gap-2 text-center">
          <HeroStat label="Total XP" value={<AnimatedNumber value={xp} duration={1} />} />
          <HeroStat
            label="Streak"
            value={
              <span className="flex items-center justify-center gap-1">
                <StreakFlame streak={streak} size={18} />
                {streak}
              </span>
            }
          />
          <HeroStat label="Best" value={bestStreak} />
          <HeroStat
            label="Berries"
            value={
              <span className="flex items-center justify-center gap-1">
                <BerryIcon size={16} />
                {berries}
              </span>
            }
          />
        </div>
      </motion.section>

      {/* --------------------------------------------------------- tabs */}
      <div className="mt-5 flex gap-1 rounded-2xl bg-surface p-1">
        {(
          [
            ['stats', 'Stats'],
            ['awards', 'Awards'],
            ['shop', 'Shop'],
            ['settings', 'Settings'],
          ] as [Tab, string][]
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => {
              sfx.tap();
              setTab(key);
            }}
            className={`relative flex-1 rounded-xl px-2 py-2.5 text-sm font-extrabold transition-colors ${
              tab === key ? 'text-ink' : 'text-lilac hover:text-cream'
            }`}
          >
            {tab === key && (
              <motion.span
                layoutId="tab-pill"
                className="absolute inset-0 rounded-xl bg-honey-500"
                transition={{ type: 'spring', stiffness: 450, damping: 34 }}
              />
            )}
            <span className="relative">{label}</span>
          </button>
        ))}
      </div>

      {/* Keyed, enter-only — see the note in App.tsx. Panel switching must not
          depend on an exit animation reporting completion. */}
      <motion.div
        key={tab}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22 }}
        className="mt-5 pb-14"
      >
          {tab === 'stats' && <StatsTab course={course} />}
          {tab === 'awards' && <AwardsTab />}
          {tab === 'shop' && <ShopTab />}
        {tab === 'settings' && <SettingsTab course={course} />}
      </motion.div>
    </div>
  );
}

function HeroStat({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="rounded-2xl bg-ink-2/60 p-2.5">
      <p className="font-display text-lg font-extrabold text-cream tabular-nums">{value}</p>
      <p className="text-[10px] font-extrabold uppercase tracking-wider text-lilac-dim">{label}</p>
    </div>
  );
}

/* ========================================================================== */
/* STATS                                                                       */

function StatsTab({ course }: { course: Course }) {
  const days = useStore((s) => s.days);
  const cards = useStore((s) => s.cards);
  const lessons = useStore((s) => s.lessons);
  const dailyGoal = useStore((s) => s.dailyGoal);

  const vocab = useMemo(() => vocabIndex(course), [course]);
  const now = Date.now();

  /** XP per day, keyed by date — the calendar heatmap's input. */
  const calendarDays = useMemo(
    () => Object.fromEntries(Object.entries(days).map(([k, v]) => [k, v.xp])),
    [days],
  );

  /* --- last 14 days --- */
  const recent = useMemo(() => {
    const out = [];
    for (let i = 13; i >= 0; i--) {
      const key = dateKeyOffset(-i);
      const day = days[key];
      const label = new Date(key + 'T12:00:00').toLocaleDateString(undefined, {
        month: 'numeric',
        day: 'numeric',
      });
      out.push({
        key,
        label,
        xp: day?.xp ?? 0,
        // -1 marks "no data" so the line chart draws a gap, not a 0% dip.
        accuracy: day && day.answered > 0 ? (day.correct / day.answered) * 100 : -1,
        timeMs: day?.timeMs ?? 0,
      });
    }
    return out;
  }, [days]);

  /* --- last 7 days recap --- */
  const week = recent.slice(-7);
  const weekXp = week.reduce((n, d) => n + d.xp, 0);
  const weekTime = week.reduce((n, d) => n + d.timeMs, 0);
  const weekDaysActive = week.filter((d) => d.xp > 0).length;
  const weekAnswered = week.reduce((n, d) => n + (days[d.key]?.answered ?? 0), 0);
  const weekCorrect = week.reduce((n, d) => n + (days[d.key]?.correct ?? 0), 0);
  const weekAccuracy = weekAnswered > 0 ? Math.round((weekCorrect / weekAnswered) * 100) : 0;

  const prevWeek = recent.slice(0, 7);
  const prevWeekXp = prevWeek.reduce((n, d) => n + d.xp, 0);
  const xpDelta = weekXp - prevWeekXp;

  const goalXp = DAILY_GOALS[dailyGoal].xp;
  const goalHitDays = week.filter((d) => d.xp >= goalXp).length;

  /* --- per-unit mastery --- */
  const unitMastery = useMemo(() => {
    const seriesColors = [SERIES.honey, SERIES.mint, SERIES.blue];
    return course.units.map((unit, i) => {
      const unitVocab = course.vocab.filter((v) => v.unitId === unit.id);
      const known = unitVocab.filter((v) => {
        const card = cards[v.id];
        return card && card.total > 0 && strength(card, now) >= 0.6;
      }).length;
      return {
        label: `Unit ${unit.index} · ${unit.title}`,
        value: known,
        total: unitVocab.length,
        color: seriesColors[i % seriesColors.length],
      };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [course, cards]);

  /* --- strongest / weakest --- */
  const ranked = useMemo(() => {
    const list = Object.values(cards)
      .filter((c) => c.total >= 2)
      .map((c) => ({ card: c, s: strength(c, now), entry: vocab.get(c.vocabId) }))
      .filter((r) => r.entry);
    return {
      strongest: [...list].sort((a, b) => b.s - a.s).slice(0, 5),
      weakest: [...list].sort((a, b) => a.s - b.s).slice(0, 5),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cards, vocab]);

  const masteryCounts = useMemo(() => {
    const acc: Record<string, number> = {};
    for (const c of Object.values(cards)) {
      if (c.total === 0) continue;
      const l = masteryLevel(c, now);
      acc[l] = (acc[l] ?? 0) + 1;
    }
    return acc;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cards]);

  const totalCards = Object.values(cards).filter((c) => c.total > 0).length;
  const totalTime = Object.values(days).reduce((n, d) => n + d.timeMs, 0);

  return (
    <div className="space-y-5">
      {/* ---------------------------------------------------- weekly recap */}
      <Card>
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="font-display text-lg font-extrabold">This week</h3>
            <p className="text-xs text-lilac-dim">Last 7 days</p>
          </div>
          {prevWeekXp > 0 && (
            <Chip tone={xpDelta >= 0 ? 'mint' : 'berry'}>
              {xpDelta >= 0 ? '▲' : '▼'} {Math.abs(xpDelta)} XP vs last week
            </Chip>
          )}
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <MiniStat label="XP" value={weekXp} color={SERIES.honeyInk} />
          <MiniStat label="Accuracy" value={`${weekAccuracy}%`} color={SERIES.mintInk} />
          <MiniStat label="Active days" value={`${weekDaysActive}/7`} color={SERIES.blueInk} />
          <MiniStat label="Time" value={formatDuration(weekTime)} color="#c3b2e8" />
        </div>

        <p className="mt-4 rounded-xl bg-surface-2 px-3 py-2.5 text-sm text-lilac">
          {weekDaysActive === 0
            ? 'No practice logged this week yet — a five-minute lesson is enough to start a streak.'
            : goalHitDays >= 5
              ? `You hit your daily goal ${goalHitDays} days out of 7. That's the habit working.`
              : `You hit your daily goal on ${goalHitDays} of 7 days. ${
                  goalHitDays < 3 ? 'Try dropping the goal a notch — consistency beats intensity.' : 'Nearly there.'
                }`}
        </p>
      </Card>

      {/* ------------------------------------------------------ accuracy */}
      <Card>
        <h3 className="font-display text-lg font-extrabold">Accuracy over time</h3>
        <p className="mb-3 text-xs text-lilac-dim">
          Share of answers correct each day. Days with no practice are left blank.
        </p>
        <LineChart
          title="Accuracy over the last 14 days"
          data={recent.map((d) => ({ label: d.label, value: d.accuracy }))}
          color={SERIES.mint}
          inkColor={SERIES.mintInk}
        />
      </Card>

      {/* ----------------------------------------------------------- XP */}
      <Card>
        <h3 className="font-display text-lg font-extrabold">XP per day</h3>
        <p className="mb-3 text-xs text-lilac-dim">Last 14 days.</p>
        <BarChart
          title="XP earned per day over the last 14 days"
          data={recent.map((d) => ({ label: d.label.split('/')[1] ?? d.label, value: d.xp }))}
          suffix=" XP"
        />
      </Card>

      {/* ------------------------------------------------------ calendar */}
      <Card>
        <h3 className="font-display text-lg font-extrabold">Practice calendar</h3>
        <p className="mb-3 text-xs text-lilac-dim">Every day you practised, and how hard.</p>
        <StreakCalendar days={calendarDays} title="Practice calendar" />
      </Card>

      {/* --------------------------------------------------- unit mastery */}
      <Card>
        <h3 className="font-display text-lg font-extrabold">Mastery by unit</h3>
        <p className="mb-3 text-xs text-lilac-dim">
          Words you'd currently recall, out of each unit's vocabulary.
        </p>
        <TopicBars title="Mastery by unit" data={unitMastery} />
      </Card>

      {/* -------------------------------------------------- vocab spread */}
      <Card>
        <h3 className="font-display text-lg font-extrabold">Vocabulary strength</h3>
        <p className="mb-3 text-xs text-lilac-dim">
          {totalCards} words tracked · {formatDuration(totalTime)} total practice ·{' '}
          {Object.keys(lessons).length} lessons finished
        </p>

        {totalCards > 0 ? (
          <>
            <div className="flex h-4 gap-[2px] overflow-hidden rounded-full">
              {(['learning', 'familiar', 'strong', 'mastered'] as const).map((level) => {
                const n = masteryCounts[level] ?? 0;
                if (!n) return null;
                return (
                  <motion.div
                    key={level}
                    initial={{ width: 0 }}
                    animate={{ width: `${(n / totalCards) * 100}%` }}
                    transition={{ duration: 0.7, ease: 'easeOut' }}
                    style={{ background: MASTERY_META[level].color }}
                    className="first:rounded-l-full last:rounded-r-full"
                  />
                );
              })}
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2 text-xs font-bold sm:grid-cols-4">
              {(['learning', 'familiar', 'strong', 'mastered'] as const).map((level) => (
                <span key={level} className="flex items-center gap-1.5 text-lilac-dim">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ background: MASTERY_META[level].color }}
                  />
                  {MASTERY_META[level].label} · {masteryCounts[level] ?? 0}
                </span>
              ))}
            </div>
          </>
        ) : (
          <p className="py-4 text-center text-sm text-lilac-dim">Finish a lesson to start tracking.</p>
        )}
      </Card>

      {/* --------------------------------------------- strongest/weakest */}
      {ranked.strongest.length > 0 && (
        <div className="grid gap-5 sm:grid-cols-2">
          <Card>
            <h3 className="font-display text-lg font-extrabold text-mint-300">Strongest</h3>
            <ul className="mt-3 space-y-2">
              {ranked.strongest.map((r) => (
                <WordRow key={r.card.vocabId} target={r.entry!.target} native={r.entry!.native} s={r.s} />
              ))}
            </ul>
          </Card>
          <Card>
            <h3 className="font-display text-lg font-extrabold text-coral-300">Needs work</h3>
            <ul className="mt-3 space-y-2">
              {ranked.weakest.map((r) => (
                <WordRow key={r.card.vocabId} target={r.entry!.target} native={r.entry!.native} s={r.s} />
              ))}
            </ul>
          </Card>
        </div>
      )}
    </div>
  );
}

function WordRow({ target, native, s }: { target: string; native: string; s: number }) {
  return (
    <li className="flex items-center gap-3">
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-bold text-cream" lang="fr">
          {target}
        </p>
        <p className="truncate text-xs text-lilac-dim">{native}</p>
      </div>
      <div className="h-1.5 w-14 shrink-0 overflow-hidden rounded-full bg-surface-2">
        <div className="h-full rounded-full bg-lilac" style={{ width: `${s * 100}%` }} />
      </div>
    </li>
  );
}

function MiniStat({ label, value, color }: { label: string; value: React.ReactNode; color: string }) {
  return (
    <div className="rounded-2xl bg-surface-2 p-3">
      <p className="font-display text-xl font-extrabold tabular-nums" style={{ color }}>
        {value}
      </p>
      <p className="text-[10px] font-extrabold uppercase tracking-wider text-lilac-dim">{label}</p>
    </div>
  );
}

/* ========================================================================== */
/* AWARDS                                                                      */

function AwardsTab() {
  const achievements = useStore((s) => s.achievements);
  const unlocked = ACHIEVEMENT_DEFS.filter((a) => achievements[a.id] != null);
  const locked = ACHIEVEMENT_DEFS.filter((a) => achievements[a.id] == null);

  return (
    <div className="space-y-5">
      <Card>
        <div className="flex items-baseline justify-between">
          <h3 className="font-display text-lg font-extrabold">Achievements</h3>
          <span className="text-sm font-extrabold text-honey-400">
            {unlocked.length}/{ACHIEVEMENT_DEFS.length}
          </span>
        </div>
        <ProgressBar value={unlocked.length / ACHIEVEMENT_DEFS.length} className="mt-3 h-2.5" />
      </Card>

      {unlocked.length > 0 && (
        <div className="grid gap-3 sm:grid-cols-2">
          {unlocked.map((a, i) => (
            <motion.div
              key={a.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.05 }}
              className="flex items-center gap-3 rounded-2xl border-2 border-honey-600/50 bg-honey-500/10 p-4"
            >
              <span className="text-3xl" aria-hidden="true">
                {a.icon}
              </span>
              <div className="min-w-0">
                <p className="font-display font-extrabold text-cream">{a.title}</p>
                <p className="truncate text-xs text-lilac">{a.description}</p>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        {locked.map((a) => (
          <div
            key={a.id}
            className="flex items-center gap-3 rounded-2xl border-2 border-surface-3 bg-surface p-4 opacity-55"
          >
            <span className="text-3xl grayscale" aria-hidden="true">
              {a.icon}
            </span>
            <div className="min-w-0">
              <p className="font-display font-extrabold text-lilac">{a.title}</p>
              <p className="truncate text-xs text-lilac-dim">{a.description}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ========================================================================== */
/* SHOP                                                                        */

function ShopTab() {
  const berries = useStore((s) => s.berries);
  const ownedOutfits = useStore((s) => s.ownedOutfits);
  const outfit = useStore((s) => s.outfit);
  const streakFreezes = useStore((s) => s.streakFreezes);
  const buyOutfit = useStore((s) => s.buyOutfit);
  const setOutfit = useStore((s) => s.setOutfit);
  const buyFreeze = useStore((s) => s.buyStreakFreeze);

  const [preview, setPreview] = useState<MascotOutfit>(outfit);

  return (
    <div className="space-y-5">
      <Card>
        <div className="flex items-center justify-between">
          <h3 className="font-display text-lg font-extrabold">Berries</h3>
          <span className="flex items-center gap-2 font-display text-2xl font-extrabold">
            <BerryIcon size={24} />
            {berries}
          </span>
        </div>
        <p className="mt-1 text-xs text-lilac-dim">
          Earned from lessons and reviews. Perfect lessons pay extra.
        </p>
      </Card>

      {/* --------------------------------------------------- streak freeze */}
      <Card>
        <div className="flex items-start gap-4">
          <span className="text-4xl" aria-hidden="true">
            🧊
          </span>
          <div className="flex-1">
            <h3 className="font-display text-lg font-extrabold">Streak freeze</h3>
            <p className="text-sm text-lilac">
              Automatically saves your streak if you miss exactly one day. You can hold two.
            </p>
            <p className="mt-1 text-xs font-extrabold text-sky-400">You have {streakFreezes}/2</p>
          </div>
        </div>
        <Button
          fullWidth
          className="mt-4"
          disabled={berries < STREAK_FREEZE_COST || streakFreezes >= 2}
          onClick={() => {
            if (buyFreeze()) sfx.purchase();
          }}
        >
          {streakFreezes >= 2 ? 'Storage full' : `Buy for ${STREAK_FREEZE_COST} berries`}
        </Button>
      </Card>

      {/* -------------------------------------------------------- outfits */}
      <Card>
        <h3 className="font-display text-lg font-extrabold">Pim's wardrobe</h3>
        <p className="mb-4 text-xs text-lilac-dim">Purely cosmetic. Purely important.</p>

        <div className="mb-4 grid place-items-center rounded-2xl bg-ink-2/60 py-4">
          <Mascot mood="happy" outfit={preview} size={140} />
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {OUTFITS.map((o) => {
            const owned = ownedOutfits.includes(o.id);
            const equipped = outfit === o.id;
            const affordable = berries >= o.cost;

            return (
              <motion.button
                key={o.id}
                type="button"
                whileTap={{ scale: 0.96 }}
                onMouseEnter={() => setPreview(o.id)}
                onFocus={() => setPreview(o.id)}
                onClick={() => {
                  setPreview(o.id);
                  if (owned) {
                    sfx.select();
                    setOutfit(o.id);
                  } else if (buyOutfit(o.id)) {
                    sfx.purchase();
                  } else {
                    sfx.wrong();
                  }
                }}
                disabled={!owned && !affordable}
                className={`rounded-2xl border-2 p-3 text-center transition-colors ${
                  equipped
                    ? 'border-honey-600 bg-honey-500/15'
                    : owned
                      ? 'border-surface-3 bg-surface-2 hover:border-hairline'
                      : affordable
                        ? 'border-surface-3 bg-surface hover:border-hairline'
                        : 'border-surface-2 bg-surface opacity-45'
                }`}
              >
                <div className="text-3xl" aria-hidden="true">
                  {o.icon}
                </div>
                <p className="mt-1 text-xs font-extrabold text-cream">{o.name}</p>
                <p className="mt-0.5 text-[11px] font-bold text-lilac-dim">
                  {equipped ? 'Equipped' : owned ? 'Tap to wear' : `${o.cost} 🫐`}
                </p>
              </motion.button>
            );
          })}
        </div>
      </Card>
    </div>
  );
}

/* ========================================================================== */
/* SETTINGS                                                                    */

function SettingsTab({ course }: { course: Course }) {
  const dailyGoal = useStore((s) => s.dailyGoal);
  const setDailyGoal = useStore((s) => s.setDailyGoal);
  const settings = useStore((s) => s.settings);
  const setSetting = useStore((s) => s.setSetting);
  const learnerName = useStore((s) => s.learnerName);
  const setLearnerName = useStore((s) => s.setLearnerName);
  const resetAll = useStore((s) => s.resetAll);
  const setCourse = useStore((s) => s.setCourse);

  const [confirmReset, setConfirmReset] = useState(false);
  const voices = useMemo(() => listVoices(course.code), [course.code]);

  return (
    <div className="space-y-5">
      <Card>
        <h3 className="font-display text-lg font-extrabold">Language</h3>
        <p className="mt-1 text-xs text-lilac-dim">
          Each language keeps its own path progress and review schedule — switching back and
          forth never loses anything.
        </p>
        <div className="mt-3 grid gap-2">
          {COURSES.map((c) => {
            const active = c.id === course.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  sfx.select();
                  setCourse(c.id);
                }}
                className={`flex items-center gap-3 rounded-xl border-2 px-4 py-3 text-left transition-colors ${
                  active
                    ? 'border-honey-600 bg-honey-500/15 text-cream'
                    : 'border-surface-3 bg-surface-2 text-lilac hover:border-hairline'
                }`}
              >
                <span className="text-2xl" aria-hidden="true">
                  {c.flag}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-extrabold">{c.name}</span>
                  <span className="text-xs text-lilac-dim">{c.nativeName}</span>
                </span>
                {active && <span className="text-honey-400">✓</span>}
              </button>
            );
          })}
        </div>
      </Card>

      <Card>
        <h3 className="font-display text-lg font-extrabold">Your name</h3>
        <input
          value={learnerName}
          onChange={(e) => setLearnerName(e.target.value)}
          maxLength={24}
          placeholder="Learner"
          className="mt-3 w-full rounded-xl border-2 border-surface-3 bg-surface-2 px-4 py-3
                     font-bold text-cream placeholder:text-lilac-dim/50 focus:border-honey-500 focus:outline-none"
        />
      </Card>

      <Card>
        <h3 className="font-display text-lg font-extrabold">Daily goal</h3>
        <div className="mt-3 grid gap-2">
          {(Object.keys(DAILY_GOALS) as DailyGoal[]).map((key) => {
            const g = DAILY_GOALS[key];
            const active = dailyGoal === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => {
                  sfx.select();
                  setDailyGoal(key);
                }}
                className={`flex items-center justify-between rounded-xl border-2 px-4 py-3 text-left transition-colors ${
                  active
                    ? 'border-honey-600 bg-honey-500/15 text-cream'
                    : 'border-surface-3 bg-surface-2 text-lilac hover:border-hairline'
                }`}
              >
                <span>
                  <span className="block font-extrabold">{g.label}</span>
                  <span className="text-xs text-lilac-dim">{g.blurb}</span>
                </span>
                <span className="font-display font-extrabold">{g.xp} XP</span>
              </button>
            );
          })}
        </div>
      </Card>

      <Card>
        <h3 className="font-display text-lg font-extrabold">Audio</h3>

        <label className="mt-3 flex cursor-pointer items-center justify-between rounded-xl bg-surface-2 px-4 py-3">
          <span className="font-bold text-cream">Sound effects</span>
          <Toggle
            checked={settings.sfx}
            onChange={(v) => {
              setSetting('sfx', v);
              setSfxEnabled(v);
              if (v) sfx.select();
            }}
          />
        </label>

        <div className="mt-3">
          <label className="block text-sm font-bold text-lilac" htmlFor="voice-select">
            {course.name} voice
          </label>
          <select
            id="voice-select"
            value={settings.voiceURI ?? ''}
            onChange={(e) => setSetting('voiceURI', e.target.value || null)}
            className="mt-1.5 w-full rounded-xl border-2 border-surface-3 bg-surface-2 px-4 py-3
                       font-bold text-cream focus:border-honey-500 focus:outline-none"
          >
            <option value="">Automatic (best available)</option>
            {voices.map((v) => (
              <option key={v.voiceURI} value={v.voiceURI}>
                {v.name} ({v.lang})
              </option>
            ))}
          </select>
          {voices.length === 0 && (
            <p className="mt-1.5 text-xs text-lilac-dim">
              No {course.name} voices found. Your browser will fall back to its default voice.
            </p>
          )}
          <Button
            variant="outline"
            size="sm"
            className="mt-3"
            onClick={() => void speak('Bonjour ! Je m’appelle Pim.', { voiceURI: settings.voiceURI })}
          >
            Test voice
          </Button>
        </div>

        <div className="mt-4">
          <label className="flex items-baseline justify-between text-sm font-bold text-lilac">
            Speaking speed
            <span className="text-xs text-lilac-dim">{Math.round(settings.ttsRate * 100)}%</span>
          </label>
          <input
            type="range"
            min={0.5}
            max={1.2}
            step={0.02}
            value={settings.ttsRate}
            onChange={(e) => setSetting('ttsRate', Number(e.target.value))}
            className="mt-2 w-full accent-honey-500"
          />
        </div>
      </Card>

      <Card>
        <h3 className="font-display text-lg font-extrabold text-coral-300">Danger zone</h3>
        <p className="mt-1 text-sm text-lilac">
          Progress is stored only in this browser — there are no accounts yet, so a reset can't be
          undone.
        </p>
        <Button variant="danger" fullWidth className="mt-4" onClick={() => setConfirmReset(true)}>
          Reset all progress
        </Button>
      </Card>

      <Modal open={confirmReset} onClose={() => setConfirmReset(false)}>
        <div className="text-center">
          <Mascot mood="sad" size={110} className="mx-auto" still />
          <h3 className="mt-3 font-display text-2xl font-extrabold">Erase everything?</h3>
          <p className="mt-2 text-lilac">
            Your XP, streak, achievements and every word's review schedule will be deleted
            permanently.
          </p>
          <div className="mt-6 grid gap-3">
            <Button fullWidth onClick={() => setConfirmReset(false)}>
              Keep my progress
            </Button>
            <Button
              variant="danger"
              fullWidth
              onClick={() => {
                void resetAll();
                setConfirmReset(false);
              }}
            >
              Yes, erase it all
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`relative h-7 w-12 rounded-full transition-colors ${
        checked ? 'bg-mint-500' : 'bg-surface-3'
      }`}
    >
      <motion.span
        layout
        transition={{ type: 'spring', stiffness: 600, damping: 32 }}
        className="absolute top-1 h-5 w-5 rounded-full bg-white"
        style={{ left: checked ? 26 : 4 }}
      />
    </button>
  );
}

/* -------------------------------------------------------------------------- */

function Card({ children }: { children: React.ReactNode }) {
  return <section className="rounded-3xl border-2 border-surface-3 bg-surface p-5">{children}</section>;
}

function formatDuration(ms: number): string {
  const mins = Math.round(ms / 60000);
  if (mins < 60) return `${mins}m`;
  const h = Math.floor(mins / 60);
  return `${h}h ${mins % 60}m`;
}

function BackIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M15 5l-7 7 7 7"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
