import { readFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { PROBLEMS } from '../assets/js/data.js';
import { solveGeometry } from '../assets/js/geometry-solver.js';
import { solveLocus } from './geometry-loci.mjs';

const args = process.argv.slice(2);
const [source, number] = args;
if (!source || source === '--help') {
  console.log(
    'node tools/solve-geometry.mjs L08 1 [--find AB] [--ms 5000]\nnode tools/solve-geometry.mjs question.json [--find "∢ABC"] [--exact] [--diagram-order]\nUse --exact --ms 0 for an unlimited exact decision.',
  );
  process.exit(source ? 0 : 2);
}
const builtin = Object.hasOwn(PROBLEMS, source);
const problem = builtin
  ? PROBLEMS[source].find((p) => p.n === Number(number))
  : JSON.parse(await readFile(source, 'utf8'));
if (!problem) throw new Error('Unknown school geometry question');
if (problem.family) {
  const solution = solveLocus(problem);
  console.log(JSON.stringify(solution, null, 2));
  if (solution.status !== 'generated') process.exitCode = 1;
  process.exit();
}
function option(name) {
  const at = args.indexOf(name);
  if (at < 0) return undefined;
  if (!args[at + 1] || args[at + 1].startsWith('--')) throw new Error('Missing argument for ' + name);
  return args[at + 1];
}
const find = option('--find');
const ms = Number(option('--ms') ?? 5000);
if (!Number.isSafeInteger(ms) || ms < 0 || (!ms && !args.includes('--exact')))
  throw new Error('Invalid --ms time limit');
const question = find ? { ...problem, goal: find + ' = ?', additionalGoals: [] } : problem;
let result;
if (args.includes('--exact')) {
  const run = spawnSync(
    process.env.PYTHON || 'python',
    [fileURLToPath(new URL('./geometry-exact.py', import.meta.url))],
    {
      input: JSON.stringify({ question, timeoutMs: ms, diagramOrder: args.includes('--diagram-order') }),
      encoding: 'utf8',
      timeout: ms ? ms + 10000 : 0,
    },
  );
  if (run.error?.code === 'ETIMEDOUT') result = { status: 'limit' };
  else if (run.status !== 0 || run.error) {
    console.error(run.error?.message || run.stderr.trim());
    console.error('The exact solver requires Python and z3-solver. See the geometry solver guide.');
    process.exit(2);
  } else result = JSON.parse(run.stdout);
} else result = solveGeometry(question, { stage: builtin ? source : problem.stage, maxMs: ms });
console.log(JSON.stringify(result, null, 2));
if (result.status !== 'solved') process.exitCode = 1;
