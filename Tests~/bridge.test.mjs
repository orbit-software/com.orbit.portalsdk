// The jslib bridge answers every call, in call order per method, a failed one too
// (`node --test "Tests~/"`). It loads Runtime/Plugins/SDK/portalsdk.jslib as Unity's Emscripten
// would, with the page's SDK, the heap and dynCall stubbed, and models Internal.cs's per-method
// queue of waiting calls: each callback answers the oldest waiting call.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const source = readFileSync(new URL('../Runtime/Plugins/SDK/portalsdk.jslib', import.meta.url), 'utf8');

function loadBridge(sdk) {
  const heap = new Map();
  let next = 8;
  const callbacks = new Map();
  let lib;
  const env = {
    window: { PortalSDK: sdk, PortalEmuSDK: {} },
    LibraryManager: { library: {} },
    mergeInto: (_target, merged) => {
      lib = merged;
    },
    autoAddDeps: () => undefined,
    lengthBytesUTF8: (str) => Buffer.byteLength(str, 'utf8'),
    _malloc: () => {
      next += 8;
      return next;
    },
    stringToUTF8: (str, buffer) => heap.set(buffer, str),
    UTF8ToString: (pointer) => heap.get(pointer) ?? '',
    dynCall_vi: (cb, value) => callbacks.get(cb)(value),
    console: { log: () => undefined, warn: () => undefined },
  };
  new Function(...Object.keys(env), source)(...Object.values(env));
  // Emscripten exposes `$PortalBridge` to the library's functions as the global `PortalBridge`.
  globalThis.PortalBridge = lib.$PortalBridge;

  /** Internal.cs: one queue of waiting calls per method; the callback answers the oldest. */
  function csharp(method, ...args) {
    const queue = (csharp.queues[method] ??= []);
    return new Promise((resolve) => {
      queue.push(resolve);
      if (!callbacks.has(method)) {
        callbacks.set(method, (value) => {
          const answer = typeof value === 'number' && heap.has(value) ? heap.get(value) : value;
          queue.shift()?.(answer === 0 ? null : answer);
        });
      }
      // The callback pointer C# passes is the same for every call of a method: here, its name.
      lib[method](...args.map((arg) => (typeof arg === 'string' ? pointerTo(arg) : arg)), method);
    });
  }
  csharp.queues = {};

  function pointerTo(str) {
    next += 8;
    heap.set(next, str);
    return next;
  }

  return csharp;
}

function deferred() {
  let resolve;
  let reject;
  const promise = new Promise((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

test('two overlapping calls of one method each get their own answer, in call order', async () => {
  const first = deferred();
  const second = deferred();
  const answers = [first, second];
  const csharp = loadBridge({ getProfile: () => answers.shift().promise });

  const one = csharp('getProfile');
  const two = csharp('getProfile');
  second.resolve({ id: 2 });
  first.resolve({ id: 1 });

  assert.deepEqual(JSON.parse(await one), { id: 1 });
  assert.deepEqual(JSON.parse(await two), { id: 2 });
});

test('a rejected call is answered: null for the profile, 0 gems for the balance', async () => {
  const csharp = loadBridge({
    getProfile: () => Promise.reject(new TypeError('Failed to fetch')),
    getBalance: () => Promise.reject(new TypeError('Failed to fetch')),
  });

  assert.equal(await csharp('getProfile'), null);
  assert.equal(await csharp('getBalanceGems'), null);
});

test('a failed call does not hold the next call of the same method', async () => {
  let calls = 0;
  const csharp = loadBridge({
    getBalance: () => {
      calls += 1;
      return calls === 1
        ? Promise.reject(new TypeError('Failed to fetch'))
        : Promise.resolve({ balance_gems: 7, balance_coins: 3 });
    },
  });

  assert.equal(await csharp('getBalanceGems'), null);
  assert.equal(await csharp('getBalanceGems'), '7');
  assert.equal(await csharp('getBalanceCoins'), '3');
});

test('an SDK that throws before answering is a failed call, not a lost one', async () => {
  const csharp = loadBridge({
    getConfig: () => {
      throw new Error('PortalSDK is not ready');
    },
  });

  assert.equal(await csharp('getConfig'), null);
});

test('ads answer false on a failure, the save answers an empty string', async () => {
  const csharp = loadBridge({
    requestRewardAd: () => Promise.reject(new Error('no ad')),
    getValue: () => Promise.reject(new TypeError('Failed to fetch')),
  });

  assert.equal(await csharp('requestRewardAd', ''), false);
  assert.equal(await csharp('getValue', 'level'), '');
});

test('a purchase whose shop read fails answers the error status', async () => {
  const csharp = loadBridge({ getShopItems: () => Promise.reject(new TypeError('Failed to fetch')) });

  assert.equal(await csharp('openPurchaseConfirmModal', 1, false, 0, 0, 0, 0), '{ "status": "error" }');
});

test('a getValue answer for one key never reaches a call for another', async () => {
  const level = deferred();
  const coins = deferred();
  const csharp = loadBridge({ getValue: (key) => (key === 'level' ? level.promise : coins.promise) });

  const first = csharp('getValue', 'level');
  const second = csharp('getValue', 'coins');
  coins.resolve('120');
  level.resolve('5');

  assert.equal(await first, '5');
  assert.equal(await second, '120');
});
