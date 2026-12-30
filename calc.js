'use strict';

// Single-source-of-truth adapter delegating all UAE 2026 Personal Parcel & Cross-Border E-Commerce
// Customs Duty, 5% Import VAT, Dubai Customs Notice 05/2022 Art. 5 & Cabinet Res. 45/2009 Fees,
// and Dubai Knowledge & Innovation Dirham exact BigInt fils calculations to calculator-kit v1.1.0.
const AeCustomsImportCalc = (() => {
const isNodeCjs = typeof module !== 'undefined' && typeof require === 'function';
const CK = isNodeCjs
  ? require('./calc-kit.js')
  : (typeof CalculatorKit !== 'undefined' ? CalculatorKit : null);
const DESCRIPTOR = isNodeCjs
  ? require('./calc-descriptor.js')
  : (typeof CalculatorDescriptor !== 'undefined' ? CalculatorDescriptor : null);

if (!CK || !DESCRIPTOR) {
  throw new Error('CalculatorKit runtime and CalculatorDescriptor must be loaded before calc.js');
}

const kitEngine = CK.createCalculatorEngine(DESCRIPTOR);
const AE_2026 = DESCRIPTOR.params.ae2026;

const LAW_META = Object.freeze({
  region: 'AE',
  jurisdiction: DESCRIPTOR.LAW_META.jurisdiction,
  taxYear: Number(DESCRIPTOR.LAW_META.taxYear),
  effectiveFrom: DESCRIPTOR.LAW_META.effectiveFrom,
  effectiveTo: DESCRIPTOR.LAW_META.effectiveTo,
  reviewDue: DESCRIPTOR.LAW_META.reviewDue,
  timeZone: DESCRIPTOR.LAW_META.timeZone,
  authority: DESCRIPTOR.LAW_META.authority,
  officialUrl: DESCRIPTOR.LAW_META.officialUrl
});

function getDubaiTodayIso(now = new Date()) {
  if (!(now instanceof Date) || Number.isNaN(now.getTime())) {
    throw new TypeError('getDubaiTodayIso requires a valid Date');
  }
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', {
      timeZone: LAW_META.timeZone || 'Asia/Dubai',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).formatToParts(now).map(p => [p.type, p.value])
  );
  return `${parts.year}-${parts.month}-${parts.day}`;
}

