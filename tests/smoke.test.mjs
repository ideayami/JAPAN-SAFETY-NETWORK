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

test('災害情報センターに発表機関・概要・新着管理・検索がある', () => {
  assert.match(main, /発表機関：/);
  assert.match(main, /getElementsByTagName\('author'\)/);
  assert.match(main, /getElementsByTagName\('content'\)/);
  assert.match(main, /新着のみ表示/);
  assert.match(main, /japan-safety-network:jma-seen/);
  assert.match(main, /6時間以上前のもの/);
  assert.match(main, /再取得する/);
});

test('アクセシビリティと備蓄サマリーがある', () => {
  assert.match(main, /本文へスキップ/);
  assert.match(main, /aria-current/);
  assert.match(main, /期限まで30日以内/);
  assert.match(main, /進捗：/);
  const css = readFileSync(new URL('../src/style.css', import.meta.url), 'utf8');
  assert.match(css, /:focus-visible/);
  assert.match(css, /min-height:44px/);
  assert.match(css, /prefers-reduced-motion/);
});

test('実データの件数が分割ファイルの合計と一致する', () => {
  for (const name of ['statistics', 'facilities', 'amedas']) {
    const meta = JSON.parse(readFileSync(new URL(`../public/data/${name}.json`, import.meta.url), 'utf8'));
    let sum = 0;
    for (const part of meta.parts) {
      const pj = JSON.parse(readFileSync(new URL(`../public/data/${part}`, import.meta.url), 'utf8'));
      sum += (pj.rows ?? pj.items).length;
    }
    assert.equal(sum, meta.total, name);
  }
});

test('災害情報センターに定時・その他フィードと統計CSV・前年差がある', () => {
  assert.match(main, /feed\/regular\.xml/);
  assert.match(main, /feed\/other\.xml/);
  assert.match(main, /前年差/);
  assert.match(main, /表示中をCSVで保存（出典付き）/);
  const amedas = JSON.parse(readFileSync(new URL('../public/data/amedas.json', import.meta.url), 'utf8'));
  assert.equal(amedas.retrievedAt, '2026-12-21');
  assert.equal(amedas.total, 1286);
});

test('家族安否確認・チェックリスト拡充・バックアップがある', () => {
  assert.match(main, /家族安否確認/);
  assert.match(main, /web171\.jp/);
  assert.match(main, /安否情報そのものは本サイトでは収集・保存・公開しません/);
  assert.match(main, /体験利用日は毎月1日・15日/);
  assert.match(main, /チェックをすべて外す/);
  assert.match(main, /japan-safety-network-backup-v1/);
  assert.match(main, /バックアップを書き出す（JSON）/);
  assert.match(main, /#\/family/);
});

test('備蓄分類・編集・CSV、印刷、都道府県絞り込みがある', () => {
  assert.match(main, /STOCK_CATEGORIES/);
  assert.match(main, /備蓄一覧をCSVで保存/);
  assert.match(main, /変更を保存/);
  assert.match(main, /チェックリストを印刷する/);
  assert.match(main, /避難計画を印刷する/);
  assert.match(main, /すべての都道府県/);
  const css = readFileSync(new URL('../src/style.css', import.meta.url), 'utf8');
  assert.match(css, /@media print/);
  assert.match(css, /stock-expired/);
});
