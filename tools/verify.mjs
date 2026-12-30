import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { runInNewContext } from 'node:vm';
import { offlineHTML } from './offline.mjs';
import { validateDirectoryNames } from './directory-names.mjs';
import { loadProfile } from './test-profile.mjs';

const require = createRequire(import.meta.url);
const CK = require('../calc-kit.js');
const DESCRIPTOR = require('../calc-descriptor.js');
const { messages, detectLanguage, matchLanguage } = require('../locales.js');
const {
  LAW_META,
  getDubaiTodayIso,
  isStrictIsoDate,
  isLawReviewDue,
  DEFAULT_STATE,
  fmtAedFils,
  fmtPctBps,
  formatFilsForInput,
  formatFx10kForInput,
  parseAedFilsStrict,
  parseFxRate10kStrict,
  encodeScenarioHash,
  parseScenarioHash,
  parseScenarioHashStatus,
  evaluateRuntimeWithDrafts,
  computeAeCustomsImport
} = require('../calc.js');

const read = file => readFileSync(file, 'utf8').replaceAll('\r\n', '\n');

test('R219 test scope is versioned, linked and confirmed', () => {
  const plan = loadProfile(process.cwd());
  assert.ok(!plan.reasons.includes('missing'), 'Restore tools/test-profile.json');
  assert.match(read('docs/HANDOFF.md'), /\]\(\.\.\/tools\/test-profile\.json\)/);
});