function isStrictIsoDate(str) {
  if (typeof str !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(str)) return false;
  const [y, m, d] = str.split('-').map(Number);
  if (m < 1 || m > 12 || d < 1 || d > 31) return false;
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

function isLawReviewDue(now = new Date()) {
  const iso = getDubaiTodayIso(now);
  return Number(iso.replaceAll('-', '')) >= Number(LAW_META.reviewDue.replaceAll('-', ''));
}

const DE_MINIMIS_CURRENT_FILS = Number(AE_2026.deMinimisCurrentFils); // 100000 (AED 1,000.00)
const DE_MINIMIS_LEGACY_FILS = Number(AE_2026.deMinimisLegacyFils);   // 30000 (AED 300.00)
const USD_PEG_10K = Number(AE_2026.usdPeg10k);                        // 36725 (3.6725)
const MAX_GOODS_FILS = 500000000;                                     // AED 5,000,000.00
const MAX_ANCILLARY_FILS = 50000000;                                  // AED 500,000.00
const MAX_CARRIER_FILS = 5000000;                                     // AED 50,000.00
const MAX_DUTY_BPS = 5000;                                            // 50.00%
const MAX_FX_10K = 10000000;                                          // 1000.0000

const VALID_CURRENCIES = Object.freeze(['AED', 'USD', 'CUSTOM']);
const VALID_REGIMES = Object.freeze(['current_1000', 'legacy_300']);
const VALID_FEE_MODES = Object.freeze([
  'dubai_courier_n05',
  'none',
  'postal_parcel',
  'courier_dutiable',
  'courier_exempt',
  'standard_import'
]);
const VALID_BOOL_FLAGS = Object.freeze(['1', '0']);

const DEFAULT_STATE = Object.freeze({
  inputCurrency: 'AED',
  fxRate10k: USD_PEG_10K,
  goodsValueFils: 90000,
  freightFils: 10000,
  insuranceFils: 0,
  deMinimisRegime: 'current_1000',
  dutyRateBps: 500,
  declarationFeeMode: 'dubai_courier_n05',
  applyDubaiKiFee: '1',
  carrierHandlingFils: 0
});

const SCENARIO_PRESETS = Object.freeze({
  deMinimis1000: Object.freeze({ ...DEFAULT_STATE }),
  standardDutiable: Object.freeze({
    ...DEFAULT_STATE,
    goodsValueFils: 190000,
    freightFils: 10000,
    insuranceFils: 0,
    dutyRateBps: 500
  }),
  smartphoneZeroDuty: Object.freeze({
    ...DEFAULT_STATE,
    goodsValueFils: 180000,
    freightFils: 20000,
    insuranceFils: 0,
    dutyRateBps: 0
  }),
  usd300Courier: Object.freeze({
    ...DEFAULT_STATE,
    inputCurrency: 'USD',
    fxRate10k: USD_PEG_10K,
    goodsValueFils: 25000,
    freightFils: 4500,
    insuranceFils: 500,
    dutyRateBps: 500
  })
});

const MONEY_FIELDS = Object.freeze([
  { strKey: 'goodsValue', filsKey: 'goodsValueFils', min: 1, max: MAX_GOODS_FILS },
  { strKey: 'freight', filsKey: 'freightFils', min: 0, max: MAX_ANCILLARY_FILS },
  { strKey: 'insurance', filsKey: 'insuranceFils', min: 0, max: MAX_ANCILLARY_FILS },
  { strKey: 'dutyRatePct', filsKey: 'dutyRateBps', min: 0, max: MAX_DUTY_BPS },
  { strKey: 'carrierHandlingAed', filsKey: 'carrierHandlingFils', min: 0, max: MAX_CARRIER_FILS }
]);

const RUNTIME_STATE_ALLOWED_KEYS = Object.freeze(Object.keys(DEFAULT_STATE));
const RUNTIME_STATE_KEY_SET = new Set(RUNTIME_STATE_ALLOWED_KEYS);
const RUNTIME_DRAFT_ALLOWED_KEYS = Object.freeze([
  ...MONEY_FIELDS.map(f => f.strKey),
  'fxRate'
]);
const RUNTIME_DRAFT_KEY_SET = new Set(RUNTIME_DRAFT_ALLOWED_KEYS);
const COMPUTE_INPUT_KEY_SET = new Set([
  ...RUNTIME_STATE_ALLOWED_KEYS,
  ...MONEY_FIELDS.map(f => f.strKey),
  'fxRate',
  'evaluationDate'
]);

function formatFilsForInput(fils) {
  const n = typeof fils === 'bigint' ? Number(fils) : Number(fils);
  if (!Number.isSafeInteger(n) || n < 0) return '0.00';
  const whole = Math.floor(n / 100);
  const frac = String(n % 100).padStart(2, '0');
  return `${whole}.${frac}`;
}

function formatFx10kForInput(fx10k) {
  const n = typeof fx10k === 'bigint' ? Number(fx10k) : Number(fx10k);
  if (!Number.isSafeInteger(n) || n <= 0) return '3.6725';
  const whole = Math.floor(n / 10000);
  const frac = String(n % 10000).padStart(4, '0');
  return `${whole}.${frac}`;
}

function fmtAedFils(fils, lang = 'en') {
  const bi = typeof fils === 'bigint' ? fils : BigInt(Math.round(Number(fils || 0)));
  const neg = bi < 0n;
  const abs = neg ? -bi : bi;
  const whole = (abs / 100n).toString();
  const frac = (abs % 100n).toString().padStart(2, '0');
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const sign = neg ? '−' : '';
  return lang === 'ar' ? `${sign}${grouped}.${frac} د.إ` : `${sign}AED ${grouped}.${frac}`;
}

function fmtPctBps(bps) {
  const bi = typeof bps === 'bigint' ? bps : BigInt(Math.round(Number(bps || 0)));
  const whole = (bi / 100n).toString();
  const frac = (bi % 100n).toString().padStart(2, '0');
  return `${whole}.${frac}%`;
}

// Normalize Eastern Arabic-Indic (٠-٩), Extended Arabic-Indic (۰-۹) digits, and Arabic decimal separator (٫) to ASCII.
function normalizeArabicDigits(raw) {
  if (typeof raw !== 'string') return raw;
  let out = '';
  for (let i = 0; i < raw.length; i++) {
    const code = raw.charCodeAt(i);
    if (code >= 0x0660 && code <= 0x0669) out += String(code - 0x0660);
    else if (code >= 0x06F0 && code <= 0x06F9) out += String(code - 0x06F0);
    else if (code === 0x066B) out += '.';
    else out += raw[i];
  }
  return out;
}

function parseAedFilsStrict(raw, minFils = 0, maxFils = MAX_GOODS_FILS) {
  if (typeof raw !== 'string') return { ok: false, fils: null, reason: 'not-string' };
  const trimmed = normalizeArabicDigits(raw).trim();
  if (!trimmed) return { ok: false, fils: null, reason: 'empty' };
  if (trimmed.startsWith('-')) return { ok: false, fils: null, reason: 'negative-not-allowed' };
  if (!/^\d+(?:\.\d{1,2})?$/.test(trimmed)) {
    return { ok: false, fils: null, reason: 'invalid-format' };
  }
  const parsed = CK.parseStrictInputNumber(trimmed, {
    digits: 2,
    decimal: '.',
    group: ',',
    allowGrouping: false,
    allowSpaceGrouping: false,
    signed: false,
    min: BigInt(minFils),
    max: BigInt(maxFils)
  });
  if (parsed.status !== 'ok') return { ok: false, fils: null, reason: parsed.reason || 'out-of-range' };
  return { ok: true, fils: Number(parsed.value), reason: null };
}

function parseFxRate10kStrict(raw) {
  if (typeof raw !== 'string') return { ok: false, value: null, reason: 'not-string' };
  const trimmed = normalizeArabicDigits(raw).trim();
  if (!trimmed) return { ok: false, value: null, reason: 'empty' };
  if (trimmed.startsWith('-')) return { ok: false, value: null, reason: 'negative-not-allowed' };
  if (!/^\d+(?:\.\d{1,4})?$/.test(trimmed)) {
    return { ok: false, value: null, reason: 'invalid-fx-format' };
  }
  const parsed = CK.parseStrictInputNumber(trimmed, {
    digits: 4,
    decimal: '.',
    group: ',',
    allowGrouping: false,
    allowSpaceGrouping: false,
    signed: false,
    min: 1n,
    max: BigInt(MAX_FX_10K)
  });
  if (parsed.status !== 'ok') return { ok: false, value: null, reason: parsed.reason || 'fx-out-of-range' };
  return { ok: true, value: Number(parsed.value), reason: null };
}

function checkPlainKeysOnly(obj, allowedSet) {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) {
    return { ok: false, errorField: null, reason: 'invalid-input-object' };
  }
  if (Object.getOwnPropertySymbols(obj).length > 0) {
    return { ok: false, errorField: null, reason: 'symbol-key-not-allowed' };
  }
  for (const k of Object.getOwnPropertyNames(obj)) {
    const desc = Object.getOwnPropertyDescriptor(obj, k);
    if (!desc || !desc.enumerable) {
      return { ok: false, errorField: k, reason: 'non-enumerable-key' };
    }
    if (!allowedSet.has(k)) {
      return { ok: false, errorField: k, reason: 'unknown-field' };
    }
    if (obj[k] === undefined) {
      return { ok: false, errorField: k, reason: 'undefined-field' };
    }
  }
  return { ok: true, errorField: null, reason: null };
}

