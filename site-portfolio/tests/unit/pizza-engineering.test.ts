import { expect, test } from 'vitest';
import { advance, initial } from '../../src/content/pizzaEngineering';

test('equivalent submissions can only be sent twice', () => {
  const first = advance('replay', initial, 'send');
  const repeat = advance('replay', first, 'send');
  expect(repeat).toMatchObject({ attempts: 2, message: 'repeat' });
  expect(advance('replay', repeat, 'send')).toBe(repeat);
});
test('a waiting writer rechecks stock after release', () => {
  expect(advance('contention', initial, 'release')).toBe(initial);
  const locked = advance('contention', initial, 'reserve');
  expect(locked.message).toBe('locked');
  expect(advance('contention', locked, 'release').message).toBe('sold');
});
test('resource access follows the actual account binding', () => {
  for (const account of ['A', 'B'] as const) {
    expect(advance('access', initial, 'tableA', account).message).toBe(
      account === 'A' ? 'allowed' : 'denied',
    );
    expect(advance('access', initial, 'tableB', account).message).toBe(
      account === 'B' ? 'allowed' : 'denied',
    );
  }
});
test('staged changes either commit or roll back', () => {
  const staged = advance('transaction', initial, 'stage');
  expect(advance('transaction', staged, 'fail').message).toBe('rolledBack');
  expect(advance('transaction', staged, 'commit').message).toBe('committed');
  expect(advance('transaction', initial, 'commit')).toBe(initial);
});
test('all nine item transitions on an open order', () => {
  const actions = ['pending', 'cooking', 'ready'] as const;
  for (let from = 0; from < 3; from++)
    for (let to = 0; to < 3; to++) {
      const result = advance('preparation', { ...initial, phase: from }, actions[to]);
      expect(result.message).toBe(to === from ? 'unchanged' : to < from ? 'invalid' : 'updated');
      expect(result.phase).toBe(Math.max(from, to));
    }
});
test('readiness, payment request and receipt are separate conditions', () => {
  expect(advance('checkout', initial, 'request').message).toBe('cannotRequest');
  const ready = advance('checkout', initial, 'finish');
  expect(advance('checkout', ready, 'receive').message).toBe('cannotReceive');
  const waiting = advance('checkout', ready, 'request');
  const paid = advance('checkout', waiting, 'receive');
  expect(paid.message).toBe('paid');
  expect(advance('checkout', paid, 'request').phase).toBe(2);
  expect(advance('checkout', paid, 'receive').message).toBe('cannotReceive');
});
