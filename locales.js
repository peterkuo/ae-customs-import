'use strict';

const messages = {
  en: {
    appTitle: 'UAE Customs Duty & 5% VAT',
    regionBadge: 'AE · 2026 ICP / Dubai',
    langToggleLabel: 'عربي',
    ariaLangToggle: 'Switch language to Arabic (العربية)',
    ariaUndo: 'Undo',
    ariaRedo: 'Redo',
    ariaShare: 'Share app link',
    ariaHelp: 'Help and settings',
    ariaMobileTabs: 'Calculator sections',
    ariaPresets: 'Scenario presets',
    lawReviewText: 'Note: The 2026 UAE customs & VAT law window is due for review. Verify current notices on dubaicustoms.gov.ae, icp.gov.ae and tax.gov.ae.',
    storageRecoveryMsg: 'Saved data could not be read or came from an incompatible version. Default values are active.',
    storageConflictMsg: 'Storage changed in another tab. Local auto-save has been paused to protect your data.',
    storageRecoverBtn: 'Reset storage',
    storageDismissBtn: 'Dismiss',
    errorRecovery: 'Unexpected error. Reset inputs or reload the page.',
    reset: 'Reset',
    tabResult: 'Result',
    tabInput: 'Inputs',
    tabDetail: 'Details',
    heroLabel: 'Total Government Import Charges (2026)',
    statusDeMinimisVat: 'Duty Exempt · 5% VAT Applies',
    statusZeroDutyVat: '0% HS Duty · 5% VAT Applies',
    statusDutiable: 'Dutiable · Duty + 5% VAT',
    statusInvalid: 'Check Input',
    barCifLabel: 'CIF Value (AED)',
    barDutyLabel: 'Customs Duty',
    barVatLabel: 'Import VAT (5%)',
    barLandedLabel: 'Landed Cost',
    kpiDutyLabel: 'Customs Duty',
    kpiVatLabel: 'UAE Import VAT (5%)',
    kpiFeesLabel: 'Statutory Customs Fees',
    kpiLandedLabel: 'Total Landed Cost',
    copySummary: 'Copy summary',
    exportCsv: 'Export CSV',
    printBtn: 'Print A4',
    shareBtn: 'Share',
    shareIncludeLabel: 'Include scenario',
    compareTitle: 'UAE 2026 Customs, VAT & Fee Breakdown',
    traceLabel: 'Active rule',
    rowCifLabel: 'Customs Value (CIF in AED)',
    rowThresholdLabel: 'Active De Minimis Threshold',
    rowVatBaseLabel: 'Import VAT Base (CIF + Duty)',
    rowDeclFeeLabel: 'Declaration / Courier Service Fee',
    rowKiFeeLabel: 'Dubai Knowledge & Innovation Dirham',
    rowCarrierFeeLabel: 'Optional Private Courier Handling',
    inputsTitle: 'Parcel Value, Tariff & UAE Customs Fees',
    presetDeMinimis: 'AED 1,000 Exempt',
    presetDutiable: 'AED 2,000 (5%+5%)',
    presetSmartphone: 'Smartphone 0%',
    presetUsd300: 'USD 300 (3.6725)',
    currencyLabel: 'Input Currency',
    currencyAedOpt: 'AED — UAE Dirham (د.إ)',
    currencyUsdOpt: 'USD — US Dollar (CBUAE peg 3.6725)',
    currencyCustomOpt: 'Custom Currency (enter FX to AED)',
    fxRateLabel: 'FX Rate to AED (1 unit = AED)',
    fxRateHint: 'Official CBUAE peg: 1 USD = 3.6725 AED. Ignored when currency is AED.',
    goodsValueLabel: 'Goods Value (FOB)',
    freightLabel: 'International Freight / Shipping',
    insuranceLabel: 'Insurance',
    regimeLabel: 'De Minimis Customs Duty Regime (2026)',
    regimeCurrentOpt: 'AED 1,000 — Dubai E-Commerce (Notice 16/2026, eff. 2026-08-03)',
    regimeLegacyOpt: 'AED 300 — Notice 05/2022 Courier / Pre-Aug 2026 E-Commerce',
    regimeHint: 'De minimis exempts Customs Duty ONLY. 5% UAE Import VAT still applies on low-value parcels.',
    hsQuickLabel: 'HS Tariff Quick Preset (sets Duty %)',
    hsGeneralOpt: 'General Goods / Apparel / Electronics — 5%',
    hsSmartphoneOpt: 'Smartphones (HS 851713000000) — 0% Duty',
    hsBooksOpt: 'Printed Books & Dictionaries (Ch. 49) — 0% Duty',
    hsGccOriginOpt: 'GCC-Origin Goods (with valid CoO) — 0% Duty',
    hsCustomOpt: 'Custom Duty Rate (manual %)',
    dutyRateLabel: 'Customs Duty Rate (%, 0–50%)',
    feesSectionTitle: 'UAE Customs Fees & Optional Courier Handling',
    feeModeLabel: 'Statutory Customs Service Fee Schedule',
    feeN05Opt: 'Dubai Courier Tiered (Notice 05/2022 Art. 5, ≤70 kg: ≤3k AED 0 / ≤15k AED 10 per service)',
    feeNoneOpt: 'None — Pure Duty & VAT Estimate (AED 0)',
    feePostalOpt: 'Postal Parcel Declaration (Cabinet Res. 45/2009 — AED 30)',
    feeCourierDutOpt: 'Courier Dutiable Declaration (Cabinet Res. 45/2009 — AED 40)',
    feeCourierExOpt: 'Courier Exempt Declaration (Cabinet Res. 45/2009 — AED 50)',
    feeStdImportOpt: 'Standard Import Declaration (Cabinet Res. 45/2009 — AED 70)',
    dubaiKiLabel: 'Port of Entry (Dubai Knowledge & Innovation Dirham)',
    dubaiKiYesOpt: 'Dubai Customs (+AED 20 K&I when statutory fee ≥ AED 50)',
    dubaiKiNoOpt: 'Other Emirate / Non-Dubai (AED 0 K&I surcharge)',
    carrierFeeLabel: 'Optional Private Courier Handling Fee (AED)',
    carrierFeeHint: 'Private disbursement/brokerage fee (DHL/FedEx/Aramex); shown separately from government charges.',
    policyNoticeDeMinimis: 'Customs Duty is AED 0.00 under the selected de minimis threshold, but UAE 5% Import VAT still applies to unaccompanied personal parcels. Excludes tobacco, vapes, alcohol, energy & sweetened drinks.',
    policyNoticeZeroDuty: '0% Customs Duty applies (e.g. Smartphones HS 851713000000, printed books, or valid GCC CoO), while 5% UAE Import VAT still applies on CIF. Essential medicines may have 0% VAT exceptions (out of scope).',
    policyNoticeDutiable: 'Parcel exceeds the de minimis cliff: full CIF is dutiable, and 5% Import VAT cascades on (CIF + Customs Duty) under Federal Decree-Law No. 8 of 2017 Art. 35(1). Excludes excise/restricted goods.',
    helpTitle: 'Help, Official Sources & Local Storage',
    closeBtn: 'Close',
    saveLocalLabel: 'Save inputs in this browser',
    clearSavedBtn: 'Clear saved data',
    sourcesTitle: 'Official 2026 UAE Primary Sources',
    sourcesBody: 'Federal Decree No. 15 of 2022 (GCC Common Customs Law) & Cabinet Resolution No. 119 of 2024 (Integrated Tariff, Smartphones HS 851713000000 = 0%); Dubai Customs Notice No. 16/2026 (eff. 2026-08-03, AED 1,000 e-commerce de minimis) & Notice No. 05/2022 (AED 300 baseline & Art. 5 courier fee tiers for parcels ≤70 kg, AED 10/service for AED 3,000.01–15,000.00); Federal Decree-Law No. 8 of 2017 on VAT (Art. 3, 35(1), 49) & Cabinet Decision No. 52 of 2017 (Art. 47(2), 50); Cabinet Resolution No. 45 of 2009; Dubai Law No. 1 & 2 of 2018 (AED 20 K&I on fees ≥ AED 50); CBUAE peg 1 USD = 3.6725 AED. Per-stage fils half-up rounding is an estimator convention.',
    updates: 'Updates & Offline Copy',
    updateBtn: 'Check for update',
    browserUpdates: 'This web app caches updates automatically for offline use.',
    offlineLink: 'Download offline HTML',
    downloadHelp: 'Single-file offline copy with SHA-256 CSP (no internet needed).',
    pastVersionsSummary: 'Past versions',
    fixedVersion: 'Offline single-file copy — no internet connection required.',
    checking: 'Checking for updates…',
    latest: 'You already have the latest version.',
    updated: 'Updated to the latest version.',
    updateFailed: 'Update check failed. Try again when online.',
    copied: 'Summary copied to clipboard.',
    csvDownloaded: 'CSV exported.',
    shareCopied: 'Link copied to clipboard.',
    shareFailed: 'Could not copy to clipboard.',
    toastReset: 'Reset to default scenario.',
    toastSavedClear: 'Saved browser data cleared.',
    toastSaveFailed: 'Could not save to browser storage.',
    toastClearFailed: 'Could not clear browser storage.',
    toastQuotaFail: 'Browser storage unavailable or full.',
    undoBtn: 'Undo',
    errInvalidInput: 'Please enter valid non-negative numbers within allowed UAE customs limits.',
    errInvalidHash: 'Shared scenario link is invalid. Edit any field or click Reset to continue.',
    errCorruptStorage: 'Saved browser data is corrupted. Click Reset storage to recover.',
    errOutOfWindow: 'Current date is outside the verified 2026 UAE law window (2026-01-01 to 2026-12-31).',
    author: "TaiOne sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.",
    shareApp: "Share this app"
  },
  ar: {
    appTitle: 'جمارك الإمارات وضريبة القيمة المضافة 5%',
    regionBadge: 'AE · 2026 الإمارات',
    langToggleLabel: 'EN',
    ariaLangToggle: 'Switch language to English',
    ariaUndo: 'تراجع',
    ariaRedo: 'إعادة',
    ariaShare: 'مشاركة رابط التطبيق',
    ariaHelp: 'المساعدة والإعدادات',
    ariaMobileTabs: 'أقسام الحاسبة',
    ariaPresets: 'سيناريوهات جاهزة',
    lawReviewText: 'ملاحظة: نافذة قواعد الجمارك وضريبة القيمة المضافة لعام 2026 تستحق المراجعة. يرجى التحقق من أحدث الإعلانات على dubaicustoms.gov.ae وicp.gov.ae وtax.gov.ae.',
    storageRecoveryMsg: 'تعذر قراءة البيانات المحفوظة أو أنها من إصدار غير متوافق. تم تفعيل القيم الافتراضية.',
    storageConflictMsg: 'تغير التخزين في علامة تبويب أخرى. تم إيقاف الحفظ التلقائي مؤقتاً لحماية بياناتك.',
    storageRecoverBtn: 'إعادة ضبط التخزين',
    storageDismissBtn: 'إغلاق',
    errorRecovery: 'حدث خطأ غير متوقع. أعد ضبط المدخلات أو أعد تحميل الصفحة.',
    reset: 'إعادة ضبط',
    tabResult: 'النتيجة',
    tabInput: 'المدخلات',
    tabDetail: 'التفاصيل',
    heroLabel: 'إجمالي الرسوم والضرائب الحكومية (2026)',
    statusDeMinimisVat: 'معفى من الجمارك · تُطبق ضريبة 5%',
    statusZeroDutyVat: 'تعرفة 0% · تُطبق ضريبة 5%',
    statusDutiable: 'خاضع للجمارك + ضريبة 5%',
    statusInvalid: 'تحقق من المدخلات',
    barCifLabel: 'قيمة CIF (د.إ)',
    barDutyLabel: 'الرسوم الجمركية',
    barVatLabel: 'ضريبة الاستيراد 5%',
    barLandedLabel: 'التكلفة الإجمالية',
    kpiDutyLabel: 'الرسوم الجمركية',
    kpiVatLabel: 'ضريبة القيمة المضافة (5%)',
    kpiFeesLabel: 'الرسوم الجمركية الرسمية',
    kpiLandedLabel: 'التكلفة الإجمالية للوصول',
    copySummary: 'نسخ الملخص',
    exportCsv: 'تصدير CSV',
    printBtn: 'طباعة A4',
    shareBtn: 'مشاركة',
    shareIncludeLabel: 'تضمين السيناريو',
    compareTitle: 'تفصيل الجمارك والضريبة والرسوم — الإمارات 2026',
    traceLabel: 'القاعدة الفعالة',
    rowCifLabel: 'القيمة الجمركية (CIF بالدرهم)',
    rowThresholdLabel: 'حد الإعفاء الجمركي الفعال',
    rowVatBaseLabel: 'وعاء ضريبة القيمة المضافة (CIF + الجمارك)',
    rowDeclFeeLabel: 'رسم البيان الجمركي / البريد السريع',
    rowKiFeeLabel: 'درهم المعرفة والابتكار (دبي)',
    rowCarrierFeeLabel: 'رسوم التخليص الخاصة بالناقل (اختياري)',
    inputsTitle: 'قيمة الطرد والتعرفة والرسوم الجمركية',
    presetDeMinimis: 'إعفاء 1,000 د.إ',
    presetDutiable: '2,000 د.إ (5%+5%)',
    presetSmartphone: 'هاتف ذكي 0%',
    presetUsd300: '300 دولار (3.6725)',
    currencyLabel: 'عملة الإدخال',
    currencyAedOpt: 'AED — الدرهم الإماراتي (د.إ)',
    currencyUsdOpt: 'USD — الدولار الأمريكي (ربط المصرف المركزي 3.6725)',
    currencyCustomOpt: 'عملة مخصصة (أدخل سعر الصرف مقابل الدرهم)',
    fxRateLabel: 'سعر الصرف إلى الدرهم (1 وحدة = د.إ)',
    fxRateHint: 'السعر الرسمي للمصرف المركزي: 1 دولار = 3.6725 درهم. يُتجاهل عند اختيار الدرهم.',
    goodsValueLabel: 'قيمة البضاعة (FOB)',
    freightLabel: 'الشحن الدولي',
    insuranceLabel: 'التأمين',
    regimeLabel: 'نظام حد الإعفاء الجمركي (2026)',
    regimeCurrentOpt: '1,000 د.إ — التجارة الإلكترونية دبي (إعلان 16/2026 اعتباراً من 2026-08-03)',
    regimeLegacyOpt: '300 د.إ — إعلان 05/2022 للبريد السريع / قبل أغسطس 2026',
    regimeHint: 'حد الإعفاء يشمل الرسوم الجمركية فقط؛ وتبقى ضريبة القيمة المضافة 5% مطبقة على الطرود منخفضة القيمة.',
    hsQuickLabel: 'فئة التعرفة الجمركية السريعة (تضبط نسبة الجمارك)',
    hsGeneralOpt: 'بضائع عامة / ملابس / إلكترونيات عامة — 5%',
    hsSmartphoneOpt: 'هواتف ذكية (HS 851713000000) — جمارك 0%',
    hsBooksOpt: 'كتب مطبوعة وقواميس (فصل 49) — جمارك 0%',
    hsGccOriginOpt: 'بضائع منشأ دول مجلس التعاون (بشهادة منشأ) — 0%',
    hsCustomOpt: 'نسبة جمارك مخصصة (إدخال يدوي %)',
    dutyRateLabel: 'نسبة الرسوم الجمركية (%, 0–50%)',
    feesSectionTitle: 'الرسوم الجمركية الرسمية ورسوم الناقل الاختيارية',
    feeModeLabel: 'جدول رسوم الخدمة الجمركية الرسمية',
    feeN05Opt: 'شرائح البريد السريع دبي (إعلان 05/2022 مادة 5، حتى 70 كجم: ≤3 ألف 0 / ≤15 ألف 10 د.إ للخدمة)',
    feeNoneOpt: 'بدون رسوم — تقدير الجمارك والضريبة فقط (0 د.إ)',
    feePostalOpt: 'بيان طرد بريدي (قرار مجلس الوزراء 45/2009 — 30 د.إ)',
    feeCourierDutOpt: 'بيان بريد سريع خاضع للرسوم (قرار 45/2009 — 40 د.إ)',
    feeCourierExOpt: 'بيان بريد سريع معفى من الرسوم (قرار 45/2009 — 50 د.إ)',
    feeStdImportOpt: 'بيان استيراد قياسي (قرار 45/2009 — 70 د.إ)',
    dubaiKiLabel: 'منفذ الدخول (درهم المعرفة والابتكار — دبي)',
    dubaiKiYesOpt: 'جمارك دبي (+20 د.إ معرفة وابتكار عند بلوغ الرسم ≥ 50 د.إ)',
    dubaiKiNoOpt: 'إمارة أخرى / خارج دبي (0 د.إ رسم معرفة وابتكار)',
    carrierFeeLabel: 'رسوم التخليص/المناولة الخاصة بالناقل (د.إ، اختياري)',
    carrierFeeHint: 'رسوم شركات الشحن الخاصة (DHL/FedEx/Aramex) وتظهر منفصلة عن الرسوم الحكومية.',
    policyNoticeDeMinimis: 'الرسوم الجمركية 0.00 د.إ ضمن حد الإعفاء المختار، لكن ضريبة القيمة المضافة 5% تظل سارية على الطرود الشخصية غير المصحوبة. يُستثنى التبغ والسجائر الإلكترونية والكحول ومشروبات الطاقة والمشروبات المحلاة.',
    policyNoticeZeroDuty: 'تُطبق تعرفة جمركية 0% (مثل الهواتف الذكية HS 851713000000 أو الكتب المطبوعة أو منشأ الخليج بشهادة منشأ)، مع بقاء ضريبة القيمة المضافة 5% على قيمة CIF. الأدوية الأساسية قد تخضع لنسبة الصفر ضريبياً (خارج النطاق).',
    policyNoticeDutiable: 'تجاوز الطرد حد الإعفاء: تُحسب الجمارك على كامل قيمة CIF، وتُحسب ضريبة القيمة المضافة 5% على (CIF + الجمارك) وفق المادة 35(1) من المرسوم بقانون اتحادي رقم 8 لسنة 2017.',
    helpTitle: 'المساعدة والمصادر الرسمية والتخزين المحلي',
    closeBtn: 'إغلاق',
    saveLocalLabel: 'حفظ المدخلات في هذا المتصفح',
    clearSavedBtn: 'مسح البيانات المحفوظة',
    sourcesTitle: 'المصادر الرسمية الإماراتية لعام 2026',
    sourcesBody: 'المرسوم الاتحادي رقم 15 لسنة 2022 (قانون الجمارك الموحد لدول مجلس التعاون) وقرار مجلس الوزراء رقم 119 لسنة 2024 (التعرفة الجمركية المتكاملة، الهواتف الذكية HS 851713000000 = 0%)؛ إعلان جمارك دبي رقم 16/2026 (اعتباراً من 2026-08-03، إعفاء 1,000 د.إ للتجارة الإلكترونية) وإعلان رقم 05/2022 (حد 300 د.إ وشرائح رسوم المادة 5 للطرود حتى 70 كجم، 10 د.إ للخدمة الواحدة بين 3,000.01 و15,000 د.إ)؛ المرسوم بقانون اتحادي رقم 8 لسنة 2017 (ضريبة القيمة المضافة) وقرار مجلس الوزراء رقم 52 لسنة 2017؛ قرار مجلس الوزراء رقم 45 لسنة 2009؛ قانونا دبي رقم 1 و2 لسنة 2018 (درهم المعرفة والابتكار 20 د.إ عند ≥ 50 د.إ)؛ ربط المصرف المركزي 1 دولار = 3.6725 د.إ. التقريب لأقرب فلس في كل مرحلة هو عرف تقديري.',
    updates: 'التحديثات والنسخة غير المتصلة',
    updateBtn: 'التحقق من التحديثات',
    browserUpdates: 'يحفظ هذا التطبيق التحديثات تلقائياً للعمل دون اتصال بالإنترنت.',
    offlineLink: 'تنزيل نسخة HTML دون اتصال',
    downloadHelp: 'ملف واحد يعمل دون إنترنت مع سياسة أمان SHA-256 CSP.',
    pastVersionsSummary: 'الإصدارات السابقة',
    fixedVersion: 'نسخة ملف واحد دون اتصال — لا حاجة للإنترنت.',
    checking: 'جارٍ التحقق من التحديثات…',
    latest: 'لديك أحدث إصدار بالفعل.',
    updated: 'تم التحديث إلى أحدث إصدار.',
    updateFailed: 'تعذر التحقق من التحديثات. حاول لاحقاً عند توفر الإنترنت.',
    copied: 'تم نسخ الملخص.',
    csvDownloaded: 'تم تصدير ملف CSV.',
    shareCopied: 'تم نسخ الرابط.',
    shareFailed: 'تعذر النسخ إلى الحافظة.',
    toastReset: 'تمت إعادة الضبط للسيناريو الافتراضي.',
    toastSavedClear: 'تم مسح البيانات المحفوظة.',
    toastSaveFailed: 'تعذر الحفظ في تخزين المتصفح.',
    toastClearFailed: 'تعذر مسح تخزين المتصفح.',
    toastQuotaFail: 'تخزين المتصفح غير متاح أو ممتلئ.',
    undoBtn: 'تراجع',
    errInvalidInput: 'يرجى إدخال أرقام صحيحة غير سالبة ضمن الحدود المسموح بها.',
    errInvalidHash: 'رابط السيناريو المشترك غير صالح. عدّل أي حقل أو اضغط إعادة ضبط للمتابعة.',
    errCorruptStorage: 'البيانات المحفوظة تالفة. اضغط إعادة ضبط التخزين للاستعادة.',
    errOutOfWindow: 'التاريخ الحالي خارج نافذة قانون الإمارات 2026 المعتمدة (2026-01-01 إلى 2026-12-31).',
    author: "يُشبه نطق TaiOne اسم تايوان. إذا أعجبتك هذه الأدوات الصغيرة، فأتمنى أن تحبّ تايوان أكثر قليلًا أيضًا.",
    shareApp: "شارك هذا التطبيق"
  }
};