function rejectResult(reason, errorField = null) {
  return {
    ok: false,
    actionsAllowed: false,
    reason,
    errorField,
    ruleSetId: null
  };
}

function normalizeStateRuntime(input) {
  const keyCheck = checkPlainKeysOnly(input, COMPUTE_INPUT_KEY_SET);
  if (!keyCheck.ok) return keyCheck;

  const out = { ...DEFAULT_STATE };

  if (Object.prototype.hasOwnProperty.call(input, 'inputCurrency')) {
    const v = String(input.inputCurrency);
    if (!VALID_CURRENCIES.includes(v)) return { ok: false, errorField: 'inputCurrency', reason: 'invalid-enum' };
    out.inputCurrency = v;
  }
  if (Object.prototype.hasOwnProperty.call(input, 'deMinimisRegime')) {
    const v = String(input.deMinimisRegime);
    if (!VALID_REGIMES.includes(v)) return { ok: false, errorField: 'deMinimisRegime', reason: 'invalid-enum' };
    out.deMinimisRegime = v;
  }
  if (Object.prototype.hasOwnProperty.call(input, 'declarationFeeMode')) {
    const v = String(input.declarationFeeMode);
    if (!VALID_FEE_MODES.includes(v)) return { ok: false, errorField: 'declarationFeeMode', reason: 'invalid-enum' };
    out.declarationFeeMode = v;
  }
  if (Object.prototype.hasOwnProperty.call(input, 'applyDubaiKiFee')) {
    const v = String(input.applyDubaiKiFee);
    if (!VALID_BOOL_FLAGS.includes(v)) return { ok: false, errorField: 'applyDubaiKiFee', reason: 'invalid-enum' };
    out.applyDubaiKiFee = v;
  }

  const hasFxStr = Object.prototype.hasOwnProperty.call(input, 'fxRate');
  const hasFx10k = Object.prototype.hasOwnProperty.call(input, 'fxRate10k');
  if (hasFxStr && hasFx10k) {
    return { ok: false, errorField: 'fxRate', reason: 'conflicting-fx-fields' };
  }
  if (hasFxStr) {
    if (typeof input.fxRate !== 'string') {
      return { ok: false, errorField: 'fxRate', reason: 'fx-must-be-string' };
    }
    const p = parseFxRate10kStrict(input.fxRate);
    if (!p.ok) return { ok: false, errorField: 'fxRate', reason: p.reason };
    out.fxRate10k = p.value;
  } else if (hasFx10k) {
    const raw = input.fxRate10k;
    if (typeof raw !== 'number' || !Number.isSafeInteger(raw) || raw < 1 || raw > MAX_FX_10K) {
      return { ok: false, errorField: 'fxRate10k', reason: 'invalid-fx10k' };
    }
    out.fxRate10k = raw;
  }

  for (const mf of MONEY_FIELDS) {
    const hasStr = Object.prototype.hasOwnProperty.call(input, mf.strKey);
    const hasFils = Object.prototype.hasOwnProperty.call(input, mf.filsKey);
    if (hasStr && hasFils) {
      return { ok: false, errorField: mf.strKey, reason: 'conflicting-money-fields' };
    }
    if (hasStr) {
      if (typeof input[mf.strKey] !== 'string') {
        return { ok: false, errorField: mf.strKey, reason: 'major-unit-must-be-string' };
      }
      const p = parseAedFilsStrict(input[mf.strKey], mf.min, mf.max);
      if (!p.ok) return { ok: false, errorField: mf.strKey, reason: p.reason };
      out[mf.filsKey] = p.fils;
    } else if (hasFils) {
      const raw = input[mf.filsKey];
      if (typeof raw !== 'number' || !Number.isSafeInteger(raw) || raw < mf.min || raw > mf.max) {
        return { ok: false, errorField: mf.filsKey, reason: 'invalid-fils' };
      }
      out[mf.filsKey] = raw;
    }
  }

  return { ok: true, state: out, errorField: null, reason: null };
}