test('HTML invariants, ARIA tablist, RTL dir, aria-labelledby dialog, zero inline style attrs, and offline SHA-256 CSP bundle', () => {
  const page = read('index.html');
  assert.match(page, /<html\b[^>]*\blang="en"[^>]*\bdir="ltr"[^>]*\bdata-region="AE"/);
  assert.match(page, /<code id="traceRuleVal"[^>]*>—<\/code>/);
  assert.match(page, /role="tablist"/);
  assert.match(page, /role="tab"[^>]*aria-controls="panelResult"/);
  assert.match(page, /role="tabpanel"/);
  assert.match(page, /<dialog id="helpDialog"[^>]*aria-labelledby="helpDialogTitle"/);
  assert.doesNotMatch(page, /\sstyle="/i, 'index.html must have zero inline style="..." attributes');
  assert.match(page, /id="update"[^>]*hidden[^>]*>[^<]*<\/button>\s*<p data-text="browserUpdates"/);
  assert.match(read('style.css'), /#update\[hidden\]\s*\{\s*display:\s*none/);
  assert.match(read('style.css'), /@media screen and \(max-width: 960px\)/);
  assert.match(page, /id="offline"[\s\S]*?<\/a>\s*<p data-text="downloadHelp"/);

  const builtOffline = offlineHTML();
  assert.equal(read('offline.html'), builtOffline, 'offline.html must match tools/offline.mjs output');
  assert.doesNotMatch(builtOffline, /data-text="(?:updates|browserUpdates|downloadHelp)"/);
  assert.match(builtOffline, /http-equiv="Content-Security-Policy"/);
  assert.match(builtOffline, /script-src 'sha256-/);
  assert.match(builtOffline, /style-src 'sha256-/);
  assert.doesNotMatch(builtOffline, /unsafe-inline/i);
  assert.doesNotMatch(builtOffline, /script-src 'self'/i);
});

test('Bilingual en + ar dictionary completeness (including update keys) and safe fallback', () => {
  assert.deepEqual(Object.keys(messages).sort(), ['ar', 'en']);
  const enKeys = Object.keys(messages.en).sort();
  const arKeys = Object.keys(messages.ar).sort();
  assert.deepEqual(arKeys, enKeys);
  const page = read('index.html');
  for (const [lang, dict] of Object.entries(messages)) {
    assert.equal(detectLanguage([lang]), lang);
    for (const k of ['checking', 'latest', 'updated', 'updateFailed']) {
      assert.ok(dict[k]?.trim(), `${lang}.${k}`);
    }
    for (const field of enKeys) assert.ok(dict[field]?.trim(), `${lang}.${field}`);
    for (const [, field] of page.matchAll(/data-text="([^"]+)"/g)) {
      assert.ok(dict[field], `Missing ${lang}.${field} referenced in index.html`);
    }
    for (const [, field] of page.matchAll(/data-aria-label="([^"]+)"/g)) {
      assert.ok(dict[field], `Missing ${lang}.${field} aria-label in index.html`);
    }
  }
  assert.equal(matchLanguage('ar-AE'), 'ar');
  assert.equal(matchLanguage('en-AE'), 'en');
  assert.equal(detectLanguage(['fr-FR']), 'en');
});

test('All 32 independent-hand-calculation Oracles match BOTH computeAeCustomsImport AND native descriptor engine', () => {
  const oracleDoc = JSON.parse(read('tools/oracles/index.json'));
  const nativeEngine = CK.createCalculatorEngine(DESCRIPTOR);
  assert.ok(oracleDoc.cases.length >= 32, 'Must have 32+ independent Oracles');
  for (const c of oracleDoc.cases) {
    assert.equal(c.origin, 'independent-hand-calculation', c.id);
    assert.ok(['statutory-scenario', 'boundary'].includes(c.kind), c.id);
    const res = computeAeCustomsImport(c.input, { evaluationDate: c.evaluationDate });
    assert.equal(res.ok, true, `${c.id} computeAeCustomsImport failed: ${res.reason}`);
    assert.equal(res.ruleSetId, c.ruleVersion, `${c.id}.ruleSetId`);

    const nat = nativeEngine.evaluate(c.input, { evaluationDate: c.evaluationDate });
    assert.equal(nat.actionsAllowed, true, `${c.id} native engine failed: ${nat.reason}`);
    for (const [k, exp] of Object.entries(c.expected)) {
      const actual = res[k];
      const natVal = nat.snapshot.outputs[k];
      if (typeof exp === 'boolean') {
        assert.equal(actual, exp, `${c.id}.${k}`);
        assert.equal(natVal, exp, `${c.id}.native.${k}`);
      } else {
        assert.equal(String(actual), String(exp), `${c.id}.${k}`);
        assert.equal(String(natVal), String(exp), `${c.id}.native.${k}`);
      }
    }
  }
});

test('Dual-layer input validation: rejects AED 0.00 goods, negatives, major-unit numbers, invalid FX, invalid calendar dates, out-of-window', () => {
  const nativeEngine = CK.createCalculatorEngine(DESCRIPTOR);
  const baseDefaults = Object.fromEntries(DESCRIPTOR.inputs.map(i => [i.id, i.default]));

  assert.equal(computeAeCustomsImport({ goodsValue: '0.00' }, { evaluationDate: '2026-08-15' }).ok, false);
  assert.equal(nativeEngine.evaluate({ ...baseDefaults, goodsValue: '0.00' }, { evaluationDate: '2026-08-15' }).actionsAllowed, false);

  assert.equal(computeAeCustomsImport({ goodsValue: 900 }, { evaluationDate: '2026-08-15' }).ok, false);
  assert.equal(computeAeCustomsImport({ fxRate: 3.6725 }, { evaluationDate: '2026-08-15' }).ok, false);

  assert.equal(isStrictIsoDate('2026-02-30'), false);
  assert.equal(computeAeCustomsImport({}, { evaluationDate: '2026-02-30' }).ok, false);
  assert.equal(computeAeCustomsImport({}, { evaluationDate: '2027-01-01' }).ok, false);

  assert.equal(parseAedFilsStrict('-0.01').ok, false);
  assert.equal(parseFxRate10kStrict('0.0000').ok, false);
  assert.equal(parseFxRate10kStrict('-3.6725').ok, false);

  assert.equal(computeAeCustomsImport({ goodsValue: '900.00', goodsValueFils: 90000 }, { evaluationDate: '2026-08-15' }).ok, false);
  assert.equal(computeAeCustomsImport({ unknownField: 1 }, { evaluationDate: '2026-08-15' }).ok, false);
  assert.equal(computeAeCustomsImport({ [Symbol('x')]: 1 }, { evaluationDate: '2026-08-15' }).ok, false);
  const nonEnum = {};
  Object.defineProperty(nonEnum, 'goodsValueFils', { value: 90000, enumerable: false });
  assert.equal(computeAeCustomsImport(nonEnum, { evaluationDate: '2026-08-15' }).ok, false);
});

test('Scenario hash round-trip (#preset=default, hasOwnProperty guard, URIError-safe, #&), formatters & directory names', () => {
  assert.equal(encodeScenarioHash(DEFAULT_STATE), '#preset=default');
  assert.deepEqual(parseScenarioHash('#preset=default'), DEFAULT_STATE);

  const custom = { ...DEFAULT_STATE, inputCurrency: 'USD', goodsValueFils: 25000, freightFils: 4500, insuranceFils: 500 };
  const h = encodeScenarioHash(custom);
  assert.deepEqual(parseScenarioHash(h), custom);

  assert.equal(parseScenarioHashStatus('').status, 'none');
  assert.equal(parseScenarioHashStatus('#bad=1').status, 'invalid');
  assert.equal(parseScenarioHashStatus('#__proto__=1').status, 'invalid');
  assert.equal(parseScenarioHashStatus('#toString=1').status, 'invalid');
  assert.equal(parseScenarioHashStatus('#&').status, 'invalid');
  assert.equal(parseScenarioHashStatus('#gv=%').status, 'invalid');
  assert.equal(parseScenarioHashStatus('#gv=900.00&gv=800.00').status, 'invalid');

  assert.equal(fmtAedFils(11293, 'en'), 'AED 112.93');
  assert.equal(fmtAedFils(11293, 'ar'), '112.93 د.إ');
  assert.equal(fmtPctBps(1025), '10.25%');
  assert.equal(formatFilsForInput(100000), '1000.00');
  assert.equal(formatFx10kForInput(36725), '3.6725');
  assert.equal(typeof getDubaiTodayIso(new Date('2026-08-15T12:00:00Z')), 'string');
  assert.equal(isLawReviewDue(new Date('2026-12-30T12:00:00Z')), false);
  assert.equal(isLawReviewDue(new Date('2026-12-31T12:00:00Z')), true);
  assert.equal(evaluateRuntimeWithDrafts(DEFAULT_STATE, { goodsValue: 'abc' }, { evaluationDate: '2026-08-15' }).ok, false);
  validateDirectoryNames(JSON.parse(read('tools/directory-names.json')));
});

test('Strict V2 persistence, pendingClear retry, corruptSeenRawKnown, hashchange recovery, RTL toggle, SW 4-mode & reg.update() propagation', async () => {
  function bootApp({ initialStorage = {}, initialHash = '', nowIso = '2026-08-15T12:00:00Z', failSetKey = null, failRemoveKey = null, failGetKey = null, shareRejectName = null } = {}) {
    const store = new Map(Object.entries(initialStorage));
    let currentNow = new Date(nowIso);
    let throwSetKey = failSetKey;
    let throwRemoveKey = failRemoveKey;
    let throwGetKey = failGetKey;
    let clipboardWrites = 0;
    let lastCopied = '';

    const nodes = new Map();
    const makeEl = id => {
      if (nodes.has(id)) return nodes.get(id);
      const listeners = new Map();
      const attrs = new Map();
      const n = {
        id,
        value: '',
        textContent: '',
        hidden: false,
        disabled: false,
        dataset: {},
        style: {},
        classList: {
          _set: new Set(),
          add(c) { this._set.add(c); },
          remove(c) { this._set.delete(c); },
          toggle(c, f) { if (f === undefined ? !this._set.has(c) : f) this._set.add(c); else this._set.delete(c); }
        },
        getAttribute: k => attrs.get(k) ?? null,
        setAttribute: (k, v) => attrs.set(k, String(v)),
        addEventListener: (ev, fn) => {
          if (!listeners.has(ev)) listeners.set(ev, []);
          listeners.get(ev).push(fn);
        },
        dispatch(ev, payload = {}) {
          for (const fn of listeners.get(ev) || []) fn({ target: n, ...payload });
        },
        click() { this.dispatch('click'); }
      };
      nodes.set(id, n);
      return n;
    };

    const FakeDate = class extends Date {
      constructor(...args) { super(...(args.length ? args : [currentNow.getTime()])); }
      static now() { return currentNow.getTime(); }
    };

    const localStorage = {
      getItem: k => {
        if (throwGetKey && k === throwGetKey) throw new Error('StorageReadBlocked');
        return store.has(k) ? store.get(k) : null;
      },
      setItem: (k, v) => {
        if (throwSetKey && k === throwSetKey) throw new Error('QuotaExceededError');
        store.set(k, String(v));
      },
      removeItem: k => {
        if (throwRemoveKey && (throwRemoveKey === '*' || k === throwRemoveKey)) throw new Error('RemoveBlocked');
        store.delete(k);
      }
    };

    const winListeners = new Map();
    const winObj = {
      print: () => {},
      addEventListener: (ev, fn) => {
        if (!winListeners.has(ev)) winListeners.set(ev, []);
        winListeners.get(ev).push(fn);
      }
    };
    const docEl = { lang: 'en', dir: 'ltr' };
    const ctx = {
      Date: FakeDate,
      Intl, URLSearchParams, Math, JSON, BigInt, Object, Array, Number, String, Boolean, Map, Set, Uint8Array,
      setTimeout: () => 1,
      clearTimeout: () => {},
      setInterval: () => 1,
      clearInterval: () => {},
      crypto: { randomUUID: () => 'gen-ae-1111-2222-3333-444444444444' },
      location: { protocol: 'https:', origin: 'https://example.test', pathname: '/ae-customs-import/', search: '', hash: initialHash },
      history: { state: null, replaceState: () => {} },
      navigator: {
        languages: ['en-AE'],
        clipboard: { writeText: async txt => { clipboardWrites++; lastCopied = txt; } },
        share: shareRejectName ? async () => { const e = new Error('abort'); e.name = shareRejectName; throw e; } : undefined
      },
      localStorage,
      document: {
        documentElement: docEl,
        visibilityState: 'visible',
        getElementById: id => makeEl(id),
        querySelector: () => null,
        querySelectorAll: () => [],
        addEventListener: () => {}
      },
      window: winObj,
      messages,
      detectLanguage,
      CalculatorKit: CK,
      CalculatorDescriptor: DESCRIPTOR,
      AeCustomsImportCalc: require('../calc.js')
    };
    runInNewContext(read('app.js'), ctx);
    return {
      store, nodes, makeEl, ctx, winObj, winListeners, docEl,
      setFailSetKey: k => { throwSetKey = k; },
      setFailRemoveKey: k => { throwRemoveKey = k; },
      setFailGetKey: k => { throwGetKey = k; },
      getClipboardWrites: () => clipboardWrites,
      getLastCopied: () => lastCopied
    };
  }

  // 1. Real V2 save -> reload -> restore -> recompute round-trip + RTL Arabic toggle
  const s1 = bootApp();
  assert.equal(s1.winObj.webAppCanReload(), true);
  s1.makeEl('presetDutiableBtn').click();
  assert.equal(s1.makeEl('heroTotalOut').textContent, 'AED 205.00');
  assert.equal(s1.winObj.webAppCanReload(), false, 'Unsaved dirty state blocks reload');
  s1.makeEl('saveLocalBtn').click();
  assert.equal(s1.store.get('ae-customs-import.storageOptIn'), '1');
  assert.equal(s1.winObj.webAppCanReload(), true, 'Saved state allows reload');

  s1.makeEl('langToggleBtn').click();
  assert.equal(s1.docEl.dir, 'rtl');
  assert.equal(s1.docEl.lang, 'ar-AE');

  const savedSnapshot = Object.fromEntries(s1.store.entries());
  const s2 = bootApp({ initialStorage: savedSnapshot });
  assert.equal(s2.docEl.dir, 'rtl');
  assert.equal(s2.makeEl('heroTotalOut').textContent, '205.00 د.إ');

  // 2. validateV2StorageStrict rejects empty `{}`
  const sEmptyV2 = bootApp({
    initialStorage: {
      'ae-customs-import.storageOptIn': '1',
      'ae-customs-import.storageOptInGen': 'gen-empty',
      'ae-customs-import.state.v2': '{}'
    }
  });
  assert.equal(sEmptyV2.makeEl('heroTotalOut').textContent, '—', 'Empty {} V2 must trigger corrupt state');

  // 3. Corrupt-recovery corruptSeenRaw conflict check
  sEmptyV2.store.set('ae-customs-import.state.v2', savedSnapshot['ae-customs-import.state.v2']);
  sEmptyV2.makeEl('recoverStorageBtn').click();
  assert.equal(sEmptyV2.store.get('ae-customs-import.state.v2'), savedSnapshot['ae-customs-import.state.v2'], 'Must NOT wipe sibling tab repaired V2');

  // 4. pendingClear retry returns immediately on success (does not re-opt-in!)
  const sPend = bootApp({ initialStorage: savedSnapshot, failRemoveKey: 'ae-customs-import.language' });
  sPend.makeEl('saveLocalBtn').click(); // fails on language -> pendingClear = true
  assert.equal(sPend.winObj.webAppCanReload(), false, 'pendingClear blocks reload');
  sPend.setFailRemoveKey(null);
  sPend.makeEl('saveLocalBtn').click(); // retries clear and returns immediately
  assert.equal(sPend.store.has('ae-customs-import.storageOptIn'), false, 'pendingClear retry must clear storage and NOT re-opt-in');

  // 5. Clearing invalid hash back to "" restores valid state & renders
  const sBadHash = bootApp({ initialStorage: savedSnapshot, initialHash: '#gv=%' });
  assert.equal(sBadHash.makeEl('heroTotalOut').textContent, '—');
  sBadHash.ctx.location.hash = '';
  for (const fn of sBadHash.winListeners.get('hashchange') || []) fn();
  assert.equal(sBadHash.makeEl('heroTotalOut').textContent, '205.00 د.إ', 'Clearing invalid hash back to empty restores valid state');

  // 6. AbortError silent + file:// canonical URL
  const sAbort = bootApp({ shareRejectName: 'AbortError' });
  sAbort.makeEl('shareBtn').click();
  await new Promise(r => setTimeout(r, 10));
  assert.equal(sAbort.getClipboardWrites(), 0);

  const sFile = bootApp();
  sFile.ctx.location.protocol = 'file:';
  sFile.ctx.location.origin = 'null';
  sFile.makeEl('shareBtn').click();
  await new Promise(r => setTimeout(r, 10));
  assert.equal(sFile.getLastCopied(), 'https://peterkuo.github.io/ae-customs-import/');

  // 7. sw.js prime-installed/prime-browser ONLY verifies isCacheComplete (NEVER calls primeCache/addAll!)
  {
    let addAllCalled = false;
    const swListeners = new Map();
    const swCtx = {
      RELEASE: 'v001',
      importScripts: () => {},
      self: {
        location: { origin: 'https://peterkuo.github.io' },
        skipWaiting: () => Promise.resolve(),
        clients: { claim: () => Promise.resolve() },
        addEventListener: (ev, fn) => swListeners.set(ev, fn)
      },
      caches: {
        open: async () => ({
          match: async () => ({ ok: true }),
          addAll: async () => { addAllCalled = true; }
        }),
        keys: async () => [],
        delete: async () => true
      },
      fetch: async () => { throw new Error('Network should not be called'); },
      URL, Number, Promise
    };
    runInNewContext(read('sw.js'), swCtx);
    let posted = null;
    let pending = null;
    swListeners.get('message')({
      data: 'prime-installed',
      ports: [{ postMessage: v => { posted = v; } }],
      waitUntil: p => { pending = p; }
    });
    await pending;
    assert.equal(posted, true);
    assert.equal(addAllCalled, false, 'prime-installed must NEVER call addAll/primeCache');
  }

  // 8. download.js reads ae-customs-import-${RELEASE}
  {
    const releaseStr = read('version.js').match(/RELEASE\s*=\s*'([^']+)'/)?.[1] || 'v001';
    const offlineLink = { href: 'https://example.test/ae-customs-import/offline.html' };
    const openedNames = [];
    const dlCtx = {
      RELEASE: releaseStr,
      window: { addEventListener: () => {} },
      document: {
        getElementById: id => (id === 'offline' ? offlineLink : null),
        addEventListener: () => {}
      },
      navigator: {
        serviceWorker: {
          ready: Promise.resolve({ scope: 'https://example.test/ae-customs-import/' }),
          addEventListener: () => {}
        }
      },
      caches: {
        open: async name => {
          openedNames.push(name);
          return {
            match: async () => ({
              ok: true,
              blob: async () => ({ text: async () => `<!doctype html><script>const RELEASE = '${releaseStr}';</script>` })
            })
          };
        }
      },
      URL: { createObjectURL: () => 'blob:ae-customs-import-offline' },
      Promise
    };
    dlCtx.window.caches = dlCtx.caches;
    runInNewContext(read('download.js'), dlCtx);
    await new Promise(r => setTimeout(r, 20));
    assert.deepEqual(openedNames, [`ae-customs-import-${releaseStr}`]);
    assert.equal(offlineLink.href, 'blob:ae-customs-import-offline');
  }

  // 9. site.js 4-mode SW update + reg.update() rejection propagation + ar-AE normalization
  for (const mode of ['target', 'installing', 'early', 'other', 'updateReject']) {
    let reloaded = false;
    const statusEl = { dataset: {}, textContent: '', after: () => {} };
    const btnEl = { hidden: true, disabled: false, onclick: null };
    const swCtrlListeners = [];
    const activeW = {
      state: 'activated',
      postMessage: (msg, ports) => {
        if (msg === 'check-and-update' && ports?.[0]) ports[0].postMessage(2);
      }
    };
    let currentController = activeW;
    const targetW = {
      state: mode === 'installing' ? 'installing' : 'installed',
      _listeners: [],
      addEventListener(ev, fn) { if (ev === 'statechange') this._listeners.push(fn); },
      removeEventListener(ev, fn) { this._listeners = this._listeners.filter(x => x !== fn); },
      postMessage(msg) {
        if (msg && msg.type === 'SKIP_WAITING') {
          currentController = mode === 'other' ? { state: 'activated', other: true } : targetW;
          for (const fn of [...swCtrlListeners]) fn();
        }
      }
    };
    const reg = {
      active: activeW,
      waiting: mode === 'target' || mode === 'other' ? targetW : null,
      installing: mode === 'installing' ? targetW : null,
      async update() {
        if (mode === 'updateReject') throw new Error('NetworkFailure');
        if (mode === 'early') {
          const earlyW = { state: 'activated', early: true };
          reg.active = earlyW;
          currentController = earlyW;
          for (const fn of [...swCtrlListeners]) fn();
        } else if (mode === 'installing') {
          setTimeout(() => {
            targetW.state = 'installed';
            for (const fn of [...targetW._listeners]) fn();
          }, 5);
        }
      }
    };
    const FakeMC = class {
      constructor() {
        this.port1 = { onmessage: null, close: () => {} };
        this.port2 = { postMessage: d => this.port1.onmessage?.({ data: d }) };
      }
    };
    const siteCtx = {
      RELEASE: 'v1',
      messages,
      MessageChannel: FakeMC,
      setTimeout, clearTimeout,
      matchMedia: () => ({ matches: true }),
      location: { protocol: 'https:', origin: 'https://example.test', pathname: '/ae-customs-import/', search: '', href: 'https://example.test/ae-customs-import/', reload: () => { reloaded = true; } },
      history: { state: null, replaceState: () => {} },
      navigator: {
        standalone: true,
        onLine: false,
        serviceWorker: {
          get controller() { return currentController; },
          ready: Promise.resolve(reg),
          register: () => Promise.resolve(reg),
          addEventListener: (ev, fn) => { if (ev === 'controllerchange') swCtrlListeners.push(fn); },
          removeEventListener: (ev, fn) => {
            const idx = swCtrlListeners.indexOf(fn);
            if (idx !== -1) swCtrlListeners.splice(idx, 1);
          }
        }
      },
      document: {
        documentElement: { lang: 'ar-AE' },
        visibilityState: 'visible',
        readyState: 'complete',
        getElementById: id => (id === 'update' ? btnEl : (id === 'updateStatus' ? statusEl : null)),
        querySelector: sel => (sel === 'dialog' ? { open: true } : null),
        addEventListener: () => {}
      },
      globalThis: { webAppCanReload: () => true },
      window: { top: null, self: null },
      URL, URLSearchParams, Number, Boolean, Error, Promise, console
    };
    siteCtx.window.top = siteCtx.window;
    siteCtx.window.self = siteCtx.window;
    runInNewContext(read('site.js'), siteCtx);
    await btnEl.onclick();
    if (mode === 'other' || mode === 'updateReject') {
      assert.equal(statusEl.dataset.text, 'updateFailed', `${mode} must report updateFailed`);
      assert.equal(statusEl.textContent, messages.ar.updateFailed, 'ar-AE must normalize to ar message');
      assert.equal(reloaded, false, `${mode} must NOT reload`);
    } else {
      assert.equal(statusEl.dataset.text, 'updated', `${mode} must report updated`);
      assert.equal(reloaded, true, `${mode} must reload`);
    }
  }
});
