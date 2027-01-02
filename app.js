'use strict';

(() => {
const isNodeCjs = typeof module !== 'undefined' && typeof require === 'function';
const calcMod = isNodeCjs
  ? require('./calc.js')
  : (typeof AeCustomsImportCalc !== 'undefined' ? AeCustomsImportCalc : null);
const CK = isNodeCjs
  ? require('./calc-kit.js')
  : (typeof CalculatorKit !== 'undefined' ? CalculatorKit : null);

if (!calcMod || !CK) {
  throw new Error('AeCustomsImportCalc (calc.js) and CalculatorKit (calc-kit.js) must be loaded before app.js');
}

const {
  LAW_META,
  VALID_CURRENCIES,
  VALID_REGIMES,
  VALID_FEE_MODES,
  VALID_BOOL_FLAGS,
  DEFAULT_STATE,
  SCENARIO_PRESETS,
  getDubaiTodayIso,
  isLawReviewDue,
  fmtAedFils,
  fmtPctBps,
  formatFilsForInput,
  formatFx10kForInput,
  parseAedFilsStrict,
  parseFxRate10kStrict,
  encodeScenarioHash,
  parseScenarioHashStatus,
  computeAeCustomsImport,
  evaluateRuntimeWithDrafts
} = calcMod;

if (typeof document !== 'undefined') {
  const el = id => document.getElementById(id);

  const OPTIN_KEY = 'ae-customs-import.storageOptIn';
  const OPTIN_GEN_KEY = 'ae-customs-import.storageOptInGen';
  const STORAGE_V2_KEY = 'ae-customs-import.state.v2';
  const STORAGE_V1_KEY = 'ae-customs-import.state.v1';
  const STORAGE_MIRROR_KEY = 'ae-customs-import.state.v2.mirror';
  const LANG_KEY = 'ae-customs-import.language';

  const DERIVED_OUTPUT_IDS = Object.freeze([
    'heroTotalOut', 'heroSubOut',
    'barCifVal', 'barDutyVal', 'barVatVal', 'barLandedVal',
    'dutyOut', 'dutySub',
    'vatOut', 'vatSub',
    'feesOut', 'feesSub',
    'landedOut', 'landedSub',
    'rowCifOut', 'rowThresholdOut', 'rowVatBaseOut', 'rowDeclFeeOut', 'rowKiFeeOut', 'rowCarrierFeeOut',
    'traceRuleVal'
  ]);

  const STATE_KEYS = Object.freeze(Object.keys(DEFAULT_STATE));

  // Strict V2 schema: enum + int only
  const stateSchema = CK.createStrictStateSchema({
    inputCurrency: { type: 'enum', options: [...VALID_CURRENCIES], default: DEFAULT_STATE.inputCurrency },
    fxRate10k: { type: 'int', min: 1, max: 10000000, default: DEFAULT_STATE.fxRate10k, v2String: true },
    goodsValueFils: { type: 'int', min: 1, max: 500000000, default: DEFAULT_STATE.goodsValueFils, v2String: true },
    freightFils: { type: 'int', min: 0, max: 50000000, default: DEFAULT_STATE.freightFils, v2String: true },
    insuranceFils: { type: 'int', min: 0, max: 50000000, default: DEFAULT_STATE.insuranceFils, v2String: true },
    deMinimisRegime: { type: 'enum', options: [...VALID_REGIMES], default: DEFAULT_STATE.deMinimisRegime },
    dutyRateBps: { type: 'int', min: 0, max: 5000, default: DEFAULT_STATE.dutyRateBps, v2String: true },
    declarationFeeMode: { type: 'enum', options: [...VALID_FEE_MODES], default: DEFAULT_STATE.declarationFeeMode },
    applyDubaiKiFee: { type: 'enum', options: [...VALID_BOOL_FLAGS], default: DEFAULT_STATE.applyDubaiKiFee },
    carrierHandlingFils: { type: 'int', min: 0, max: 5000000, default: DEFAULT_STATE.carrierHandlingFils, v2String: true }
  });

  // Strict V2 validator: calls stateSchema.isValidV2(parsed) BEFORE v2ToRuntime(), rejects {} or missing fields
  function validateV2StorageStrict(parsed) {
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return false;
    if (Object.keys(parsed).length === 0) return false;
    if (!stateSchema.isValidV2(parsed)) return false;
    const payload = (parsed.data && typeof parsed.data === 'object' && !Array.isArray(parsed.data))
      ? parsed.data
      : parsed;
    for (const k of STATE_KEYS) {
      if (!Object.prototype.hasOwnProperty.call(payload, k)) return false;
    }
    return true;
  }

  let currentLang = typeof detectLanguage === 'function'
    ? detectLanguage(typeof navigator !== 'undefined' ? (navigator.languages || [navigator.language]) : ['en'])
    : 'en';
  let storageOptIn = false;
  let knownOptInGen = null;
  let lastKnownV2Known = false;
  let lastKnownV2Raw = null;
  let pendingClear = false;
  let clearedV2Known = false;
  let clearedV2DuringPendingClear = false;
  let storageCorruptError = false;
  let corruptSeenGen = null;
  let corruptSeenRawKnown = false;
  let corruptSeenRaw = null;
  let storageBannerMode = 'none';
  let shareIncludeScenario = false;
  let state = { ...DEFAULT_STATE };
  let cleanSnapshotState = { ...DEFAULT_STATE };
  let dirtyUnsaved = false;
  let drafts = {};
  let editingDomId = null;
  let activeHashError = null;
  let lastValidResult = null;
  let toastUndoSnapshot = null;
  let toastTimer = null;
  let midnightTimer = null;
  let lastEvaluatedDate = null;
  let printDetailsState = null;

  function todayEvaluationDate() {
    return getDubaiTodayIso(new Date());
  }

  function statesMatch(a, b) {
    for (const k of STATE_KEYS) {
      if (a[k] !== b[k]) return false;
    }
    return true;
  }

  function recomputeDirtyUnsaved() {
    dirtyUnsaved = Object.keys(drafts).length > 0 || (!storageOptIn && !statesMatch(state, cleanSnapshotState));
  }

  // Safe fallback '' in t()
  function t(key) {
    const dict = (typeof messages !== 'undefined' && (messages[currentLang] || messages.en)) || {};
    return Object.prototype.hasOwnProperty.call(dict, key) ? dict[key] : '';
  }

  function applyLocaleTexts() {
    document.documentElement.lang = currentLang === 'ar' ? 'ar-AE' : 'en';
    document.documentElement.dir = currentLang === 'ar' ? 'rtl' : 'ltr';
    for (const node of document.querySelectorAll('[data-text]')) {
      const k = node.getAttribute('data-text');
      if (k) node.textContent = t(k);
    }
    for (const node of document.querySelectorAll('[data-aria-label]')) {
      const k = node.getAttribute('data-aria-label');
      if (k) node.setAttribute('aria-label', t(k));
    }
    if (storageBannerMode !== 'none') updateStorageBanner(storageBannerMode);
  }

  function safeGetStorageItem(key) {
    try {
      return { ok: true, value: localStorage.getItem(key) };
    } catch {
      return { ok: false, value: null };
    }
  }

  function newGenToken() {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID();
    }
    if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
      const b = new Uint8Array(16);
      crypto.getRandomValues(b);
      b[6] = (b[6] & 0x0f) | 0x40;
      b[8] = (b[8] & 0x3f) | 0x80;
      const hex = [...b].map(x => x.toString(16).padStart(2, '0')).join('');
      return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
    }
    return '00000000-0000-4000-8000-000000000000';
  }

  function updateStorageBanner(mode) {
    storageBannerMode = mode;
    const banner = el('storageBanner');
    const txt = el('storageBannerText');
    const btn = el('recoverStorageBtn');
    if (!banner) return;
    if (mode === 'none') {
      banner.hidden = true;
      return;
    }
    if (mode === 'corrupt') {
      if (txt) txt.textContent = t('storageRecoveryMsg');
      if (btn) btn.textContent = t('storageRecoverBtn');
      banner.hidden = false;
    } else if (mode === 'conflict') {
      if (txt) txt.textContent = t('storageConflictMsg');
      if (btn) btn.textContent = t('storageDismissBtn');
      banner.hidden = false;
    }
  }

  // Fail-Fast clearAllAppStorage(): delete data keys FIRST; if ANY data key fails, stop before OPTIN keys!
  function clearAllAppStorage() {
    let clearedV2 = false;
    for (const k of [STORAGE_V2_KEY, STORAGE_V1_KEY, STORAGE_MIRROR_KEY, LANG_KEY]) {
      try {
        localStorage.removeItem(k);
        if (k === STORAGE_V2_KEY) clearedV2 = true;
      } catch {
        return { ok: false, clearedV2 };
      }
    }
    for (const k of [OPTIN_KEY, OPTIN_GEN_KEY]) {
      try {
        localStorage.removeItem(k);
      } catch {
        return { ok: false, clearedV2 };
      }
    }
    return { ok: true, clearedV2: true };
  }

  function createGatedAdapter(ctrlGen) {
    return {
      writeV2(v2Obj) {
        if (!ctrlGen || pendingClear) return { ok: false, reason: pendingClear ? 'pending-clear' : 'no-gen' };
        if (!lastKnownV2Known) return { ok: false, reason: 'unknown-v2-baseline' };
        const liveOptRes = safeGetStorageItem(OPTIN_KEY);
        const liveGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
        if (!liveOptRes.ok || !liveGenRes.ok) {
          return { ok: false, reason: 'storage-read-error' };
        }
        if (liveOptRes.value !== '1' || liveGenRes.value !== ctrlGen) {
          return { ok: false, reason: 'stale-gen' };
        }
        const liveV2Res = safeGetStorageItem(STORAGE_V2_KEY);
        if (!liveV2Res.ok) {
          return { ok: false, reason: 'storage-read-error' };
        }
        if (liveV2Res.value !== lastKnownV2Raw) {
          return { ok: false, reason: 'stale-v2-conflict' };
        }
        try {
          const serialized = JSON.stringify(v2Obj);
          localStorage.setItem(STORAGE_V2_KEY, serialized);
          lastKnownV2Known = true;
          lastKnownV2Raw = serialized;
          return { ok: true, reason: null };
        } catch (err) {
          return { ok: false, reason: 'quota-error', err };
        }
      }
    };
  }

  let historyStack = null;

  function syncUndoButtons() {
    if (!historyStack) return;
    if (el('undoStepBtn')) el('undoStepBtn').disabled = !historyStack.canUndo();
    if (el('redoStepBtn')) el('redoStepBtn').disabled = !historyStack.canRedo();
  }

  function clearAllHistory(cleanState = state) {
    toastUndoSnapshot = null;
    if (el('undoBtn')) el('undoBtn').hidden = true;
    if (historyStack) historyStack.clear({ state: { ...cleanState }, drafts: {} });
    syncUndoButtons();
  }

  // Retain baseline knownOptInGen & lastKnownV2Known/lastKnownV2Raw after revocation so future checks stay fail-closed!
  function handleCrossTabRevoke() {
    storageOptIn = false;
    pendingClear = false;
    clearedV2Known = false;
    clearedV2DuringPendingClear = false;
    cleanSnapshotState = { ...DEFAULT_STATE };
    recomputeDirtyUnsaved();
    if (el('saveLocalBtn')) el('saveLocalBtn').setAttribute('aria-pressed', 'false');
    clearAllHistory(state);
    updateStorageBanner('conflict');
  }

  function isValidWritableState() {
    return Boolean(
      lastValidResult &&
      lastValidResult.ok &&
      lastValidResult.actionsAllowed &&
      !activeHashError &&
      !storageCorruptError &&
      !pendingClear &&
      Object.keys(drafts).length === 0
    );
  }

  function saveStateIfOptIn() {
    if (!storageOptIn || !knownOptInGen || !isValidWritableState()) return true;
    const adapter = createGatedAdapter(knownOptInGen);
    const res = adapter.writeV2(stateSchema.runtimeToV2(state));
    if (!res.ok && (res.reason === 'stale-gen' || res.reason === 'stale-v2-conflict' || res.reason === 'unknown-v2-baseline')) {
      handleCrossTabRevoke();
      return false;
    }
    if (!res.ok) {
      storageOptIn = false;
      recomputeDirtyUnsaved();
      if (el('saveLocalBtn')) el('saveLocalBtn').setAttribute('aria-pressed', 'false');
      showToast(t('toastSaveFailed'));
      return false;
    }
    cleanSnapshotState = { ...state };
    recomputeDirtyUnsaved();
    return true;
  }

  function loadInitialStorageAndHash() {
    const optRes = safeGetStorageItem(OPTIN_KEY);
    const genRes = safeGetStorageItem(OPTIN_GEN_KEY);
    const rawRes = safeGetStorageItem(STORAGE_V2_KEY);

    if (genRes.ok) knownOptInGen = genRes.value;
    if (rawRes.ok) {
      lastKnownV2Known = true;
      lastKnownV2Raw = rawRes.value;
    }

    if (!optRes.ok) {
      storageCorruptError = true;
      corruptSeenGen = genRes.ok ? genRes.value : null;
      corruptSeenRawKnown = rawRes.ok;
      corruptSeenRaw = rawRes.ok ? rawRes.value : null;
      updateStorageBanner('corrupt');
    } else if (optRes.value === '1') {
      const bootGen = genRes.ok ? genRes.value : null;
      storageOptIn = true;
      knownOptInGen = bootGen || newGenToken();

      const langRes = safeGetStorageItem(LANG_KEY);
      if (langRes.ok && (langRes.value === 'en' || langRes.value === 'ar')) {
        currentLang = langRes.value;
      }

      if (!rawRes.ok) {
        storageCorruptError = true;
        corruptSeenGen = bootGen;
        corruptSeenRawKnown = false;
        corruptSeenRaw = null;
        updateStorageBanner('corrupt');
      } else if (rawRes.value === null) {
        lastKnownV2Known = true;
        lastKnownV2Raw = null;
      } else {
        try {
          const parsed = JSON.parse(rawRes.value);
          if (validateV2StorageStrict(parsed)) {
            const candidate = { ...stateSchema.v2ToRuntime(parsed) };
            if (computeAeCustomsImport(candidate, { evaluationDate: '2026-08-15' }).ok) {
              state = candidate;
              cleanSnapshotState = { ...candidate };
              lastKnownV2Known = true;
              lastKnownV2Raw = rawRes.value;
            } else {
              storageCorruptError = true;
              corruptSeenGen = bootGen;
              corruptSeenRawKnown = true;
              corruptSeenRaw = rawRes.value;
              updateStorageBanner('corrupt');
            }
          } else {
            storageCorruptError = true;
            corruptSeenGen = bootGen;
            corruptSeenRawKnown = true;
            corruptSeenRaw = rawRes.value;
            updateStorageBanner('corrupt');
          }
        } catch {
          storageCorruptError = true;
          corruptSeenGen = bootGen;
          corruptSeenRawKnown = true;
          corruptSeenRaw = rawRes.value;
          updateStorageBanner('corrupt');
        }
      }
    }

    const initHash = parseScenarioHashStatus(location.hash);
    if (initHash.status === 'invalid') {
      activeHashError = initHash.reason || 'invalid-hash';
      state = { ...DEFAULT_STATE };
    } else if (initHash.status === 'valid' && initHash.state) {
      state = { ...initHash.state };
    }
    recomputeDirtyUnsaved();
  }

  loadInitialStorageAndHash();

  historyStack = CK.createHistoryStack({
    limit: 50,
    initial: { state: { ...state }, drafts: {} }
  });

  function showToast(msg, { withUndo = false } = {}) {
    const toast = el('toast');
    const txt = el('toastText');
    const uBtn = el('undoBtn');
    if (!toast || !txt) return;
    txt.textContent = String(msg ?? '');
    if (uBtn) uBtn.hidden = !withUndo;
    if (typeof toast.showPopover === 'function') {
      try { if (!toast.matches(':popover-open')) toast.showPopover(); } catch {}
    }
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('show');
      if (typeof toast.hidePopover === 'function') {
        try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
      }
    }, 3000);
  }

  function clearStaleHashOnEdit() {
    activeHashError = null;
    if (typeof history !== 'undefined' && typeof history.replaceState === 'function' && location.hash) {
      try { history.replaceState(history.state, '', location.pathname + location.search); } catch {}
    }
  }

  const PRESET_BTN_MAP = [
    ['deMinimis1000', 'presetDeMinimisBtn'],
    ['standardDutiable', 'presetDutiableBtn'],
    ['smartphoneZeroDuty', 'presetSmartphoneBtn'],
    ['usd300Courier', 'presetUsd300Btn']
  ];

  // Reload guard: returns false on pendingClear, active drafts, or unsaved dirty state
  if (typeof window !== 'undefined') {
    window.webAppCanReload = () => {
      if (pendingClear) return false;
      recomputeDirtyUnsaved();
      return !dirtyUnsaved;
    };
  }

  function syncControlsFromState() {
    const setSel = (id, v) => { if (el(id)) el(id).value = String(v); };
    setSel('inputCurrencyIn', state.inputCurrency);
    setSel('deMinimisRegimeIn', state.deMinimisRegime);
    setSel('declarationFeeModeIn', state.declarationFeeMode);
    setSel('applyDubaiKiFeeIn', state.applyDubaiKiFee);

    const fxInp = el('fxRateIn');
    if (fxInp) {
      const isBadFx = Object.prototype.hasOwnProperty.call(drafts, 'fxRate');
      fxInp.disabled = state.inputCurrency === 'AED';
      if (editingDomId !== 'fxRateIn' && !isBadFx) {
        fxInp.value = formatFx10kForInput(state.fxRate10k);
      }
      fxInp.classList.toggle('is-invalid', isBadFx);
      fxInp.setAttribute('aria-invalid', isBadFx ? 'true' : 'false');
    }

    const syncMoney = (domId, draftKey, valFils) => {
      const inp = el(domId);
      if (!inp) return;
      const isBad = Object.prototype.hasOwnProperty.call(drafts, draftKey);
      if (editingDomId !== domId && !isBad) {
        inp.value = formatFilsForInput(valFils);
      }
      inp.classList.toggle('is-invalid', isBad);
      inp.setAttribute('aria-invalid', isBad ? 'true' : 'false');
    };

    syncMoney('goodsValueIn', 'goodsValue', state.goodsValueFils);
    syncMoney('freightIn', 'freight', state.freightFils);
    syncMoney('insuranceIn', 'insurance', state.insuranceFils);
    syncMoney('dutyRateIn', 'dutyRatePct', state.dutyRateBps);
    syncMoney('carrierHandlingIn', 'carrierHandlingAed', state.carrierHandlingFils);

    if (el('hsQuickIn')) {
      const cur = el('hsQuickIn').value;
      if (state.dutyRateBps === 500 && cur !== '5.00') el('hsQuickIn').value = '5.00';
      else if (state.dutyRateBps === 0 && !cur.startsWith('0.00')) el('hsQuickIn').value = 'custom';
      else if (state.dutyRateBps !== 500 && state.dutyRateBps !== 0 && cur !== 'custom') el('hsQuickIn').value = 'custom';
    }

    if (el('saveLocalBtn')) el('saveLocalBtn').setAttribute('aria-pressed', storageOptIn ? 'true' : 'false');
    if (el('shareIncludeScenarioBtn')) el('shareIncludeScenarioBtn').setAttribute('aria-pressed', shareIncludeScenario ? 'true' : 'false');

    const hasDraft = Object.keys(drafts).length > 0;
    for (const [presetKey, btnId] of PRESET_BTN_MAP) {
      el(btnId)?.classList.toggle('is-active', !activeHashError && !hasDraft && statesMatch(state, SCENARIO_PRESETS[presetKey]));
    }
  }

  function setRetracted(message) {
    lastValidResult = null;
    for (const id of DERIVED_OUTPUT_IDS) {
      const node = el(id);
      if (node) node.textContent = '—';
    }
    const pill = el('statusPill');
    if (pill) {
      pill.textContent = t('statusInvalid');
      pill.dataset.status = 'error';
    }
    for (const id of ['barCifFill', 'barDutyFill', 'barVatFill', 'barLandedFill']) {
      const bar = el(id);
      if (bar) bar.style.width = '0%';
    }
    const msgEl = el('validationMsg');
    if (msgEl) {
      msgEl.textContent = message;
      msgEl.hidden = false;
    }
    const inMsgEl = el('inputValidationMsg');
    if (inMsgEl) {
      inMsgEl.textContent = message;
      inMsgEl.hidden = false;
    }
    if (el('policyNotice')) el('policyNotice').hidden = true;
    for (const id of ['copySummaryBtn', 'exportCsvBtn', 'printBtn', 'shareBtn']) {
      const btn = el(id);
      if (btn) btn.disabled = true;
    }
  }

  function errorMessageForReason(reason) {
    switch (reason) {
      case 'out-of-effective-window':
      case 'no-matching-rule-set':
      case 'date-outside-all-rulesets':
      case 'invalid-evaluation-date': return t('errOutOfWindow');
      default: return t('errInvalidInput');
    }
  }

  function render() {
    recomputeDirtyUnsaved();
    syncControlsFromState();

    try {
      if (el('lawReview')) el('lawReview').hidden = !isLawReviewDue(new Date());
    } catch { /* ignore */ }

    if (storageCorruptError) {
      setRetracted(t('errCorruptStorage'));
      return false;
    }
    if (activeHashError) {
      setRetracted(t('errInvalidHash'));
      return false;
    }

    const liveDate = todayEvaluationDate();
    lastEvaluatedDate = liveDate;
    const res = evaluateRuntimeWithDrafts(state, drafts, { evaluationDate: liveDate });
    if (!res.ok || !res.actionsAllowed) {
      setRetracted(errorMessageForReason(res.reason));
      return false;
    }

    lastValidResult = res;
    if (el('validationMsg')) el('validationMsg').hidden = true;
    if (el('inputValidationMsg')) el('inputValidationMsg').hidden = true;
    for (const id of ['copySummaryBtn', 'exportCsvBtn', 'printBtn', 'shareBtn']) {
      const btn = el(id);
      if (btn) btn.disabled = false;
    }

    const f = fils => fmtAedFils(fils, currentLang);
    if (el('heroTotalOut')) el('heroTotalOut').textContent = f(res.totalGovernmentChargesFils);
    if (el('heroSubOut')) {
      el('heroSubOut').textContent = currentLang === 'ar'
        ? `الجمارك ${f(res.customsDutyFils)} + الضريبة ${f(res.importVatFils)} + الرسوم ${f(res.totalStatutoryFeesFils)} · الإجمالي ${f(res.totalLandedCostFils)}`
        : `Duty ${f(res.customsDutyFils)} + VAT ${f(res.importVatFils)} + Fees ${f(res.totalStatutoryFeesFils)} · Landed ${f(res.totalLandedCostFils)}`;
    }

    const pill = el('statusPill');
    if (pill) {
      if (res.isDutyExemptByDeMinimis) {
        pill.textContent = t('statusDeMinimisVat');
        pill.dataset.status = 'ok';
      } else if (res.customsDutyFils === 0) {
        pill.textContent = t('statusZeroDutyVat');
        pill.dataset.status = 'info';
      } else {
        pill.textContent = t('statusDutiable');
        pill.dataset.status = 'warn';
      }
    }

    const maxBar = Math.max(res.totalLandedCostFils, 1);
    const pct = v => `${Math.min(100, Math.round((v / maxBar) * 100))}%`;
    if (el('barCifFill')) el('barCifFill').style.width = pct(res.cifFils);
    if (el('barDutyFill')) el('barDutyFill').style.width = pct(res.customsDutyFils);
    if (el('barVatFill')) el('barVatFill').style.width = pct(res.importVatFils);
    if (el('barLandedFill')) el('barLandedFill').style.width = pct(res.totalLandedCostFils);

    if (el('barCifVal')) el('barCifVal').textContent = f(res.cifFils);
    if (el('barDutyVal')) el('barDutyVal').textContent = f(res.customsDutyFils);
    if (el('barVatVal')) el('barVatVal').textContent = f(res.importVatFils);
    if (el('barLandedVal')) el('barLandedVal').textContent = f(res.totalLandedCostFils);

    if (el('dutyOut')) el('dutyOut').textContent = f(res.customsDutyFils);
    if (el('dutySub')) {
      el('dutySub').textContent = res.isDutyExemptByDeMinimis
        ? (currentLang === 'ar' ? `معفى (CIF ≤ ${f(res.thresholdFils)})` : `Exempt (CIF ≤ ${f(res.thresholdFils)})`)
        : (currentLang === 'ar' ? `${fmtPctBps(state.dutyRateBps)} على CIF` : `${fmtPctBps(state.dutyRateBps)} on CIF`);
    }

    if (el('vatOut')) el('vatOut').textContent = f(res.importVatFils);
    if (el('vatSub')) {
      el('vatSub').textContent = currentLang === 'ar'
        ? `5% على ${f(res.vatBaseFils)}`
        : `5% on ${f(res.vatBaseFils)}`;
    }

    if (el('feesOut')) el('feesOut').textContent = f(res.totalStatutoryFeesFils);
    if (el('feesSub')) {
      el('feesSub').textContent = res.knowledgeInnovationFeeFils > 0
        ? (currentLang === 'ar' ? `رسم ${f(res.declarationBaseFeeFils)} + معرفة وابتكار ${f(res.knowledgeInnovationFeeFils)}` : `Decl ${f(res.declarationBaseFeeFils)} + K&I ${f(res.knowledgeInnovationFeeFils)}`)
        : (currentLang === 'ar' ? `رسم ${f(res.declarationBaseFeeFils)} · درهم المعرفة 0` : `Decl ${f(res.declarationBaseFeeFils)} · K&I AED 0.00`);
    }

    if (el('landedOut')) el('landedOut').textContent = f(res.totalLandedCostFils);
    if (el('landedSub')) {
      el('landedSub').textContent = currentLang === 'ar'
        ? `العبء الحكومي: ${fmtPctBps(res.effectiveGovRateBps)} من CIF`
        : `Eff. govt: ${fmtPctBps(res.effectiveGovRateBps)} of CIF`;
    }

    if (el('rowCifOut')) el('rowCifOut').textContent = f(res.cifFils);
    if (el('rowThresholdOut')) el('rowThresholdOut').textContent = f(res.thresholdFils);
    if (el('rowVatBaseOut')) el('rowVatBaseOut').textContent = f(res.vatBaseFils);
    if (el('rowDeclFeeOut')) el('rowDeclFeeOut').textContent = f(res.declarationBaseFeeFils);
    if (el('rowKiFeeOut')) el('rowKiFeeOut').textContent = f(res.knowledgeInnovationFeeFils);
    if (el('rowCarrierFeeOut')) el('rowCarrierFeeOut').textContent = f(res.totalCarrierFeesFils);
    if (el('traceRuleVal')) el('traceRuleVal').textContent = `${res.ruleSetId} (${liveDate})`;

    const pNotice = el('policyNotice');
    if (pNotice) {
      if (res.isDutyExemptByDeMinimis) {
        pNotice.dataset.tone = 'info';
        pNotice.textContent = t('policyNoticeDeMinimis');
      } else if (res.customsDutyFils === 0) {
        pNotice.dataset.tone = 'info';
        pNotice.textContent = t('policyNoticeZeroDuty');
      } else {
        pNotice.dataset.tone = 'warn';
        pNotice.textContent = t('policyNoticeDutiable');
      }
      pNotice.hidden = false;
    }
    return true;
  }

  function commitState(nextState, { pushHistory = true } = {}) {
    state = { ...nextState };
    if (pushHistory && historyStack) {
      historyStack.push({ state: { ...state }, drafts: { ...drafts } });
      syncUndoButtons();
    }
    const ok = render();
    if (ok) saveStateIfOptIn();
    return ok;
  }

  el('inputCurrencyIn')?.addEventListener('change', e => {
    clearStaleHashOnEdit();
    const nextCurr = e.target.value;
    const nextFx = nextCurr === 'USD' ? 36725 : state.fxRate10k;
    delete drafts.fxRate;
    commitState({ ...state, inputCurrency: nextCurr, fxRate10k: nextFx });
  });

  const bindSelect = (domId, key) => {
    el(domId)?.addEventListener('change', e => {
      clearStaleHashOnEdit();
      commitState({ ...state, [key]: e.target.value });
    });
  };
  bindSelect('deMinimisRegimeIn', 'deMinimisRegime');
  bindSelect('declarationFeeModeIn', 'declarationFeeMode');
  bindSelect('applyDubaiKiFeeIn', 'applyDubaiKiFee');

  el('hsQuickIn')?.addEventListener('change', e => {
    const v = e.target.value;
    if (v === 'custom') return;
    clearStaleHashOnEdit();
    const bps = v.startsWith('0.00') ? 0 : 500;
    delete drafts.dutyRatePct;
    commitState({ ...state, dutyRateBps: bps });
  });

  const fxInp = el('fxRateIn');
  if (fxInp) {
    fxInp.addEventListener('focus', () => { editingDomId = 'fxRateIn'; });
    fxInp.addEventListener('blur', () => {
      editingDomId = null;
      if (!Object.prototype.hasOwnProperty.call(drafts, 'fxRate')) {
        fxInp.value = formatFx10kForInput(state.fxRate10k);
      }
    });
    fxInp.addEventListener('input', () => {
      clearStaleHashOnEdit();
      const raw = fxInp.value;
      const parsed = parseFxRate10kStrict(raw);
      if (parsed.ok) {
        delete drafts.fxRate;
        commitState({ ...state, fxRate10k: parsed.value });
      } else {
        drafts.fxRate = raw;
        render();
      }
    });
  }

  const bindMoney = (domId, draftKey, filsKey, minFils, maxFils) => {
    const inp = el(domId);
    if (!inp) return;
    inp.addEventListener('focus', () => { editingDomId = domId; });
    inp.addEventListener('blur', () => {
      editingDomId = null;
      if (!Object.prototype.hasOwnProperty.call(drafts, draftKey)) {
        inp.value = formatFilsForInput(state[filsKey]);
      }
    });
    inp.addEventListener('input', () => {
      clearStaleHashOnEdit();
      const raw = inp.value;
      const parsed = parseAedFilsStrict(raw, minFils, maxFils);
      if (parsed.ok) {
        delete drafts[draftKey];
        commitState({ ...state, [filsKey]: parsed.fils });
      } else {
        drafts[draftKey] = raw;
        render();
      }
    });
  };

  bindMoney('goodsValueIn', 'goodsValue', 'goodsValueFils', 1, 500000000);
  bindMoney('freightIn', 'freight', 'freightFils', 0, 50000000);
  bindMoney('insuranceIn', 'insurance', 'insuranceFils', 0, 50000000);
  bindMoney('dutyRateIn', 'dutyRatePct', 'dutyRateBps', 0, 5000);
  bindMoney('carrierHandlingIn', 'carrierHandlingAed', 'carrierHandlingFils', 0, 5000000);

  for (const [presetKey, btnId] of PRESET_BTN_MAP) {
    el(btnId)?.addEventListener('click', () => {
      clearStaleHashOnEdit();
      drafts = {};
      editingDomId = null;
      commitState({ ...SCENARIO_PRESETS[presetKey] });
    });
  }

  function performReset() {
    clearStaleHashOnEdit();
    toastUndoSnapshot = { state: { ...state }, drafts: { ...drafts } };
    drafts = {};
    editingDomId = null;
    state = { ...DEFAULT_STATE };
    if (historyStack) {
      historyStack.push({ state: { ...state }, drafts: {} });
      syncUndoButtons();
    }
    const ok = render();
    const savedOk = ok ? saveStateIfOptIn() : true;
    if (savedOk) showToast(t('toastReset'), { withUndo: true });
  }
  el('resetBtn')?.addEventListener('click', performReset);
  el('errorReset')?.addEventListener('click', () => {
    if (el('errorBanner')) el('errorBanner').hidden = true;
    performReset();
  });

  el('undoBtn')?.addEventListener('click', () => {
    if (!toastUndoSnapshot) return;
    clearStaleHashOnEdit();
    state = { ...toastUndoSnapshot.state };
    drafts = {};
    editingDomId = null;
    toastUndoSnapshot = null;
    if (el('undoBtn')) el('undoBtn').hidden = true;
    render();
    saveStateIfOptIn();
  });

  el('undoStepBtn')?.addEventListener('click', () => {
    if (!historyStack || !historyStack.canUndo()) return;
    const prev = historyStack.undo();
    if (prev) {
      clearStaleHashOnEdit();
      state = { ...prev.state };
      drafts = {};
      editingDomId = null;
      syncUndoButtons();
      render();
      saveStateIfOptIn();
    }
  });

  el('redoStepBtn')?.addEventListener('click', () => {
    if (!historyStack || !historyStack.canRedo()) return;
    const next = historyStack.redo();
    if (next) {
      clearStaleHashOnEdit();
      state = { ...next.state };
      drafts = {};
      editingDomId = null;
      syncUndoButtons();
      render();
      saveStateIfOptIn();
    }
  });

  el('langToggleBtn')?.addEventListener('click', () => {
    currentLang = currentLang === 'en' ? 'ar' : 'en';
    applyLocaleTexts();
    render();
    if (storageOptIn && knownOptInGen && isValidWritableState() && lastKnownV2Known) {
      const liveOptRes = safeGetStorageItem(OPTIN_KEY);
      const liveGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
      const liveV2Res = safeGetStorageItem(STORAGE_V2_KEY);
      if (liveOptRes.ok && liveGenRes.ok && liveV2Res.ok && liveOptRes.value === '1' && liveGenRes.value === knownOptInGen && liveV2Res.value === lastKnownV2Raw) {
        try { localStorage.setItem(LANG_KEY, currentLang); } catch { /* ignore */ }
      } else if (liveOptRes.ok && liveGenRes.ok && liveV2Res.ok) {
        handleCrossTabRevoke();
      }
    }
  });

  // Mobile tabs with role="tablist", roving tabindex, and RTL-aware ArrowLeft/ArrowRight
  const tabButtons = [...document.querySelectorAll('.tab-btn')];
  function activateTab(btn, { focus = false } = {}) {
    const tab = btn.dataset.tab || 'result';
    const grid = document.querySelector('.workbench-grid');
    if (grid) grid.dataset.activeTab = tab;
    for (const b of tabButtons) {
      const active = b === btn;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-selected', active ? 'true' : 'false');
      b.setAttribute('tabindex', active ? '0' : '-1');
    }
    if (focus && typeof btn.focus === 'function') btn.focus();
  }
  for (let i = 0; i < tabButtons.length; i++) {
    const btn = tabButtons[i];
    btn.addEventListener('click', () => activateTab(btn));
    btn.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        const isRtl = document.documentElement.dir === 'rtl';
        const step = e.key === 'ArrowRight' ? (isRtl ? -1 : 1) : (isRtl ? 1 : -1);
        const nextIdx = (i + step + tabButtons.length) % tabButtons.length;
        activateTab(tabButtons[nextIdx], { focus: true });
      }
    });
  }

  function ensureFreshValidResult() {
    const ok = render();
    return ok && lastValidResult && lastValidResult.ok && lastValidResult.actionsAllowed ? lastValidResult : null;
  }

  function buildSummaryText(r) {
    const f = fils => fmtAedFils(fils, currentLang);
    const rulePrefix = currentLang === 'ar' ? 'القاعدة' : 'Rule';
    return [
      `${t('appTitle')} (2026 · AE)`,
      `${rulePrefix}: ${r.ruleSetId} (${r.evaluationDate})`,
      `${t('rowCifLabel')}: ${f(r.cifFils)}`,
      `${t('kpiDutyLabel')}: ${f(r.customsDutyFils)}`,
      `${t('kpiVatLabel')}: ${f(r.importVatFils)}`,
      `${t('kpiFeesLabel')}: ${f(r.totalStatutoryFeesFils)}`,
      `${t('heroLabel')}: ${f(r.totalGovernmentChargesFils)}`,
      `${t('rowCarrierFeeLabel')}: ${f(r.totalCarrierFeesFils)}`,
      `${t('kpiLandedLabel')}: ${f(r.totalLandedCostFils)}`
    ].join('\n');
  }

  async function copyText(text) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch { /* fallback */ }
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch {
      return false;
    }
  }

  el('copySummaryBtn')?.addEventListener('click', async () => {
    const r = ensureFreshValidResult();
    if (!r) return;
    const ok = await copyText(buildSummaryText(r));
    showToast(ok ? t('copied') : t('shareFailed'));
  });

  el('exportCsvBtn')?.addEventListener('click', () => {
    const r = ensureFreshValidResult();
    if (!r) return;
    const rows = [
      ['Metric', 'Value_AED', 'RuleSet', 'EvaluationDate'],
      ['Customs_Value_CIF', formatFilsForInput(r.cifFils), r.ruleSetId, r.evaluationDate],
      ['De_Minimis_Threshold', formatFilsForInput(r.thresholdFils), r.ruleSetId, r.evaluationDate],
      ['Customs_Duty', formatFilsForInput(r.customsDutyFils), r.ruleSetId, r.evaluationDate],
      ['Import_VAT_Base', formatFilsForInput(r.vatBaseFils), r.ruleSetId, r.evaluationDate],
      ['Import_VAT_5pct', formatFilsForInput(r.importVatFils), r.ruleSetId, r.evaluationDate],
      ['Statutory_Declaration_Fee', formatFilsForInput(r.declarationBaseFeeFils), r.ruleSetId, r.evaluationDate],
      ['Dubai_Knowledge_Innovation_Dirham', formatFilsForInput(r.knowledgeInnovationFeeFils), r.ruleSetId, r.evaluationDate],
      ['Total_Government_Charges', formatFilsForInput(r.totalGovernmentChargesFils), r.ruleSetId, r.evaluationDate],
      ['Optional_Private_Courier_Handling', formatFilsForInput(r.totalCarrierFeesFils), r.ruleSetId, r.evaluationDate],
      ['Total_Landed_Cost', formatFilsForInput(r.totalLandedCostFils), r.ruleSetId, r.evaluationDate]
    ];
    const csv = CK.serializeCsvWithBom(rows);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ae-customs-import-2026-${r.evaluationDate}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast(t('csvDownloaded'));
  });

  el('printBtn')?.addEventListener('click', () => {
    const r = ensureFreshValidResult();
    if (!r) return;
    window.print();
  });

  el('shareIncludeScenarioBtn')?.addEventListener('click', () => {
    shareIncludeScenario = !shareIncludeScenario;
    el('shareIncludeScenarioBtn')?.setAttribute('aria-pressed', shareIncludeScenario ? 'true' : 'false');
  });

  async function handleShare(withScenario) {
    const r = ensureFreshValidResult();
    if (!r) return;
    const base = (typeof location !== 'undefined' && location.protocol === 'file:')
      ? 'https://peterkuo.github.io/ae-customs-import/'
      : `${location.origin}${location.pathname}${location.search}`;
    const url = withScenario ? `${base}${encodeScenarioHash(state)}` : base;
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: t('appTitle'), url });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    const ok = await copyText(url);
    showToast(ok ? t('shareCopied') : t('shareFailed'));
  }

  el('shareBtn')?.addEventListener('click', () => handleShare(shareIncludeScenario));
  el('share')?.addEventListener('click', () => handleShare(false));

  const helpDialog = el('helpDialog');
  el('help')?.addEventListener('click', () => {
    if (helpDialog && typeof helpDialog.showModal === 'function') helpDialog.showModal();
  });
  el('closeHelpBtn')?.addEventListener('click', () => helpDialog?.close());

  function verifyClearOwnershipAndSnapshot() {
    const liveGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
    const liveV2Res = safeGetStorageItem(STORAGE_V2_KEY);
    if (!liveGenRes.ok || !liveV2Res.ok) {
      return { ok: false, conflict: false };
    }
    const canDelete = !liveGenRes.value || (knownOptInGen !== null && liveGenRes.value === knownOptInGen);
    if (!canDelete) {
      return { ok: false, conflict: true };
    }
    if (pendingClear) {
      if (!clearedV2Known) return { ok: false, conflict: true };
      if (clearedV2DuringPendingClear && liveV2Res.value !== null) {
        return { ok: false, conflict: true };
      }
      if (!clearedV2DuringPendingClear) {
        if (!lastKnownV2Known || liveV2Res.value !== lastKnownV2Raw) {
          return { ok: false, conflict: true };
        }
      }
    } else {
      if (!lastKnownV2Known || liveV2Res.value !== lastKnownV2Raw) {
        return { ok: false, conflict: true };
      }
    }
    return { ok: true, conflict: false };
  }

  el('saveLocalBtn')?.addEventListener('click', () => {
    if (storageOptIn) {
      const check = verifyClearOwnershipAndSnapshot();
      if (check.conflict) {
        handleCrossTabRevoke();
        return;
      }
      if (!check.ok) {
        showToast(t('toastClearFailed'));
        return;
      }
      const res = clearAllAppStorage();
      if (!res.ok) {
        storageOptIn = false;
        pendingClear = true;
        clearedV2Known = true;
        clearedV2DuringPendingClear = res.clearedV2;
        cleanSnapshotState = { ...DEFAULT_STATE };
        recomputeDirtyUnsaved();
        el('saveLocalBtn')?.setAttribute('aria-pressed', 'false');
        updateStorageBanner('conflict');
        showToast(t('toastClearFailed'));
        return;
      }
      storageOptIn = false;
      knownOptInGen = null;
      lastKnownV2Known = true;
      lastKnownV2Raw = null;
      pendingClear = false;
      clearedV2Known = false;
      clearedV2DuringPendingClear = false;
      cleanSnapshotState = { ...DEFAULT_STATE };
      recomputeDirtyUnsaved();
      el('saveLocalBtn')?.setAttribute('aria-pressed', 'false');
      updateStorageBanner('none');
      showToast(t('toastSavedClear'));
      return;
    }

    // Retry pendingClear first; return immediately on success
    if (pendingClear) {
      const check = verifyClearOwnershipAndSnapshot();
      if (check.conflict) {
        handleCrossTabRevoke();
        return;
      }
      if (!check.ok) {
        showToast(t('toastClearFailed'));
        return;
      }
      const res = clearAllAppStorage();
      if (!res.ok) {
        clearedV2Known = true;
        clearedV2DuringPendingClear = res.clearedV2;
        showToast(t('toastClearFailed'));
        return;
      }
      pendingClear = false;
      clearedV2Known = false;
      clearedV2DuringPendingClear = false;
      knownOptInGen = null;
      lastKnownV2Known = true;
      lastKnownV2Raw = null;
      cleanSnapshotState = { ...DEFAULT_STATE };
      recomputeDirtyUnsaved();
      updateStorageBanner('none');
      showToast(t('toastSavedClear'));
      return;
    }

    const fresh = ensureFreshValidResult();
    if (!fresh || !isValidWritableState()) {
      showToast(t('errInvalidInput'));
      return;
    }

    const liveOptRes = safeGetStorageItem(OPTIN_KEY);
    const liveGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
    const liveV2Res = safeGetStorageItem(STORAGE_V2_KEY);
    if (!liveOptRes.ok || !liveGenRes.ok || !liveV2Res.ok) {
      showToast(t('toastQuotaFail'));
      return;
    }
    if (liveOptRes.value === '1' && liveGenRes.value && liveGenRes.value !== knownOptInGen) {
      handleCrossTabRevoke();
      return;
    }
    if (!lastKnownV2Known || liveV2Res.value !== lastKnownV2Raw) {
      handleCrossTabRevoke();
      return;
    }

    const isOwnedRetry = knownOptInGen !== null && liveOptRes.value === '1' && liveGenRes.value === knownOptInGen;
    if (isOwnedRetry) {
      if (!lastKnownV2Known || liveV2Res.value !== lastKnownV2Raw) {
        handleCrossTabRevoke();
        return;
      }
      const prevStateRaw = liveV2Res.value;
      const nextRaw = JSON.stringify(stateSchema.runtimeToV2(state));
      let wroteV2 = false;
      try {
        localStorage.setItem(STORAGE_V2_KEY, nextRaw);
        wroteV2 = true;
        localStorage.setItem(LANG_KEY, currentLang);
        lastKnownV2Known = true;
        lastKnownV2Raw = nextRaw;
        storageOptIn = true;
        cleanSnapshotState = { ...state };
        recomputeDirtyUnsaved();
        el('saveLocalBtn')?.setAttribute('aria-pressed', 'true');
        updateStorageBanner('none');
      } catch {
        if (wroteV2) {
          try {
            if (prevStateRaw !== null) localStorage.setItem(STORAGE_V2_KEY, prevStateRaw);
            else localStorage.removeItem(STORAGE_V2_KEY);
          } catch { /* ignore */ }
        }
        storageOptIn = false;
        recomputeDirtyUnsaved();
        el('saveLocalBtn')?.setAttribute('aria-pressed', 'false');
        showToast(t('toastQuotaFail'));
      }
      return;
    }

    // 2-phase commit with per-key pre-write snapshot + ownership-verified rollback (NEVER calls clearAllAppStorage()!)
    const prevLangRes = safeGetStorageItem(LANG_KEY);
    if (!prevLangRes.ok) {
      showToast(t('toastQuotaFail'));
      return;
    }
    const prevOptIn = liveOptRes.value;
    const prevGen = liveGenRes.value;
    const prevV2 = liveV2Res.value;
    const prevLang = prevLangRes.value;
    const nextGen = newGenToken();
    const nextRaw = JSON.stringify(stateSchema.runtimeToV2(state));
    let wroteGen = false;
    let wroteV2 = false;
    let wroteLang = false;
    let wroteOptIn = false;
    try {
      localStorage.setItem(OPTIN_GEN_KEY, nextGen);
      wroteGen = true;
      localStorage.setItem(STORAGE_V2_KEY, nextRaw);
      wroteV2 = true;
      localStorage.setItem(LANG_KEY, currentLang);
      wroteLang = true;
      localStorage.setItem(OPTIN_KEY, '1');
      wroteOptIn = true;
      lastKnownV2Known = true;
      lastKnownV2Raw = nextRaw;
      storageOptIn = true;
      knownOptInGen = nextGen;
      cleanSnapshotState = { ...state };
      recomputeDirtyUnsaved();
      el('saveLocalBtn')?.setAttribute('aria-pressed', 'true');
      updateStorageBanner('none');
    } catch {
      const rbGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
      if (wroteGen && (!rbGenRes.ok || rbGenRes.value !== nextGen)) {
        handleCrossTabRevoke();
        return;
      }
      const restoreKey = (k, writtenVal, prevVal) => {
        if (wroteGen) {
          const g = safeGetStorageItem(OPTIN_GEN_KEY);
          if (!g.ok || g.value !== nextGen) return 'conflict';
        }
        const cur = safeGetStorageItem(k);
        if (!cur.ok || cur.value !== writtenVal) return 'conflict';
        try {
          if (prevVal !== null) localStorage.setItem(k, prevVal);
          else localStorage.removeItem(k);
          return 'ok';
        } catch {
          return 'error';
        }
      };
      if (wroteOptIn && restoreKey(OPTIN_KEY, '1', prevOptIn) === 'conflict') { handleCrossTabRevoke(); return; }
      if (wroteLang && restoreKey(LANG_KEY, currentLang, prevLang) === 'conflict') { handleCrossTabRevoke(); return; }
      let v2Restored = true;
      if (wroteV2) {
        const vr = restoreKey(STORAGE_V2_KEY, nextRaw, prevV2);
        if (vr === 'conflict') { handleCrossTabRevoke(); return; }
        v2Restored = vr === 'ok';
      }
      let genRestored = true;
      if (wroteGen) {
        const gr = restoreKey(OPTIN_GEN_KEY, nextGen, prevGen);
        if (gr === 'conflict') { handleCrossTabRevoke(); return; }
        genRestored = gr === 'ok';
      }
      storageOptIn = false;
      knownOptInGen = genRestored ? prevGen : nextGen;
      if (v2Restored) {
        lastKnownV2Known = true;
        lastKnownV2Raw = prevV2;
      } else {
        lastKnownV2Known = false;
        lastKnownV2Raw = null;
      }
      recomputeDirtyUnsaved();
      el('saveLocalBtn')?.setAttribute('aria-pressed', 'false');
      showToast(t('toastQuotaFail'));
    }
  });

  el('clearSavedBtn')?.addEventListener('click', () => {
    const check = verifyClearOwnershipAndSnapshot();
    if (check.conflict) {
      handleCrossTabRevoke();
      return;
    }
    if (!check.ok) {
      showToast(t('toastClearFailed'));
      return;
    }
    const res = clearAllAppStorage();
    if (!res.ok) {
      pendingClear = true;
      clearedV2Known = true;
      clearedV2DuringPendingClear = res.clearedV2;
      showToast(t('toastClearFailed'));
      return;
    }
    const wasCorrupt = storageCorruptError;
    storageOptIn = false;
    knownOptInGen = null;
    lastKnownV2Known = true;
    lastKnownV2Raw = null;
    pendingClear = false;
    clearedV2Known = false;
    clearedV2DuringPendingClear = false;
    storageCorruptError = false;
    corruptSeenGen = null;
    corruptSeenRawKnown = false;
    corruptSeenRaw = null;
    cleanSnapshotState = { ...DEFAULT_STATE };
    recomputeDirtyUnsaved();
    el('saveLocalBtn')?.setAttribute('aria-pressed', 'false');
    updateStorageBanner('none');
    if (wasCorrupt) render();
    showToast(t('toastSavedClear'));
  });

  el('recoverStorageBtn')?.addEventListener('click', () => {
    if (storageBannerMode === 'conflict') {
      updateStorageBanner('none');
      return;
    }
    const liveGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
    const liveV2Res = safeGetStorageItem(STORAGE_V2_KEY);
    if (!liveGenRes.ok || !liveV2Res.ok) {
      showToast(t('toastClearFailed'));
      return;
    }
    if (!corruptSeenRawKnown || liveV2Res.value !== corruptSeenRaw) {
      storageCorruptError = false;
      corruptSeenGen = null;
      corruptSeenRawKnown = false;
      corruptSeenRaw = null;
      handleCrossTabRevoke();
      render();
      return;
    }
    const canDelete = !liveGenRes.value || (corruptSeenGen !== null && liveGenRes.value === corruptSeenGen);
    if (canDelete) {
      const res = clearAllAppStorage();
      if (!res.ok) {
        pendingClear = true;
        clearedV2Known = true;
        clearedV2DuringPendingClear = res.clearedV2;
        showToast(t('toastClearFailed'));
        return;
      }
    }
    storageCorruptError = false;
    corruptSeenGen = null;
    corruptSeenRawKnown = false;
    corruptSeenRaw = null;
    storageOptIn = false;
    knownOptInGen = null;
    lastKnownV2Known = true;
    lastKnownV2Raw = null;
    pendingClear = false;
    clearedV2Known = false;
    clearedV2DuringPendingClear = false;
    cleanSnapshotState = { ...DEFAULT_STATE };
    recomputeDirtyUnsaved();
    updateStorageBanner('none');
    if (el('hsQuickIn')) el('hsQuickIn').value = 'custom';
    render();
  });

  window.addEventListener('storage', e => {
    if (!e.key || e.key === OPTIN_KEY || e.key === OPTIN_GEN_KEY || e.key === STORAGE_V2_KEY) {
      const liveOptRes = safeGetStorageItem(OPTIN_KEY);
      const liveGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
      const liveV2Res = safeGetStorageItem(STORAGE_V2_KEY);
      if (storageOptIn) {
        const genMismatch = !liveOptRes.ok || !liveGenRes.ok || liveOptRes.value !== '1' || liveGenRes.value !== knownOptInGen;
        const v2Mismatch = !liveV2Res.ok || !lastKnownV2Known || liveV2Res.value !== lastKnownV2Raw;
        if (genMismatch || v2Mismatch) {
          handleCrossTabRevoke();
        }
      }
    }
  });

  window.addEventListener('beforeprint', () => {
    printDetailsState = [];
    for (const d of document.querySelectorAll('details.sub-section')) {
      printDetailsState.push([d, Boolean(d.open)]);
      d.open = true;
    }
    render();
  });
  window.addEventListener('afterprint', () => {
    if (Array.isArray(printDetailsState)) {
      for (const [d, wasOpen] of printDetailsState) d.open = wasOpen;
      printDetailsState = null;
    }
  });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') render();
  });
  window.addEventListener('focus', () => render());

  // Live Asia/Dubai 60s date rollover watcher (pagehide / pageshow)
  function startDateRolloverWatcher() {
    clearInterval(midnightTimer);
    midnightTimer = setInterval(() => {
      const today = todayEvaluationDate();
      if (lastEvaluatedDate && today !== lastEvaluatedDate) {
        render();
      }
    }, 60000);
  }
  startDateRolloverWatcher();
  window.addEventListener('pagehide', () => {
    clearInterval(midnightTimer);
    midnightTimer = null;
  });
  window.addEventListener('pageshow', () => {
    startDateRolloverWatcher();
    const today = todayEvaluationDate();
    if (lastEvaluatedDate && today !== lastEvaluatedDate) {
      render();
    }
  });

  // Hashchange: valid clears history; invalid shows DEFAULT_STATE retracted; clearing back to "" restores valid state & renders!
  window.addEventListener('hashchange', () => {
    const h = parseScenarioHashStatus(location.hash);
    if (h.status === 'invalid') {
      activeHashError = h.reason || 'invalid-hash';
      drafts = {};
      editingDomId = null;
      state = { ...DEFAULT_STATE };
      clearAllHistory(state);
    } else if (h.status === 'valid' && h.state) {
      activeHashError = null;
      drafts = {};
      editingDomId = null;
      state = { ...h.state };
      clearAllHistory(state);
    } else {
      activeHashError = null;
      drafts = {};
      editingDomId = null;
      state = { ...cleanSnapshotState };
      clearAllHistory(state);
    }
    if (el('hsQuickIn')) el('hsQuickIn').value = 'custom';
    render();
  });

  if (el('version') && typeof RELEASE !== 'undefined') {
    el('version').textContent = RELEASE;
  }
  applyLocaleTexts();
  render();
}

