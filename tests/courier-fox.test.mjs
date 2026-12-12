import test from 'node:test';
import assert from 'node:assert/strict';
import { execFile, spawnSync } from 'node:child_process';
import { mkdtemp, readFile, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { promisify } from 'node:util';

const run = promisify(execFile);
const source = resolve('skills/character-sprites');
const codecs = ['ffmpeg', 'ffprobe'].every(cmd => spawnSync(cmd, ['-version']).status === 0);

test('the published courier fox builds four playable actions without a provider', {
  skip: !codecs && !process.env.REQUIRE_FFMPEG && 'FFmpeg unavailable',
  timeout: 120_000,
}, async t => {
  const tmp = await mkdtemp(join(tmpdir(), 'noodle-courier-'));
  t.after(() => rm(tmp, { recursive: true, force: true }));
  const out = join(tmp, 'fox-pack');
  const read = file => readFile(join(out, file));
  const docs = await readFile(join(source, 'SKILL.md'), 'utf8');
  const command = 'node scripts/rig.mjs examples/courier-fox/run.json ./fox-pack';
  assert.ok(docs.split('\n').includes(command));
  const { stdout } = await run(process.execPath, [...command.split(' ').slice(1, -1), out], {
    cwd: source, env: { ...process.env, NANOGPT_API_KEY: '' }, timeout: 100_000,
  });
  assert.equal(JSON.parse(stdout).frames, 32);
  const { frames, animations, meta } = JSON.parse(await read('atlas.json'));
  assert.equal(meta.image, 'atlas.png');
  assert.deepEqual(Object.keys(animations).sort(), ['attack', 'idle', 'jump', 'walk']);
  const files = [];
  for (const [action, sequence] of Object.entries(animations)) {
    assert.equal(sequence.frames.length, 8);
    assert.equal(sequence.durations.length, 8);
    assert.ok(sequence.durations.every(ms => ms > 0));
    const unique = new Set();
    for (const name of sequence.frames) {
      const { x, y, w, h } = frames[name].frame;
      assert.ok(x >= 0 && y >= 0 && w === 256 && h === 256 && x + w <= 2048 && y + h <= 1024);
      const data = await read(join('frames', name));
      assert.equal(data.readUInt32BE(16), w);
      assert.equal(data.readUInt32BE(20), h);
      assert.equal(data[25], 6, 'RGBA with transparency');
      unique.add(data.toString('base64'));
      files.push(name);
    }
    assert.ok(unique.size > 1, action + ' changes pose');
  }
  assert.deepEqual((await readdir(join(out, 'frames'))).sort(), files.sort());
  const sheet = await read(meta.image);
  assert.equal(sheet.readUInt32BE(16), 2048);
  assert.equal(sheet.readUInt32BE(20), 1024);
  assert.deepEqual(await read('preview.html'), await readFile(join(source, 'assets/preview.html')));
});