function stateToEngineInput(s) {
  return {
    inputCurrency: s.inputCurrency,
    fxRate: formatFx10kForInput(s.fxRate10k),
    goodsValue: formatFilsForInput(s.goodsValueFils),
    freight: formatFilsForInput(s.freightFils),
    insurance: formatFilsForInput(s.insuranceFils),
    deMinimisRegime: s.deMinimisRegime,
    dutyRatePct: formatFilsForInput(s.dutyRateBps),
    declarationFeeMode: s.declarationFeeMode,
    applyDubaiKiFee: s.applyDubaiKiFee,
    carrierHandlingAed: formatFilsForInput(s.carrierHandlingFils)
  };
}

function computeAeCustomsImport(input = {}, options = {}) {
  const norm = normalizeStateRuntime(input);
  if (!norm.ok) return rejectResult(norm.reason, norm.errorField);

  const s = norm.state;
  const evalDate = options.evaluationDate !== undefined
    ? options.evaluationDate
    : (input.evaluationDate !== undefined ? input.evaluationDate : getDubaiTodayIso(new Date()));

  if (!isStrictIsoDate(evalDate)) {
    return rejectResult('invalid-evaluation-date', 'evaluationDate');
  }

  const eng = kitEngine.evaluate(stateToEngineInput(s), { evaluationDate: evalDate });
  if (!eng || !eng.actionsAllowed || !eng.snapshot || !eng.snapshot.outputs) {
    const errField = eng?.errors?.[0]?.field || eng?.errorField || null;
    const reason = eng?.reason || 'engine-rejected';
    return rejectResult(reason, errField);
  }

  const o = eng.snapshot.outputs;
  const toNum = v => Number(v);

  // Reject converted CIF < 1 fils (AED 0.01) instead of silently zeroing foreign tiny amounts
  if (toNum(o.cifFils) < 1) {
    return rejectResult('cif-below-min-fils', 'goodsValue');
  }

  return {
    ok: true,
    actionsAllowed: true,
    reason: null,
    errorField: null,
    ruleSetId: eng.snapshot.ruleSetId,
    evaluationDate: evalDate,
    cifFils: toNum(o.cifFils),
    thresholdFils: toNum(o.thresholdFils),
    isDutyExemptByDeMinimis: Boolean(o.isDutyExemptByDeMinimis),
    customsDutyFils: toNum(o.customsDutyFils),
    vatBaseFils: toNum(o.vatBaseFils),
    importVatFils: toNum(o.importVatFils),
    declarationBaseFeeFils: toNum(o.declarationBaseFeeFils),
    knowledgeInnovationFeeFils: toNum(o.knowledgeInnovationFeeFils),
    totalStatutoryFeesFils: toNum(o.totalStatutoryFeesFils),
    totalGovernmentChargesFils: toNum(o.totalGovernmentChargesFils),
    totalCarrierFeesFils: toNum(o.totalCarrierFeesFils),
    totalImportChargesFils: toNum(o.totalImportChargesFils),
    totalLandedCostFils: toNum(o.totalLandedCostFils),
    effectiveGovRateBps: toNum(o.effectiveGovRateBps)
  };
}

