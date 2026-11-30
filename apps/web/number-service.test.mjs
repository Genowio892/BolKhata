import assert from 'node:assert/strict';
import { test } from 'node:test';
import words from './number-words.json' with { type: 'json' };
import { parseSpokenNumber } from './services/number-service.mjs';

test('parses requested Hinglish hundreds, thousands, and standalone fractions', () => {
  assert.equal(parseSpokenNumber('dhai sau'), 250);
  assert.equal(parseSpokenNumber('dedh sau'), 150);
  assert.equal(parseSpokenNumber('sawa sau'), 125);
  assert.equal(parseSpokenNumber('paune do sau'), 175);
  assert.equal(parseSpokenNumber('sadhe teen sau'), 350);
  assert.equal(parseSpokenNumber('dhai hazaar'), 2500);
  assert.equal(parseSpokenNumber('dhai'), 2.5);
  assert.equal(parseSpokenNumber('dedh'), 1.5);
  assert.equal(parseSpokenNumber('sawa'), 1.25);
  assert.equal(parseSpokenNumber('aadha'), 0.5);
  assert.equal(parseSpokenNumber('pauna'), 0.75);
});

test('supports mixed digits and number words in a sentence', () => {
  assert.equal(parseSpokenNumber('2 sau'), 200);
  assert.equal(parseSpokenNumber('do sau pachas'), 250);
  assert.equal(parseSpokenNumber('500 liya'), 500);
  assert.equal(parseSpokenNumber('Ramesh ne 500 rupaye udhaar liya'), 500);
  assert.equal(parseSpokenNumber('२३० रुपये'), 230);
  assert.equal(parseSpokenNumber('৫০০ টাকা'), 500);
});

test('includes number data for each requested language family', () => {
  for (const language of ['hi', 'en', 'mr', 'gu', 'bn', 'pa', 'ur', 'ta', 'te', 'kn', 'ml']) {
    assert.ok(words[language], `missing ${language} data`);
    assert.ok(Object.keys(words[language].values).length >= 10, `${language} needs numeral words`);
  }
  assert.equal(parseSpokenNumber('दो सौ', { data: { hi: words.hi } }), 200);
  assert.equal(parseSpokenNumber('દોઢસો', { data: { gu: words.gu } }), 150);
  assert.equal(parseSpokenNumber('இரண்டரை நூறு', { data: { ta: words.ta } }), 250);
  const fixtures = [['mr', 50], ['gu', 80], ['bn', 90], ['pa', 50], ['ur', 50], ['ta', 50], ['te', 50], ['kn', 50], ['ml', 50]];
  for (const [language, expected] of fixtures) {
    const phrase = Object.entries(words[language].values).find(([word, value]) => value === expected && /[^\u0000-\u007f]/u.test(word))?.[0];
    assert.ok(phrase, `${language} needs a native-script ${expected} entry`);
    assert.equal(parseSpokenNumber(phrase, { data: { [language]: words[language] } }), expected, language);
  }
});

test('rejects absent, negative, non-finite, excessive, or absurd values', () => {
  assert.equal(parseSpokenNumber('Ramesh ne chawal liya'), null);
  assert.equal(parseSpokenNumber('-500'), null);
  assert.equal(parseSpokenNumber('Infinity'), null);
  assert.equal(parseSpokenNumber('1000000001'), null);
  assert.equal(parseSpokenNumber('500', { max: 100 }), null);
});

test('rounds spoken decimals to three decimal places', () => {
  assert.equal(parseSpokenNumber('1.23456'), 1.235);
});