if (isNodeCjs) {
  module.exports = calcMod;
}
})();

;(() => {
  const b = typeof document !== 'undefined' && document.getElementById('helpShareApp');
  if (!b || b.dataset.boundShareApp) return;
  b.dataset.boundShareApp = '1';
  b.addEventListener('click', async () => {
    const u = (location.protocol === 'http:' || location.protocol === 'https:') ? (location.origin + location.pathname) : location.href;
    const title = document.title || '';
    try {
      if (navigator.share) { await navigator.share({ title, url: u }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(u); } catch { window.prompt('URL', u); }
  });
})();

/* taione-share-result-v1 */
;(function () {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  function getFields() {
    var form = document.querySelector('main form') || document.querySelector('form') || document.querySelector('main') || document.body;
    if (!form) return [];
    var out = [];
    var nodes = form.querySelectorAll('input, select');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (!el.id || el.id === 'langSelect' || el.id === 'manualCopyArea' || el.id === 'manualCopyInput') continue;
      if (el.type === 'hidden' || el.type === 'file' || el.type === 'button' || el.type === 'submit' || el.type === 'reset') continue;
      out.push(el);
    }
    return out;
  }
  function encodeState() {
    var fields = getFields();
    var obj = {};
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (el.type === 'checkbox') obj[el.id] = el.checked ? 1 : 0;
      else if (el.type === 'radio') { if (el.checked) obj[el.id] = 1; }
      else if (el.value !== '') obj[el.id] = el.value;
    }
    try { return encodeURIComponent(JSON.stringify(obj)); } catch (_) { return ''; }
  }
  function applyHashState() {
    var h = location.hash || '';
    if (h.indexOf('#s=') !== 0) return;
    var raw = h.slice(3);
    if (!raw || raw.length > 4096) return;
    var data;
    try { data = JSON.parse(decodeURIComponent(raw)); } catch (_) { return; }
    if (!data || typeof data !== 'object' || Array.isArray(data)) return;
    var fields = getFields();
    var changed = false;
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (!Object.prototype.hasOwnProperty.call(data, el.id)) continue;
      var val = data[el.id];
      if (el.type === 'checkbox') {
        el.checked = Boolean(val);
        el.dispatchEvent(new Event('change', { bubbles: true }));
        changed = true;
      } else if (el.type === 'radio') {
        if (val) { el.checked = true; el.dispatchEvent(new Event('change', { bubbles: true })); changed = true; }
      } else if (typeof val === 'string' || typeof val === 'number') {
        el.value = String(val);
        el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
        changed = true;
      }
    }
    if (changed && typeof window.recalc === 'function') { try { window.recalc(); } catch (_) {} }
  }
  function buildSummary() {
    var lines = [document.title || 'TaiOne'];
    for (var i = 0; i < 4; i++) {
      var v = document.getElementById('kpi' + i + 'Val');
      if (!v) continue;
      var txt = (v.textContent || '').trim();
      if (!txt || txt === '—' || txt === '-') continue;
      var card = v.closest('.kpi, .kpi-card, .metric, div');
      var lblEl = card ? card.querySelector('.kpi-label, .label, dt, small, span') : null;
      var lbl = lblEl && lblEl !== v ? (lblEl.textContent || '').trim() : '';
      lines.push(lbl ? (lbl + ': ' + txt) : txt);
    }
    if (lines.length === 1) {
      var dts = document.querySelectorAll('main dt');
      for (var j = 0; j < Math.min(4, dts.length); j++) {
        var dd = dts[j].nextElementSibling;
        if (dd && dd.tagName === 'DD' && (dd.textContent || '').trim() && (dd.textContent || '').trim() !== '—') {
          lines.push((dts[j].textContent || '').trim() + ': ' + (dd.textContent || '').trim());
        }
      }
    }
    var isHttp = /^https?:$/.test(location.protocol);
    var url = '';
    if (isHttp) {
      var enc = encodeState();
      url = location.origin + location.pathname + (location.search || '') + (enc ? '#s=' + enc : '');
      lines.push(url);
    }
    return { title: document.title || 'TaiOne', text: lines.join('\n'), url: url };
  }
  function getMsg(key, fallback) {
    var lang = document.documentElement.lang || 'en';
    var M = (typeof messages === 'object' && messages) ? messages : (window.messages || null);
    if (M) {
      var d = M[lang] || M[lang.split('-')[0]] || M.en;
      if (d && d[key]) return d[key];
    }
    return fallback;
  }
  function initShareResult() {
    applyHashState();
    var btn = document.getElementById('shareResultBtn');
    if (!btn) return;
    var copyBtn = document.getElementById('copyBtn');
    if (copyBtn && typeof MutationObserver !== 'undefined') {
      btn.disabled = !!copyBtn.disabled;
      new MutationObserver(function () { btn.disabled = !!copyBtn.disabled; })
        .observe(copyBtn, { attributes: true, attributeFilter: ['disabled'] });
    }
    btn.addEventListener('click', function () {
      var payload = buildSummary();
      if (navigator.share) {
        var shareData = payload.url ? { title: payload.title, text: payload.text, url: payload.url } : { title: payload.title, text: payload.text };
        navigator.share(shareData).catch(function (err) {
          if (err && err.name === 'AbortError') return;
          fallbackCopy(payload.text, btn);
        });
        return;
      }
      fallbackCopy(payload.text, btn);
    });
  }
  function fallbackCopy(text, btn) {
    var orig = btn.textContent;
    var okMsg = getMsg('shareCopied', 'Copied');
    var showOk = function () {
      btn.textContent = okMsg;
      setTimeout(function () { btn.textContent = getMsg('shareResult', orig); }, 1800);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(showOk).catch(function () { showManual(text); });
    } else {
      showManual(text);
    }
  }
  function showManual(text) {
    var box = document.getElementById('manualCopyBox');
    var area = document.getElementById('manualCopyArea') || document.getElementById('manualCopyInput');
    if (box && area) {
      area.value = text;
      box.hidden = false;
      area.focus();
      area.select();
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(initShareResult, 0); });
  else setTimeout(initShareResult, 0);
})();
