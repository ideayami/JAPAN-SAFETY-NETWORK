import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const main = readFileSync(new URL('../src/main.ts', import.meta.url), 'utf8');

test('安全原則と未確認表示がある', () => {
  assert.match(main, /代替しません/);
  assert.match(main, /未確認/);
  assert.match(main, /指定緊急避難場所/);
});

test('公式情報源リンクがある', () => {
  assert.match(main, /jma\.go\.jp/);
  assert.match(main, /disaportal\.gsi\.go\.jp/);
  assert.match(main, /hinanmap\.gsi\.go\.jp/);
});

test('公開サイトにGit情報がない', () => {
  assert.doesNotMatch(main, /github/i);
});
