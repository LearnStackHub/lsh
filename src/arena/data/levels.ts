import { LEVELS_PER_TRACK } from '../constants';
import { levelBrief } from './questions';
import type { CodeCheck, CodeLevel, TrackId } from '../types';

function tierFor(order: number): CodeLevel['tier'] {
  if (order <= 10) return 'Beginner';
  if (order <= 20) return 'Intermediate';
  return 'Advanced';
}

function xpFor(order: number): number {
  return 80 + order * 5;
}

function hasTag(source: string, pattern: RegExp): boolean {
  return pattern.test(source);
}

/** Strip line and block comments so hints in comments do not pass automated checks. */
function stripJavaComments(source: string): string {
  return source
    .replace(/\/\/[^\n]*/g, '')
    .replace(/\/\*[\s\S]*?\*\//g, '');
}

function stripJsComments(source: string): string {
  return stripJavaComments(source);
}

function htmlChecks(order: number): CodeCheck[] {
  const checks: CodeCheck[] = [];
  if (order === 1) {
    checks.push(
      { id: 'h1', label: '<h1> present', test: (s) => /<h1[^>]*>[\s\S]+<\/h1>/i.test(s) },
      { id: 'p', label: '<p> tagline', test: (s) => /<p[^>]*>[\s\S]+<\/p>/i.test(s) },
      { id: 'btn', label: 'Play Now button', test: (s) => /<button[^>]*>[\s\S]*play now/i.test(s) },
    );
  } else if (order === 2) {
    checks.push(
      { id: 'h1', label: '<h1>', test: (s) => /<h1/i.test(s) },
      { id: 'h2', label: '<h2>', test: (s) => /<h2/i.test(s) },
      { id: 'h3', label: '<h3>', test: (s) => /<h3/i.test(s) },
    );
  } else {
    checks.push(
      { id: 'markup', label: 'Uses angle brackets', test: (s) => /<[a-z]/i.test(s) },
      { id: 'text', label: 'Includes visible text', test: (s) => />([^<]{3,})</.test(s) },
      {
        id: 'level-ref',
        label: 'References level ' + order,
        test: (s) => new RegExp(`level\\s*${order}|exercise\\s*${order}`, 'i').test(s),
      },
    );
  }
  return checks;
}

function cssChecks(order: number): CodeCheck[] {
  return [
    { id: 'rule', label: 'CSS rule', test: (s) => /\{[\s\S]*:[\s\S]*\}/.test(s) },
    { id: 'sel', label: 'Selector', test: (s) => /\.[\w-]+|#[\w-]+|[a-z]+/.test(s) },
    { id: 'lvl', label: 'Level marker', test: (s) => new RegExp(`level-${order}|exercise-${order}`, 'i').test(s) },
  ];
}

function jsChecks(order: number): CodeCheck[] {
  return [
    { id: 'fn', label: 'function keyword', test: (s) => /function\s+\w+|=>\s*\{/.test(stripJsComments(s)) },
    {
      id: 'dom',
      label: 'DOM API',
      test: (s) => /document\.|addEventListener|querySelector/.test(stripJsComments(s)),
    },
    { id: 'lvl', label: 'Level marker', test: (s) => new RegExp(`L${order}`).test(stripJsComments(s)) },
  ];
}

function reactChecks(order: number): CodeCheck[] {
  return [
    { id: 'comp', label: 'PascalCase component', test: (s) => /function\s+[A-Z]\w*/.test(s) },
    { id: 'return', label: 'returns object', test: (s) => /return\s*\{/.test(s) },
    { id: 'title', label: 'title field', test: (s) => /title\s*:/.test(s) },
  ];
}

function javaChecks(order: number): CodeCheck[] {
  return [
    { id: 'class', label: 'class declaration', test: (s) => /class\s+\w+/.test(stripJavaComments(s)) },
    { id: 'main', label: 'main method', test: (s) => /public\s+static\s+void\s+main/.test(stripJavaComments(s)) },
    {
      id: 'out',
      label: 'println with level marker',
      test: (s) => {
        const code = stripJavaComments(s);
        return /System\.out\.println\s*\(/.test(code) && new RegExp(`L${order}\\b`).test(code);
      },
    },
  ];
}

function jdbcChecks(order: number): CodeCheck[] {
  return [
    { id: 'sql', label: 'SELECT statement', test: (s) => /select/i.test(s) },
    { id: 'safe', label: 'PreparedStatement', test: (s) => /PreparedStatement|setString|setInt/.test(s) },
    { id: 'lvl', label: 'Level marker', test: (s) => new RegExp(`jdbc-${order}`, 'i').test(s) },
  ];
}

function springChecks(order: number): CodeCheck[] {
  return [
    { id: 'rest', label: '@RestController', test: (s) => /@RestController/.test(s) },
    { id: 'map', label: 'mapping annotation', test: (s) => /@(Get|Post)Mapping/.test(s) },
    { id: 'lvl', label: 'Level marker', test: (s) => new RegExp(`spring-${order}`, 'i').test(s) },
  ];
}

function springBootChecks(order: number): CodeCheck[] {
  return [
    { id: 'boot', label: '@SpringBootApplication', test: (s) => /@SpringBootApplication/.test(s) },
    {
      id: 'feature',
      label: 'Boot feature',
      test: (s) =>
        /@Configuration|@Entity|@Service|application\.(properties|yml)/i.test(s) ||
        new RegExp(`spring-boot-${order}`, 'i').test(s),
    },
    { id: 'lvl', label: 'Level marker', test: (s) => new RegExp(`spring-boot-${order}`, 'i').test(s) },
  ];
}

function springAiChecks(order: number): CodeCheck[] {
  return [
    {
      id: 'ai',
      label: 'Spring AI API',
      test: (s) => /ChatClient|ChatModel|Prompt|UserMessage|org\.springframework\.ai/i.test(s),
    },
    { id: 'bean', label: '@Bean or @RestController', test: (s) => /@Bean|@RestController/.test(s) },
    { id: 'lvl', label: 'Level marker', test: (s) => new RegExp(`spring-ai-${order}`, 'i').test(s) },
  ];
}

function buildTrackLevels(track: TrackId): CodeLevel[] {
  const levels: CodeLevel[] = [];
  for (let order = 1; order <= LEVELS_PER_TRACK; order += 1) {
    const id = `${track}-${String(order).padStart(2, '0')}`;
    const tier = tierFor(order);
    const title =
      order === 1
        ? track === 'html'
          ? 'Hero heading & button'
          : `${track.toUpperCase()} kickoff`
        : `${track.toUpperCase()} exercise ${order}`;

    let starter = '';
    let preview: CodeLevel['preview'] = 'web';
    let filename = 'index.html';
    let checks: CodeCheck[] = [];
    let companionHtml: string | undefined;
    let companionCss: string | undefined;

    if (track === 'html') {
      preview = 'web';
      filename = 'index.html';
      if (order === 1) {
        starter = `<div class="card">\n  <!-- Add h1, p, and Play Now button -->\n</div>`;
      } else if (order === 2) {
        starter = `<div class="card">\n  <h1>Web Bootcamp</h1>\n  <!-- Add h2 and h3 -->\n</div>`;
      } else {
        starter = `<article class="card">\n  <!-- Add tags and visible text mentioning level ${order} or exercise ${order} -->\n</article>`;
      }
      checks = htmlChecks(order);
    } else if (track === 'css') {
      preview = 'web';
      filename = 'styles.css';
      companionHtml = `<div class="card"><h2>CSS preview</h2><p>Level ${order}</p></div>`;
      starter = `/* Add level-${order} or exercise-${order} when your rules are ready */\n.card {\n\n}`;
      checks = cssChecks(order);
    } else if (track === 'javascript') {
      preview = 'web';
      filename = 'script.js';
      companionHtml = `<div id="app" class="card"><button id="run">Run</button></div>`;
      starter = `function init() {\n  // Use document.querySelector + addEventListener; include L${order} in your handler\n}\ninit();`;
      checks = jsChecks(order);
    } else if (track === 'react') {
      preview = 'web';
      filename = 'App.jsx';
      companionHtml = '<div id="root"></div>';
      starter = `function ArenaCard${order}() {\n  // return { title: 'Level ${order}', ... }\n}`;
      checks = reactChecks(order);
    } else if (track === 'java') {
      preview = 'console';
      filename = 'Main.java';
      starter = `public class Main {\n  public static void main(String[] args) {\n    // Print a line that includes L${order}\n  }\n}`;
      checks = javaChecks(order);
    } else if (track === 'jdbc') {
      preview = 'sql';
      filename = 'query.sql';
      starter = `CREATE TABLE players (id INT, username STRING, active BOOL);\nINSERT INTO players VALUES (1, 'Aanya', true), (2, 'Sam', false);\n-- Add SELECT + PreparedStatement; include jdbc-${order} in this file\n`;
      checks = jdbcChecks(order);
    } else if (track === 'spring') {
      preview = 'http';
      filename = 'PlayerApi.java';
      starter = `@RestController\nclass PlayerApi${order} {\n  // Add @GetMapping or @PostMapping; include spring-${order} in a comment\n}`;
      checks = springChecks(order);
    } else if (track === 'spring-boot') {
      preview = 'http';
      filename = order === 1 ? 'ArenaApplication.java' : 'BootExercise.java';
      starter =
        order === 1
          ? `@SpringBootApplication\npublic class ArenaApplication {\n  public static void main(String[] args) {\n    // SpringApplication.run(ArenaApplication.class, args);\n    // Add spring-boot-${order} marker and a Boot feature when ready\n  }\n}`
          : `@Configuration\nclass BootExercise${order} {\n  // Add @Bean, @Entity, or properties; include spring-boot-${order}\n}`;
      checks = springBootChecks(order);
    } else {
      preview = 'http';
      filename = 'AiChatApi.java';
      starter = `@RestController\nclass AiChatApi${order} {\n  // Add ChatClient/Prompt and @GetMapping; include spring-ai-${order}\n}`;
      checks = springAiChecks(order);
    }

    const brief = levelBrief(track, order);

    levels.push({
      id,
      track,
      order,
      tier,
      title,
      objective: brief.objective,
      instructions: brief.instructions,
      hint: brief.hint,
      starter,
      filename,
      xp: xpFor(order),
      preview,
      companionHtml,
      companionCss,
      checks,
    });
  }
  return levels;
}

const TRACK_IDS: TrackId[] = [
  'html',
  'css',
  'javascript',
  'react',
  'java',
  'jdbc',
  'spring',
  'spring-boot',
  'spring-ai',
];

const ALL = TRACK_IDS.flatMap(buildTrackLevels);

export const CODE_LEVELS: CodeLevel[] = ALL;

export function levelsForTrack(track: TrackId): CodeLevel[] {
  return CODE_LEVELS.filter((l) => l.track === track);
}

export function levelById(id: string): CodeLevel | undefined {
  return CODE_LEVELS.find((l) => l.id === id);
}

/** Level 1 is always open; levels 2+ need the previous level done and a signed-in account. */
export function isLevelUnlocked(level: CodeLevel, completed: string[], signedIn = false): boolean {
  if (level.order === 1) return true;
  const prev = levelsForTrack(level.track).find((l) => l.order === level.order - 1);
  if (!prev || !completed.includes(prev.id)) return false;
  return signedIn;
}

export function levelLockHint(level: CodeLevel, completed: string[], signedIn: boolean): string {
  if (isLevelUnlocked(level, completed, signedIn)) return level.title;
  if (level.order === 1) return level.title;
  const prev = levelsForTrack(level.track).find((l) => l.order === level.order - 1);
  if (prev && completed.includes(prev.id) && !signedIn) {
    return 'Sign in to unlock this level';
  }
  return 'Complete the previous level first';
}