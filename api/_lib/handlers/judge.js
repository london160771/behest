import fixtures from '../../../config/demo-fixtures.json' with { type: 'json' };
import { runJudge } from '../judge.js';
import { json } from '../http.js';

export async function judgeRun({ deps }) {
  return json(200, await runJudge(deps.demoFixtures ?? fixtures, deps));
}