function evaluateRuntimeWithDrafts(stateObj, draftsObj = {}, options = {}) {
  const sCheck = checkPlainKeysOnly(stateObj, RUNTIME_STATE_KEY_SET);
  if (!sCheck.ok) return rejectResult(sCheck.reason, sCheck.errorField);
  const dCheck = checkPlainKeysOnly(draftsObj, RUNTIME_DRAFT_KEY_SET);
  if (!dCheck.ok) return rejectResult(dCheck.reason, dCheck.errorField);

  if (Object.keys(draftsObj).length > 0) {
    const firstKey = Object.keys(draftsObj)[0];
    return rejectResult('invalid-draft-input', firstKey);
  }
  return computeAeCustomsImport(stateObj, options);
}

const HASH_MAP = Object.freeze([
  ['cu', 'inputCurrency', 'enum', VALID_CURRENCIES],
  ['fx', 'fxRate10k', 'fx', 1, MAX_FX_10K],
  ['gv', 'goodsValueFils', 'money', 1, MAX_GOODS_FILS],
  ['fr', 'freightFils', 'money', 0, MAX_ANCILLARY_FILS],
  ['in', 'insuranceFils', 'money', 0, MAX_ANCILLARY_FILS],
  ['rg', 'deMinimisRegime', 'enum', VALID_REGIMES],
  ['dr', 'dutyRateBps', 'money', 0, MAX_DUTY_BPS],
  ['fm', 'declarationFeeMode', 'enum', VALID_FEE_MODES],
  ['ki', 'applyDubaiKiFee', 'enum', VALID_BOOL_FLAGS],
  ['ch', 'carrierHandlingFils', 'money', 0, MAX_CARRIER_FILS]
]);

function statesEqual(a, b) {
  for (const k of RUNTIME_STATE_ALLOWED_KEYS) {
    if (a[k] !== b[k]) return false;
  }
  return true;
}

