import { memo, useSyncExternalStore, type ReactNode, type CSSProperties } from 'react';
import { flushSync } from 'react-dom';

type Character = { id: string; name: string; movie: string; type: string; bg: string; accent: string };
type Difficulty = {
  id: string;
  name: string;
  badgeColor: string;
  subtitle: string;
  description: string;
  scoreMult: number;
};
type Level = { level: number; name: string; shift: string; themeAccent: string };
declare global {
  interface Window {
    PikachuApp: {
      CHARACTERS: Character[];
      DIFFICULTIES: Record<string, Difficulty>;
      LEVELS: Level[];
      SHIFT_LABELS: Record<string, string>;
      getCharacterHTML: (char: Character) => string;
      getLevelConfig: (level: number, difficulty: string) => { rows: number; cols: number };
    };
  }
}
const { CHARACTERS, DIFFICULTIES, LEVELS, SHIFT_LABELS, getCharacterHTML, getLevelConfig } =
  window.PikachuApp;
const characters = new Map(CHARACTERS.map((c) => [c.id, c]));

// Publish only the changed region. Canvas measurements need the updated DOM immediately.
type Region = 'difficulty' | 'level' | 'board';
const snapshots = new Map<Region, ReactNode>();
const listeners = new Set<() => void>();
function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
export function View({ name }: { name: Region }) {
  return useSyncExternalStore(subscribe, () => snapshots.get(name) ?? null);
}
function publish(name: Region, content: ReactNode) {
  snapshots.set(name, content);
  flushSync(() => listeners.forEach((fn) => fn()));
}

const Art = memo(function Art({ char }: { char: Character }) {
  // Existing artwork and SVG fallback come from the bundled character catalog.
  return <div className="character-art" dangerouslySetInnerHTML={{ __html: getCharacterHTML(char) }} />;
});
export function Pokedex() {
  return CHARACTERS.map((char) => (
    <div
      key={char.id}
      className="pokedex-card"
      style={{ '--char-bg': char.bg, '--char-accent': char.accent } as CSSProperties}
    >
      <div className="pokedex-art">
        <Art char={char} />
      </div>
      <div className="pokedex-info">
        <div className="pokedex-name">{char.name}</div>
        <div className="pokedex-type" style={{ background: char.accent }}>
          {char.type}
        </div>
        <div className="pokedex-movie">{char.movie}</div>
      </div>
    </div>
  ));
}
type LevelProps = {
  difficulty: string;
  current: number;
  max: number;
  guest: boolean;
  stars: Record<string, number>;
  select: (n: number) => void;
};
function Levels({ difficulty, current, max, guest, stars, select }: LevelProps) {
  return LEVELS.map(({ level, name, themeAccent, shift }) => {
    const cfg = getLevelConfig(level, difficulty);
    const unlocked = level <= max;
    const rating = stars[difficulty + '_' + level] || 0;
    return (
      <button
        key={level}
        type="button"
        className={`level-card ${current === level ? 'active' : ''} ${unlocked ? '' : 'locked'}`}
        disabled={!unlocked || guest}
        style={{ '--lvl-accent': themeAccent } as CSSProperties}
        onClick={() => select(level)}
      >
        <div className="level-card-top">
          <span className="level-num">Ải {level}</span>
          <span className="level-stars">
            {unlocked
              ? [1, 2, 3].map((n) => (
                  <span key={n} className={n <= rating ? 'star filled' : 'star'}>
                    ★
                  </span>
                ))
              : '🔒'}
          </span>
        </div>
        <div className="level-name">{name}</div>
        <div className="level-meta">
          {cfg.rows}×{cfg.cols} • {SHIFT_LABELS[shift]}
        </div>
      </button>
    );
  });
}
type Point = { r: number; c: number };
type Player = { cursor: Point & { visible?: boolean }; selected: Point | null };
type Select = (r: number, c: number) => void;
const Tile = memo(function Tile({
  r,
  c,
  id,
  classes,
  multiplayer,
  select,
}: Point & { id: string | null; classes: string; multiplayer: boolean; select: Select }) {
  const char = id && characters.get(id);
  return (
    <div
      data-r={r}
      data-c={c}
      className={classes}
      title={char ? char.name + ' (' + char.movie + ')' : undefined}
      onClick={char ? () => select(r, c) : undefined}
    >
      {char && (
        <>
          <div className="tile-inner">
            <Art char={char} />
          </div>
          {multiplayer && (
            <>
              <span className="cursor-tag p1-tag">P1</span>
              <span className="cursor-tag p2-tag">P2</span>
            </>
          )}
        </>
      )}
    </div>
  );
});
export const views = {
  difficulty(active: string, guest: boolean, select: (id: string) => void) {
    publish(
      'difficulty',
      Object.values(DIFFICULTIES).map((d) => (
        <button
          key={d.id}
          type="button"
          className={d.id === active ? 'diff-card active' : 'diff-card'}
          disabled={guest}
          style={{ '--diff-color': d.badgeColor } as CSSProperties}
          onClick={() => select(d.id)}
        >
          <div className="diff-card-head">
            <span className="diff-badge" style={{ background: d.badgeColor }}>
              {d.name}
            </span>
            <span className="diff-mult">x{d.scoreMult} điểm</span>
          </div>
          <div className="diff-sub">{d.subtitle}</div>
          <p className="diff-desc">{d.description}</p>
        </button>
      )),
    );
  },
  level(props: LevelProps) {
    publish('level', <Levels {...props} />);
  },
  board(
    board: (string | null)[][],
    players: Record<number, Player>,
    hint: { a: Point; b: Point } | null,
    select: Select,
  ) {
    const playerIds = Object.keys(players).map(Number);
    publish(
      'board',
      board.flatMap((row, r) =>
        row.map((id, c) => {
          const at = (p?: Point | null) => p?.r === r && p.c === c;
          const border = !r || !c || r === board.length - 1 || c === row.length - 1;
          let classes = 'board-cell ' + (border ? 'border-cell' : id ? 'tile-btn' : 'empty-cell');
          if (!border) {
            for (const n of playerIds) {
              if (players[n].cursor.visible !== false && at(players[n].cursor)) classes += ' p' + n + '-cursor';
              if (at(players[n].selected)) classes += ' p' + n + '-selected';
            }
            if (at(hint?.a) || at(hint?.b)) classes += ' hint-glow';
          }
          return <Tile key={r + '-' + c} r={r} c={c} id={id} classes={classes} multiplayer={playerIds.length > 1} select={select} />;
        }),
      ),
    );
  },
};