function matchLanguage(tag) {
  if (!tag || typeof tag !== 'string') return null;
  const lower = tag.trim().toLowerCase();
  if (lower === 'ar' || lower.startsWith('ar-')) return 'ar';
  if (lower === 'en' || lower.startsWith('en-')) return 'en';
  return null;
}

function detectLanguage(list) {
  const arr = Array.isArray(list) ? list : [list];
  for (const item of arr) {
    const m = matchLanguage(item);
    if (m) return m;
  }
  return 'en';
}


/* taione-brand-footer */
;(function(){
  var _b = {"en":{"author":"TaiOne sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.","moreApps":"More apps by TaiOne ↗","feedback":"Report issue / suggestion / wish"},"zh-TW":{"author":"TaiOne，諧音「臺灣」。希望你喜歡這些小工具，也因此多喜歡臺灣一點。","moreApps":"查看 TaiOne 的其他應用程式 ↗","feedback":"回報問題／建議／敲碗"},"zh-CN":{"author":"TaiOne，谐音“台湾”。希望你喜欢这些小工具，也因此多喜欢台湾一点。","moreApps":"查看 TaiOne 的其他应用 ↗","feedback":"反馈问题／建议／许愿"},"ja":{"author":"TaiOne は「台湾」と響きが似ています。この小さなツールを気に入って、台湾のことも少し好きになってくれたらうれしいです。","moreApps":"TaiOne の他のアプリを見る ↗","feedback":"不具合報告・ご提案・リクエスト"},"ko":{"author":"TaiOne은 대만의 영어 이름인 Taiwan과 발음이 비슷해요. 이 작은 도구들이 마음에 드셨다면 대만도 조금 더 좋아해 주시면 좋겠어요.","moreApps":"TaiOne의 다른 앱 보기 ↗","feedback":"문제 신고 / 제안 / 새 앱 요청"},"es":{"author":"TaiOne suena a Taiwán. Si te gustan estas pequeñas herramientas, espero que también le tomes un poco más de cariño a Taiwán.","moreApps":"Más apps de TaiOne ↗","feedback":"Reportar problema / sugerencia / idea"},"pt":{"author":"TaiOne soa como Taiwan. Se você gostar destas pequenas ferramentas, espero que goste um pouquinho mais de Taiwan também.","moreApps":"Mais apps de TaiOne ↗","feedback":"Relatar problema / sugestão / ideia"},"fr":{"author":"TaiOne se prononce presque comme Taïwan. Si ces petits outils vous plaisent, j’espère qu’ils vous feront aimer Taïwan un peu plus.","moreApps":"Plus d’apps de TaiOne ↗","feedback":"Signaler un bug / suggestion / idée"},"de":{"author":"TaiOne klingt wie Taiwan. Wenn dir diese kleinen Helfer gefallen, hoffe ich, dass dir auch Taiwan ein wenig mehr ans Herz wächst.","moreApps":"Weitere Apps von TaiOne ↗","feedback":"Problem melden / Vorschlag / Wunsch"},"it":{"author":"TaiOne suona come Taiwan. Se questi piccoli strumenti ti piacciono, spero che ti facciano amare un po’ di più anche Taiwan.","moreApps":"Altre app di TaiOne ↗","feedback":"Segnala problema / suggerimento / idea"},"ru":{"author":"TaiOne созвучно слову «Тайвань». Надеюсь, если вам понравятся эти маленькие инструменты, Тайвань тоже станет вам чуточку ближе.","moreApps":"Другие приложения TaiOne ↗","feedback":"Сообщить о проблеме / идея / пожелание"},"tr":{"author":"TaiOne, Tayvan gibi okunuyor. Umarım bu küçük araçları beğenir ve Tayvan’ı da biraz daha seversiniz.","moreApps":"TaiOne’un diğer uygulamaları ↗","feedback":"Sorun bildir / öneri / yeni uygulama isteği"},"ar":{"author":"يُشبه نطق TaiOne اسم تايوان. إذا أعجبتك هذه الأدوات الصغيرة، فأتمنى أن تحبّ تايوان أكثر قليلًا أيضًا.","moreApps":"المزيد من تطبيقات TaiOne ↗","feedback":"الإبلاغ عن مشكلة / اقتراح / أمنية"},"hi":{"author":"TaiOne सुनने में ताइवान जैसा लगता है। उम्मीद है कि अगर आपको ये छोटे-छोटे टूल पसंद आएँ, तो ताइवान भी थोड़ा और प्यारा लगेगा।","moreApps":"TaiOne के अन्य ऐप ↗","feedback":"समस्या रिपोर्ट / सुझाव / नए ऐप का अनुरोध"},"bn":{"author":"TaiOne নামটি শুনতে তাইওয়ানের মতো। আশা করি এই ছোট ছোট টুলগুলো আপনার ভালো লাগলে তাইওয়ানকেও আরেকটু বেশি ভালো লাগবে।","moreApps":"TaiOne-এর অন্যান্য অ্যাপ ↗","feedback":"সমস্যা জানান / পরামর্শ / নতুন অ্যাপের অনুরোধ"},"id":{"author":"TaiOne terdengar seperti Taiwan. Jika Anda menyukai alat-alat kecil ini, semoga Anda juga makin menyukai Taiwan.","moreApps":"Aplikasi TaiOne lainnya ↗","feedback":"Laporkan masalah / saran / ide aplikasi"},"vi":{"author":"TaiOne nghe gần giống Taiwan, tên tiếng Anh của Đài Loan. Nếu bạn thích những công cụ nhỏ này, hy vọng bạn cũng sẽ yêu Đài Loan thêm một chút.","moreApps":"Ứng dụng khác của TaiOne ↗","feedback":"Báo lỗi / góp ý / đề xuất ứng dụng"},"th":{"author":"TaiOne ออกเสียงคล้ายกับคำว่าไต้หวัน ถ้าคุณชอบเครื่องมือเล็ก ๆ เหล่านี้ ก็หวังว่าคุณจะชอบไต้หวันมากขึ้นอีกนิดด้วย","moreApps":"แอปอื่น ๆ ของ TaiOne ↗","feedback":"แจ้งปัญหา / ข้อเสนอแนะ / ขอแอปใหม่"}};
  if (typeof messages === 'object' && messages) {
    for (var _k in messages) {
      if (!Object.prototype.hasOwnProperty.call(messages, _k)) continue;
      var _src = _b[_k] || _b[_k.split('-')[0]] || _b.en;
      var _o = messages[_k];
      if (!_o || typeof _o !== 'object') continue;
      var _add = {};
      if (!_o.author) _add.author = _src.author;
      if (!_o.moreApps) _add.moreApps = _src.moreApps;
      if (!_o.feedback) _add.feedback = _src.feedback;
      if (Object.keys(_add).length) {
        if (Object.isExtensible(_o)) Object.assign(_o, _add);
        else if (Object.isExtensible(messages)) messages[_k] = Object.freeze(Object.assign({}, _o, _add));
      }
    }
  }
})();