function encodeScenarioHash(s) {
  if (statesEqual(s, DEFAULT_STATE)) {
    return '#preset=default';
  }
  const params = new URLSearchParams();
  for (const [shortKey, stateKey, kind] of HASH_MAP) {
    if (kind === 'money') params.set(shortKey, formatFilsForInput(s[stateKey]));
    else if (kind === 'fx') params.set(shortKey, formatFx10kForInput(s[stateKey]));
    else params.set(shortKey, String(s[stateKey]));
  }
  return `#${params.toString()}`;
}

function parseScenarioHashStatus(hashStr) {
  if (!hashStr || hashStr === '#') return { status: 'none', state: null, reason: null };
  const raw = hashStr.startsWith('#') ? hashStr.slice(1) : hashStr;
  if (!raw.trim()) return { status: 'none', state: null, reason: null };

  const segments = raw.split('&');
  const seen = new Set();
  const pairs = [];
  for (const seg of segments) {
    if (!seg || !seg.includes('=')) {
      return { status: 'invalid', state: null, reason: 'malformed-hash-segment' };
    }
    const eqIdx = seg.indexOf('=');
    const rawK = seg.slice(0, eqIdx);
    const rawV = seg.slice(eqIdx + 1);
    let k;
    let v;
    try {
      k = decodeURIComponent(rawK.replaceAll('+', ' '));
      v = decodeURIComponent(rawV.replaceAll('+', ' '));
    } catch {
      return { status: 'invalid', state: null, reason: 'malformed-hash-encoding' };
    }
    if (!k || seen.has(k)) {
      return { status: 'invalid', state: null, reason: 'duplicate-or-empty-hash-param' };
    }
    seen.add(k);
    pairs.push([k, v]);
  }

  if (pairs.length === 1 && pairs[0][0] === 'preset' && pairs[0][1] === 'default') {
    return { status: 'valid', state: { ...DEFAULT_STATE }, reason: null };
  }

  const byShort = Object.create(null);
  for (const row of HASH_MAP) byShort[row[0]] = row;

  const next = { ...DEFAULT_STATE };
  for (const [k, v] of pairs) {
    if (!Object.prototype.hasOwnProperty.call(byShort, k)) {
      return { status: 'invalid', state: null, reason: 'unknown-hash-param' };
    }
    const row = byShort[k];
    const [, stateKey, kind] = row;
    if (kind === 'enum') {
      if (!row[3].includes(v)) return { status: 'invalid', state: null, reason: 'invalid-hash-enum' };
      next[stateKey] = v;
    } else if (kind === 'fx') {
      const p = parseFxRate10kStrict(v);
      if (!p.ok) return { status: 'invalid', state: null, reason: 'invalid-hash-fx' };
      next[stateKey] = p.value;
    } else {
      const p = parseAedFilsStrict(v, row[3], row[4]);
      if (!p.ok) return { status: 'invalid', state: null, reason: 'invalid-hash-money' };
      next[stateKey] = p.fils;
    }
  }

  const check = computeAeCustomsImport(next, { evaluationDate: '2026-08-15' });
  if (!check.ok) return { status: 'invalid', state: null, reason: check.reason };
  return { status: 'valid', state: next, reason: null };
}

function parseScenarioHash(hashStr) {
  const res = parseScenarioHashStatus(hashStr);
  return res.status === 'valid' ? res.state : null;
}

const api = {
  LAW_META,
  DE_MINIMIS_CURRENT_FILS,
  DE_MINIMIS_LEGACY_FILS,
  USD_PEG_10K,
  VALID_CURRENCIES,
  VALID_REGIMES,
  VALID_FEE_MODES,
  VALID_BOOL_FLAGS,
  DEFAULT_STATE,
  SCENARIO_PRESETS,
  MONEY_FIELDS,
  getDubaiTodayIso,
  isStrictIsoDate,
  isLawReviewDue,
  fmtAedFils,
  fmtPctBps,
  formatFilsForInput,
  formatFx10kForInput,
  normalizeArabicDigits,
  parseAedFilsStrict,
  parseFxRate10kStrict,
  normalizeStateRuntime,
  encodeScenarioHash,
  parseScenarioHash,
  parseScenarioHashStatus,
  computeAeCustomsImport,
  evaluateRuntimeWithDrafts
};

if (isNodeCjs) module.exports = api;
return api;
})();
