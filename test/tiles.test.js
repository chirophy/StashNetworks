const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { test } = require('node:test');
const vm = require('node:vm');

const networkError = ['Network Error', ''];
const restricted = ['不支持的地区', '#666666'];
const blocked = ['Blocked', '#000000'];

const services = [
  {
    file: 'Disney+.js', url: 'https://www.disneyplus.com',
    cases: [
      [200, 'Disney+', ['Available', '#0063E5']],
      [200, 'NOT AVAILABLE', restricted],
      [403, undefined, restricted],
    ],
  },
  {
    file: 'Gemini.js', url: 'https://gemini.google.com',
    cases: [
      [200, 'Gemini', ['Available', '#4285F4']],
      [200, "Gemini isn't supported", restricted],
      [403, "Gemini isn't available", restricted],
    ],
  },
  {
    file: 'youtube.js', url: 'https://www.youtube.com/premium',
    cases: [
      [200, 'YouTube Premium', ['Available', '#FF0000']],
      [200, 'Premium is NOT available', restricted],
      [403, 'Premium is not currently available', restricted],
    ],
  },
  {
    file: 'netflix.js', url: 'https://www.netflix.com/title/81215153',
    cases: [
      [200, 'title 81215153', ['完全解锁', '#E50914']],
      [200, 'Netflix home', ['仅限自制剧', '#F5A623']],
      [403, undefined, restricted],
      [404, undefined, restricted],
    ],
  },
];

for (const { file, url, cases } of services) {
  const source = readFileSync(join(__dirname, '..', 'script', file), 'utf8');
  const otherStatus = file === 'netflix.js' ? blocked : networkError;
  const responses = [
    ...cases.map(([status, body, expected]) => [null, { status }, body, expected]),
    ['offline', null, null, networkError],
    [null, null, 'OK', networkError],
    [null, {}, 'OK', networkError],
    [null, { status: 200 }, undefined, networkError],
    [null, { status: 200 }, {}, networkError],
    [null, { status: 200 }, '', networkError],
    [null, { status: 200 }, '  ', networkError],
    [null, { status: 302 }, 'Redirect', otherStatus],
    [null, { status: 429 }, 'Too many requests', otherStatus],
    [null, { status: 500 }, 'Server Error', otherStatus],
  ];

  for (const [error, response, body, expected] of responses) {
    test(`${file} | ${error ?? response?.status ?? 'no status'} | ${String(body)}`, async () => {
      const requests = [];
      const results = [];
      vm.runInNewContext(source, {
        $httpClient: {
          get(target, callback) {
            requests.push(target);
            callback(error, response, body);
          },
        },
        $done(tile) { results.push([tile.content, tile.backgroundColor]); },
      });
      await new Promise(resolve => setImmediate(resolve));
      assert.deepEqual(requests, [url]);
      assert.deepEqual(results, [expected]);
    });
  }
}