/* taione-share-result-i18n */
;(function(){
  var _sr = {"en":{"shareResult":"Share Result","shareCopied":"Result & link copied"},"zh-TW":{"shareResult":"分享結果","shareCopied":"已複製試算結果與連結"},"zh-HK":{"shareResult":"分享結果","shareCopied":"已複製試算結果與連結"},"zh-CN":{"shareResult":"分享结果","shareCopied":"已复制试算结果与链接"},"ja":{"shareResult":"結果を共有","shareCopied":"試算結果とリンクをコピーしました"},"ko":{"shareResult":"결과 공유","shareCopied":"계산 결과와 링크를 복사했습니다"},"de":{"shareResult":"Ergebnis teilen","shareCopied":"Ergebnis & Link kopiert"},"fr":{"shareResult":"Partager le résultat","shareCopied":"Résultat et lien copiés"},"es":{"shareResult":"Compartir resultado","shareCopied":"Resultado y enlace copiados"},"pt":{"shareResult":"Compartilhar resultado","shareCopied":"Resultado e link copiados"},"it":{"shareResult":"Condividi risultato","shareCopied":"Risultato e link copiati"},"nl":{"shareResult":"Resultaat delen","shareCopied":"Resultaat en link gekopieerd"},"sv":{"shareResult":"Dela resultat","shareCopied":"Resultat och länk kopierade"},"da":{"shareResult":"Del resultat","shareCopied":"Resultat og link kopieret"},"nb":{"shareResult":"Del resultat","shareCopied":"Resultat og lenke kopiert"},"no":{"shareResult":"Del resultat","shareCopied":"Resultat og lenke kopiert"},"pl":{"shareResult":"Udostępnij wynik","shareCopied":"Skopiowano wynik i link"},"ar":{"shareResult":"مشاركة النتيجة","shareCopied":"تم نسخ النتيجة والرابط"},"hi":{"shareResult":"परिणाम साझा करें","shareCopied":"परिणाम और लिंक कॉपी किए गए"},"id":{"shareResult":"Bagikan Hasil","shareCopied":"Hasil & tautan disalin"},"ms":{"shareResult":"Kongsi Hasil","shareCopied":"Hasil & pautan disalin"},"th":{"shareResult":"แชร์ผลลัพธ์","shareCopied":"คัดลอกผลลัพธ์และลิงก์แล้ว"},"vi":{"shareResult":"Chia sẻ kết quả","shareCopied":"Đã sao chép kết quả và liên kết"},"fil":{"shareResult":"Ibahagi ang Resulta","shareCopied":"Nakopya ang resulta at link"},"ru":{"shareResult":"Поделиться","shareCopied":"Результат и ссылка скопированы"},"tr":{"shareResult":"Sonucu Paylaş","shareCopied":"Sonuç ve bağlantı kopyalandı"},"bn":{"shareResult":"ফলাফল শেয়ার করুন","shareCopied":"ফলাফল ও লিঙ্ক কপি হয়েছে"}};
  if (typeof messages === 'object' && messages) {
    for (var _k in messages) {
      if (!Object.prototype.hasOwnProperty.call(messages, _k)) continue;
      var _src = _sr[_k] || _sr[_k.split('-')[0]] || _sr.en;
      var _o = messages[_k];
      if (!_o || typeof _o !== 'object') continue;
      var _add = {};
      if (!_o.shareResult) _add.shareResult = _src.shareResult;
      if (!_o.shareCopied) _add.shareCopied = _src.shareCopied;
      if (Object.keys(_add).length) {
        if (Object.isExtensible(_o)) Object.assign(_o, _add);
        else if (Object.isExtensible(messages)) messages[_k] = Object.freeze(Object.assign({}, _o, _add));
      }
    }
  }
})();
if (typeof module !== 'undefined') {
  module.exports = { messages, matchLanguage, detectLanguage };
}
