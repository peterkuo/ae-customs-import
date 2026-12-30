# LAW-SPEC — `ae-customs-import` (`UAE` `2026`)

> **Truth-First Constitution (R274 r3 #3431 生效)**：
> 1. **沒有經過查核的真實知識規格，不開發。**（寫任何 `descriptor.json`、`calc.js`、`app.js` 或 Oracle 之前，必須先完成本文件並通過 R0 獨立雙核。）
> 2. **沒有確認真實依據的變動，不修改既有計算規則。**（凡例行巡檢或外界回報異動，必先走「變更核實閘門」確認是否為已生效修法；只要確認本文件不合現況，即使舊自動化測試全綠，App 也必須連動修改。）
> 3. **Oracle 必須獨立推導自一次官方法源**，禁止從 `descriptor.json` 或程式執行結果反推標準答案。

---

## 1. Metadata & Effective Window

- **App Slug**: `ae-customs-import`
- **Primary Model / Region**: `M10` (L2) · `AE` (`timeZone`: `Asia/Dubai`, `currency`: `AED / د.إ`, `1 AED = 100 fils`)
- **Active Law Window**: `2026-01-01` to `2026-12-31` (`reviewDue`: `2026-12-31`)
  - *Statutory Reference (`2026`)*: Evaluates United Arab Emirates (UAE) personal parcel and cross-border e-commerce import **Customs Duty** (`Federal Decree No. 15 of 2022` GCC Common Customs Law & `Cabinet Resolution No. 119 of 2024` Integrated Customs Tariff Nomenclature: standard **5%** on CIF, **0%** for smartphones `HS 851713000000` / qualifying printed books / GCC-origin with CoO, or custom rate), **de minimis customs duty exemption** (**`AED 1,000` CIF** for qualifying Dubai cross-border e-commerce effective `2026-08-03` under **Dubai Customs Notice No. 16/2026**, vs. **`AED 300` CIF** under pre-`2026-08-03` Dubai e-commerce `Notice No. 15/2021` and `Notice No. 05/2022` courier baseline), **5% UAE Import VAT** (`Federal Decree-Law No. 8 of 2017` `Art. 3, 35(1), 49` on `CIF + Customs Duty`, applicable even when parcel is duty-exempt), **Dubai Customs Notice No. 05/2022 Art. 5 tiered courier service fees** (`<= AED 3,000` → `AED 0`, `AED 3,000.01–15,000.00` → `AED 10`, `> AED 15,000` → `Cabinet Resolution No. 45 of 2009` prescribed fee), **Unified Customs Service Fees** (`Cabinet Resolution No. 45 of 2009`), **Dubai Knowledge & Innovation Dirham** (`AED 10 + AED 10 = AED 20` on Dubai government fees `>= AED 50` under `Dubai Law No. 1 of 2018` & `Law No. 2 of 2018`), and optional private courier handling fees.
- **R0 Status**: `R0-VERIFIED` · Checked At: `2026-12-30`
- **Rule pin**:
  - `ae-customs-import-2026` (`v2026.08.03`, in-force `2026-01-01`–`2026-12-31`, `Federal Decree No. 15 of 2022` [GCC Common Customs Law], `Cabinet Resolution No. 119 of 2024` [eff. `2025-01-01`, Integrated Customs Tariff Nomenclature], `Dubai Customs Notice No. 16/2026` [eff. `2026-08-03`], `Dubai Customs Notice No. 15/2021`, `Dubai Customs Notice No. 05/2022` `Art. 2 & Art. 5`, `Federal Decree-Law No. 8 of 2017 on VAT` `Art. 3, 35(1), 49`, `Cabinet Decision No. 52 of 2017` `Art. 47(2), 50`, `Cabinet Resolution No. 45 of 2009`, `Dubai Law No. 1 of 2018` & `Law No. 2 of 2018`, `Central Bank of the UAE USD/AED Peg 3.6725`):
    - **Transparent De Minimis Scope (`AED 1,000` Dubai E-Commerce eff. `2026-08-03` vs. `AED 300` Notice 05/2022 / Pre-Aug 2026 Baseline)**:
      - **`current_1000` (`AED 1,000.00` CIF, Default)**: Under **Dubai Customs Notice No. 16/2026** (issued `2026-07-30`, **effective `2026-08-03`**, amending `Notice No. 15/2021`), qualifying cross-border e-commerce goods imported via registered platforms in Dubai with `CIF <= AED 1,000.00` are exempt from customs duty (raised from `AED 300`). All-or-nothing cliff: at `AED 1,000.01`, the **entire** CIF value is dutiable.
      - **`legacy_300` (`AED 300.00` CIF, Selectable Baseline)**: Reflects the **`AED 300.00`** threshold under **Dubai Customs Notice No. 05/2022** (courier consignments baseline) and pre-`2026-08-03` Dubai cross-border e-commerce under **Notice No. 15/2021** (`2026-01-01`–`2026-08-02`). Users should select `AED 300` when estimating under `Notice No. 05/2022` courier baseline or pre-August 2026 e-commerce rules.
    - **5% UAE Import VAT Applies Regardless of Customs Duty De Minimis**:
      - Under **Federal Decree-Law No. 8 of 2017 on VAT** (`Article 3`, `Article 35(1)`, `Article 49`) and **Cabinet Decision No. 52 of 2017** (`Article 47(2)`, `Article 50`), **there is NO low-value de minimis exemption from 5% Import VAT** for unaccompanied personal courier or cross-border e-commerce parcels. (`Article 47(2)` exempts only traveler-accompanied personal effects/gifts, relocating residents' used personal/household items, and returned goods.)
      - Therefore, a parcel with `CIF <= AED 1,000.00` (or `<= AED 300.00` in `legacy_300` mode) pays **`AED 0.00` Customs Duty** but **still incurs `5%` Import VAT** on `CIF`.
      - **Cascading Import VAT Base (`Article 35(1)`)**: `Import VAT = 5% × (CIF + Customs Duty)` (+ Excise Tax where applicable; excise goods are excluded from this calculator's scope). Standard non-exempt 5% duty + 5% VAT yields an effective **10.25%** combined tax rate on CIF.
    - **GCC Common Customs Tariff (`Federal Decree No. 15 of 2022` & `Cabinet Resolution No. 119 of 2024`)**:
      - **Smartphones (`HS 851713000000`)**: **`0%` Customs Duty** per Dubai Customs Integrated Customs Tariff; **5% Import VAT still applies**.
      - **General Consumer Goods**: Standard **`5%`** MFN duty on CIF (general electronics, apparel Ch. 61–62, footwear Ch. 64, cosmetics Ch. 33, toys, watches, household items).
      - **Other `0%` Duty Categories**: Printed books & dictionaries (specific HS Ch. 49 headings — not all Ch. 49 printed matter; 5% Import VAT still applies), and GCC-origin goods accompanied by a valid **GCC Certificate of Origin** (`0%` duty; 5% Import VAT still applies). Users may also enter a custom MFN duty rate (`0%`–`50%`).
    - **Statutory Customs Service Fees (`Dubai Customs Notice No. 05/2022 Art. 5` & `Cabinet Resolution No. 45 of 2009`) + Dubai K&I Dirham**:
      - **`dubai_courier_n05` (Dubai Courier Tiered Fee under `Notice No. 05/2022 Art. 5`, Default — applies to qualifying Dubai courier parcels `<= 70 kg`, per single customs service)**:
        - `CIF <= AED 3,000.00` (`<= 300000n` fils) → **`AED 0.00`**
        - `AED 3,000.01 <= CIF <= AED 15,000.00` (`300001n..1500000n` fils) → **`AED 10.00 / service`** (`< AED 50` → `AED 0` K&I)
        - `CIF > AED 15,000.00` (`> 1500000n` fils) → prescribed fee under `Cabinet Resolution No. 45 of 2009`: **`AED 40.00`** if dutiable (`customsDutyFils > 0n`; `< AED 50` → `AED 0` K&I) or **`AED 50.00`** if duty-exempt (`customsDutyFils === 0n`; `>= AED 50` → `+ AED 20.00` Dubai K&I when `applyDubaiKiFee = '1'`).
        - *Weight & multi-service note*: Parcels exceeding **`70 kg`** or requiring multiple customs services fall outside `Notice No. 05/2022 Art. 5` preferential courier tiers and are subject to standard `Cabinet Resolution No. 45 of 2009` declarations.
      - **Separate Explicit `Cabinet Resolution No. 45 of 2009` Fee Presets** (for postal, non-Dubai, or formal declarations):
        - `none`: **`AED 0.00`** (pure tax estimate)
        - `postal_parcel`: **`AED 30.00`** (`< AED 50` → `AED 0` K&I)
        - `courier_dutiable`: **`AED 40.00`** (`< AED 50` → `AED 0` K&I)
        - `courier_exempt`: **`AED 50.00`** (`>= AED 50` → `+ AED 20.00` K&I if Dubai = `AED 70.00`)
        - `standard_import`: **`AED 70.00`** (`>= AED 50` → `+ AED 20.00` K&I if Dubai = `AED 90.00`)
      - **Dubai Knowledge & Innovation Dirham (`Dubai Law No. 1 of 2018` & `Law No. 2 of 2018`)**: Combined **`AED 20.00`** (`AED 10` Knowledge + `AED 10` Innovation) applies strictly when `applyDubaiKiFee = '1'` AND `declarationBaseFeeFils >= 5000n` (`AED 50.00`; fees `<= AED 49.99` incur `AED 0.00`).
      - Statutory sovereign declaration & K&I fees are accounted separately from the goods `CIF + Customs Duty` Import VAT base. Optional private courier brokerage/disbursement fees (`carrierHandlingAed`) are also itemized separately from government charges.
    - **Currency, CBUAE Peg & Estimator Rounding Convention**:
      - Amounts are calculated in exact **UAE Dirhams & fils** (`1 AED = 100 fils`) with default USD peg **`1 USD = 3.6725 AED`** (`Central Bank of the UAE`, user-editable).
      - **Rounding Convention (Estimator Convention)**: Per-stage half-up rounding to the nearest fils (`0.01 AED`) is adopted as a transparent **estimator convention** (no federal statutory fils-rounding rule is prescribed for individual import lines).
  - **Scope Exclusions**:
    - **Excise & Restricted Goods (Out of Scope)**: Tobacco & tobacco products (`100%` customs duty + `100%` excise tax), electronic smoking devices/vapes & nicotine liquids (`100%` excise tax), alcoholic beverages & food preparations containing alcohol (`50%` customs duty + emirate-level duties), energy drinks (`100%` excise tax), and sweetened drinks (2026 FTA tiered volumetric sugar-content excise tax model). (Note: tobacco, e-cigarettes/nicotine liquids, and alcohol are explicitly excluded from the `AED 1,000` / `AED 300` customs duty de minimis; energy and sweetened drinks are separately excluded from this calculator's scope due to federal excise tax rules.)
    - **Essential Medicines / Healthcare VAT**: Qualifying essential pharmaceuticals (HS Ch. 30, MOHAP-regulated) may qualify for **0% zero-rated VAT** under UAE VAT Law; this calculator models standard 5% Import VAT and explicitly excludes zero-rated healthcare VAT calculations.
    - **Other Out-of-Scope Items**: VAT-registered B2B Reverse Charge Mechanism (`Article 48`, TRN-linked declarations), Designated Free Zones (`Article 50`), traveler-accompanied baggage allowances (`Article 47(2)`), B2C 60-day return duty refunds under Notice No. 16/2026, MOHAP/TDRA/MOIAT import permits, domestic 5% VAT invoiced separately on private UAE courier brokerage fees, and split-shipment consolidation audits.
  - **Input Validation**: Reject negative or non-numeric monetary values (`goodsValue`, `freight`, `insurance`, `carrierHandlingAed`), non-positive FX rate (`fxRate <= 0` when currency is `USD` or `CUSTOM`), converted CIF `< AED 0.01` (`cifFils < 1n` after FX conversion), duty rate outside `0%..50%` (`0..5000` bps), invalid regime (`current_1000` | `legacy_300`), or invalid declaration fee preset. Eastern Arabic-Indic digits (`٠١٢٣٤٥٦٧٨٩`) and Arabic decimal separator (`٫`) are normalized to ASCII before strict validation.
- **Review**: Independently audited by Codex Phase R0 (`session 01a2c813-3841-7d72-a560-e1bae6e76de8`); all 3 P0, 5 P1, and 3 P2 findings resolved on `2026-12-30`.

---

## 2. Official Primary Sources（一次官方法源）

| # | Authority / Statute / Gazette | Effective Window | Status | Official URL |
|---|---|---|---|---|
| S1 | UAE Government Official Portal (`u.ae`) — **Customs Duty and Tariff** (5% standard GCC CIF customs duty, alcohol/tobacco exceptions, ICP federal customs framework) | `2026-01-01` – `2026-12-31` | `in-force` | https://u.ae/en/information-and-services/finance-and-investment/taxation/customs-duty-and-tariff |
| S2 | UAE Government Official Portal (`u.ae`) — **Value Added Tax (VAT)** (5% standard VAT rate, import VAT rules, FTA administration) | `2026-01-01` – `2026-12-31` | `in-force` | https://u.ae/en/information-and-services/finance-and-investment/taxation/valueaddedtaxvat |
| S3 | UAE Legislation Platform (`uaelegislation.gov.ae`) — **Federal Decree-Law No. (8) of 2017 on Value-Added Tax** (`Art. 3, 35(1), 49`), **Cabinet Decision No. 52 of 2017** (`Art. 47(2), 50`), **Federal Decree No. 15 of 2022** (GCC Common Customs Law), & **Cabinet Resolution No. 119 of 2024** (eff. `2025-01-01`, Integrated Customs Tariff Nomenclature) | `2018-01-01` – `2026-12-31` | `in-force` | https://uaelegislation.gov.ae/ |
| S4 | Federal Tax Authority (`tax.gov.ae`) — **UAE Tax Legislation Portal** (Consolidated VAT & Excise Tax Decree-Laws, Executive Regulations, and 2026 tiered volumetric sweetened-drink excise framework) | `2026-01-01` – `2026-12-31` | `in-force` | https://tax.gov.ae/en/legislation |
| S5 | Federal Authority for Identity, Citizenship, Customs & Port Security (`icp.gov.ae`) — **GCC Common Customs Law & Integrated Central Customs Tariff System** (12-digit HS tariff schedule, 5% MFN / 0% smartphones `851713000000` & qualifying exempt headings) | `2026-01-01` – `2026-12-31` | `in-force` | https://icp.gov.ae/ |
| S6 | Dubai Customs (`dubaicustoms.gov.ae`) — **Customs Notice No. 16/2026** (issued `2026-07-30`, eff. `2026-08-03`, news items `2194`/`2195`: raising qualifying Dubai cross-border e-commerce duty exemption from `AED 300` to `AED 1,000` CIF), **Customs Notice No. 15/2021**, **Customs Notice No. 05/2022** (`Art. 2` `AED 300` courier baseline & `Art. 5` courier service fee tiers `<= 3,000` = `AED 0`, `3,000.01–15,000` = `AED 10`, `> 15,000` = prescribed fee), & **Integrated Customs Tariff** (`HS 851713000000` Smartphones = `0%`) | `2026-08-03` – `2026-12-31` | `in-force` | https://www.dubaicustoms.gov.ae/ |
| S7 | Abu Dhabi Customs (`adcustoms.gov.ae`) — **Unified Customs Service Fees Guide** (`Cabinet Resolution No. 45 of 2009`: postal parcel `AED 30`, courier dutiable `AED 40`, courier exempt `AED 50`, standard import `AED 70`) | `2026-01-01` – `2026-12-31` | `in-force` | https://www.adcustoms.gov.ae/en/policies-and-regulations/customs-service-fees-guide |
| S8 | Dubai Legislation Portal (`dlp.dubai.gov.ae`) & Central Bank of the UAE (`centralbank.ae`) — **Dubai Law No. (1) of 2018** (Knowledge Dirham `AED 10`) & **Law No. (2) of 2018** (Innovation Dirham `AED 10` on Dubai fees `>= AED 50`); **CBUAE Official USD/AED Peg (`1 USD = 3.6725 AED`)** | `2026-01-01` – `2026-12-31` | `in-force` | https://dlp.dubai.gov.ae/ |

- Additional verified official references (direct primary documents & announcements):
  - Dubai Customs Notice No. 16/2026 Official Announcements (`AED 1,000` e-commerce threshold eff. `2026-08-03`): `https://www.dubaicustoms.gov.ae/en/NewsCenter/Pages/NewsDetail.aspx?NewsID=2194` & `https://www.dubaicustoms.gov.ae/en/NewsCenter/Pages/NewsDetail.aspx?NewsID=2195`
  - Dubai Customs Notice No. 05/2022 (`AED 300` courier baseline, `<= 70 kg` & `Art. 5` courier service fees): `https://www.dubaicustoms.gov.ae/en/PoliciesAndNotices/Notices/CN5_2022.pdf`
  - Dubai Customs Integrated Customs Tariff (`HS 851713000000` Smartphones = `0%`): `https://www.dubaicustoms.gov.ae/en/eServices/ServicesForBusinesses/CustomsTariff/Documents/IntegratedCustomsTariff.pdf`
  - FTA Consolidated VAT Legislation (`Federal Decree-Law No. 8 of 2017` & `Cabinet Decision No. 52 of 2017`): `https://tax.gov.ae/en/legislation`
  - Central Bank of the UAE (`centralbank.ae`, USD/AED fixed peg `3.6725`): `https://www.centralbank.ae/`

---

## 3. Statutory Parameters, Tables & Calculation Semantics

### 3.1 Core Statutory Parameters (`2026`)

| Parameter | `2026` Statutory Value | Exact `BigInt` Constant | Statutory Basis |
|---|---|---|---|
| **Effective Calendar Year** | `2026-01-01` to `2026-12-31` | — | S1–S8 |
| **Dubai E-Commerce De Minimis (`current_1000`)** | **`AED 1,000.00`** (`CIF <= 1,000.00` duty-exempt; `>= 1,000.01` full CIF dutiable; eff. `2026-08-03`) | `100000n` fils | S6 (`Notice No. 16/2026`, eff. `2026-08-03`) |
| **Courier / Pre-Aug 2026 De Minimis (`legacy_300`)** | **`AED 300.00`** (`Notice No. 05/2022` courier baseline & `2026-01-01`–`2026-08-02` Notice 15/2021 e-commerce) | `30000n` fils | S6 (`Notice No. 05/2022 Art. 2`, `Notice No. 15/2021`) |
| **Standard GCC Customs Duty Rate** | **`5%`** (`500` bps) on CIF | `500n / 10000n` | S1, S3 (`Cabinet Res. 119/2024`), S5 |
| **Smartphones (`HS 851713000000`) Duty Rate** | **`0%`** (`0` bps) on CIF (**5% Import VAT still applies**) | `0n / 10000n` | S5, S6 (`Integrated Customs Tariff`) |
| **UAE Import VAT Rate** | **`5%`** on `(CIF + Customs Duty)`; **applies even when duty-exempt** | `5n / 100n` | S2, S3 (`Federal Decree-Law 8/2017 Art. 3, 35(1), 49`), S4 |
| **Dubai Courier Fee (`dubai_courier_n05`)** | `<= AED 3,000` → **`AED 0`**; `3,000.01–15,000` → **`AED 10`**; `> 15,000` → **`AED 40`** (dutiable) / **`AED 50`** (exempt) | `0n` / `1000n` / `4000n` / `5000n` fils | S6 (`Notice No. 05/2022 Art. 5`), S7 |
| **Unified Customs Fees (`Cabinet Res. 45/2009`)** | Postal **`AED 30`**, Courier Dutiable **`AED 40`**, Courier Exempt **`AED 50`**, Standard Import **`AED 70`** | `3000n` / `4000n` / `5000n` / `7000n` fils | S7 (`Cabinet Resolution No. 45 of 2009`) |
| **Dubai Knowledge & Innovation Dirham** | **`AED 20.00`** (`AED 10 + AED 10`) when Dubai base fee **`>= AED 50.00`** (`<= AED 49.99` → `AED 0`) | `2000n` fils (gate `>= 5000n`) | S8 (`Dubai Law No. 1 & No. 2 of 2018`) |
| **Official USD/AED Peg (Default FX)** | **`1 USD = 3.6725 AED`** | `36725n / 10000n` | S8 (`Central Bank of the UAE`) |
| **Monetary Precision & Rounding** | **Exact Fils (`0.01 AED`), Round Half-Up** *(estimator convention)* | `(num + denom / 2n) / denom` | Estimator convention |

### 3.2 Representative HS Category Presets & Custom Rate Override

| Category Preset | Representative HS Code / Chapter | MFN Duty Rate | Notes |
|---|---|---|---|
| **General Goods / E-Commerce (`بضائع عامة`)** | Standard MFN | **`5%`** | Default GCC Common Customs Tariff rate |
| **Smartphones (`هواتف ذكية — HS 851713000000`)** | `851713000000` | **`0%`** | Verified `0%` duty in Dubai Customs Integrated Tariff; **5% Import VAT still applies** |
| **General Electronics (`إلكترونيات عامة`)** | Ch. 84 / Ch. 85 (non-ITA) | **`5%`** | Standard 5% GCC duty above de minimis (TDRA conformity may apply) |
| **Apparel & Footwear (`ملابس وأحذية`)** | Ch. 61–62 / Ch. 64 | **`5%`** | Standard 5% GCC duty above de minimis |
| **Cosmetics & Perfumes (`مستحضرات تجميل وعطور`)** | Ch. 33 | **`5%`** | Standard 5% GCC duty above de minimis (non-alcoholic) |
| **Printed Books & Dictionaries (`كتب مطبوعة وقواميس`)** | Specific Ch. 49 headings | **`0%`** | Qualifying printed books/dictionaries `0%` duty (not entire Ch. 49); **5% Import VAT still applies** |
| **GCC-Origin Goods (`بضائع منشأ دول مجلس التعاون`)** | Valid GCC CoO | **`0%`** | `0%` duty ONLY with valid GCC Certificate of Origin; **5% Import VAT still applies** |

### 3.3 Exact Formula, Calculation Order & `BigInt` Arithmetic

All currency amounts are represented as exact `BigInt` integers in **fils** (`1 AED = 100n` fils). Input values (`goodsValue`, `freight`, `insurance`, `carrierHandlingAed`) are parsed as integer minor units (`× 100n`, 2 decimal places). Exchange rate (`fxRate`) is parsed as integer ten-thousandths (`× 10000n`; `1.0000` → `10000n` for `AED`, `3.6725` → `36725n` for `USD`). Duty rate (`dutyRateBps`) is exact integer basis points (`0..5000`, where `5% = 500n`).

1. **Step 1 — Customs Value (`CIF`, AED fils, Round Half-Up estimator convention)**:
   - `rawCifInputCents = goodsInputCents + freightInputCents + insuranceInputCents`
   - `effectiveFx10k = (inputCurrency === 'AED') ? 10000n : fxRate10k`
   - `cifFils = (rawCifInputCents * effectiveFx10k + 5000n) / 10000n`
2. **Step 2 — De Minimis Customs Duty Exemption Gate**:
   - `thresholdFils = (regime === 'legacy_300') ? 30000n : 100000n`
   - `isDutyExemptByDeMinimis = (cifFils > 0n) && (cifFils <= thresholdFils)`
3. **Step 3 — Customs Duty (`AED fils`, Round Half-Up estimator convention)**:
   - If `cifFils === 0n` OR `isDutyExemptByDeMinimis` OR `dutyRateBps === 0n`: `customsDutyFils = 0n`
   - Else: `customsDutyFils = (cifFils * dutyRateBps + 5000n) / 10000n`
4. **Step 4 — UAE Import VAT (`5%`, AED fils, Round Half-Up estimator convention — No Low-Value Exemption)**:
   - `vatBaseFils = cifFils + customsDutyFils`
   - `importVatFils = (vatBaseFils * 5n + 50n) / 100n`
5. **Step 5 — Statutory Customs Service Fee & Dubai Knowledge/Innovation Dirham (`AED fils`)**:
   - If `declarationFeeMode === 'dubai_courier_n05'` (`Notice No. 05/2022 Art. 5`):
     - If `cifFils === 0n` OR `cifFils <= 300000n` (`<= AED 3,000.00`): `declarationBaseFeeFils = 0n`
     - Else if `cifFils <= 1500000n` (`AED 3,000.01–15,000.00`): `declarationBaseFeeFils = 1000n` (`AED 10.00`)
     - Else (`> AED 15,000.00`): `declarationBaseFeeFils = (customsDutyFils > 0n) ? 4000n : 5000n` (`Cabinet Res. 45/2009`: `AED 40` dutiable / `AED 50` exempt)
   - Else (`Cabinet Res. 45/2009` explicit presets):
     - `none` → `0n`, `postal_parcel` → `3000n`, `courier_dutiable` → `4000n`, `courier_exempt` → `5000n`, `standard_import` → `7000n`.
   - `knowledgeInnovationFeeFils = (applyDubaiKiFee === '1' && declarationBaseFeeFils >= 5000n) ? 2000n : 0n`
   - `totalStatutoryFeesFils = declarationBaseFeeFils + knowledgeInnovationFeeFils`
6. **Step 6 — Totals (`AED fils`)**:
   - `totalGovernmentChargesFils = customsDutyFils + importVatFils + totalStatutoryFeesFils`
   - `totalCarrierFeesFils = carrierHandlingFils`
   - `totalImportChargesFils = totalGovernmentChargesFils + totalCarrierFeesFils`
   - `totalLandedCostFils = cifFils + totalImportChargesFils`

---

## 4. Independent Ground-Truth Spot Checks（18 筆獨立手算官方算例）

> Derived directly from Section 2–3 primary statutory rules using exact `BigInt` fils half-up arithmetic:

1. **Case 1 (Dubai E-Commerce De Minimis Boundary — Exact AED 1,000.00 CIF, `current_1000`, Duty-Exempt + 5% VAT)**: `AED`, `goods = 900.00`, `freight = 100.00`, `insurance = 0.00`, `regime = current_1000`, `duty = 5%`, `fee = none`, `dubaiKi = 0`, `carrier = 0.00` → `CIF = AED 1,000.00 <= 1,000.00` → `Duty = AED 0.00`, `Import VAT = AED 50.00`, **`totalGovernmentCharges = AED 50.00`**, `totalLandedCost = AED 1,050.00`.
2. **Case 2 (1-Fils Cliff Above AED 1,000 — Exact AED 1,000.01 CIF, `current_1000`, Full Value Dutiable)**: `AED`, `goods = 900.01`, `freight = 100.00`, `insurance = 0.00`, `regime = current_1000`, `duty = 5%`, `fee = none`, `dubaiKi = 0`, `carrier = 0.00` → `CIF = AED 1,000.01 > 1,000.00` → `Duty = round_half_up(50.0005) = AED 50.00`, `VAT Base = AED 1,050.01`, `Import VAT = round_half_up(52.5005) = AED 52.50`, **`totalGovernmentCharges = AED 102.50`**, `totalLandedCost = AED 1,102.51`.
3. **Case 3 (Standard Dutiable Parcel — AED 10,000.00 CIF, 5% Duty + 5% Cascading VAT = 10.25% Effective)**: `AED`, `goods = 9,500.00`, `freight = 400.00`, `insurance = 100.00`, `regime = current_1000`, `duty = 5%`, `fee = none`, `dubaiKi = 0`, `carrier = 0.00` → `CIF = AED 10,000.00` → `Duty = AED 500.00`, `VAT Base = AED 10,500.00`, `Import VAT = AED 525.00`, **`totalGovernmentCharges = AED 1,025.00`**, `totalLandedCost = AED 11,025.00`.
4. **Case 4 (`Notice 05/2022` / Pre-Aug 2026 Boundary — Exact AED 300.00 CIF, `legacy_300`)**: `AED`, `goods = 250.00`, `freight = 50.00`, `insurance = 0.00`, `regime = legacy_300`, `duty = 5%`, `fee = none`, `dubaiKi = 0`, `carrier = 0.00` → `CIF = AED 300.00 <= 300.00` → `Duty = AED 0.00`, `Import VAT = AED 15.00`, **`totalGovernmentCharges = AED 15.00`**, `totalLandedCost = AED 315.00`.
5. **Case 5 (`Notice 05/2022` / Pre-Aug 2026 Cliff — Exact AED 300.01 CIF, `legacy_300`, Full Value Dutiable)**: `AED`, `goods = 250.01`, `freight = 50.00`, `insurance = 0.00`, `regime = legacy_300`, `duty = 5%`, `fee = none`, `dubaiKi = 0`, `carrier = 0.00` → `CIF = AED 300.01 > 300.00` → `Duty = AED 15.00`, `VAT Base = AED 315.01`, `Import VAT = AED 15.75`, **`totalGovernmentCharges = AED 30.75`**, `totalLandedCost = AED 330.76`.
6. **Case 6 (Smartphones `HS 851713000000` `0%` Customs Duty Above AED 1,000 — Still Subject to 5% Import VAT)**: `AED`, `goods = 1,800.00`, `freight = 200.00`, `insurance = 0.00`, `regime = current_1000`, `duty = 0%`, `fee = none`, `dubaiKi = 0`, `carrier = 0.00` → `CIF = AED 2,000.00` → `Duty = AED 0.00`, `Import VAT = AED 100.00`, **`totalGovernmentCharges = AED 100.00`**, `totalLandedCost = AED 2,100.00`.
7. **Case 7 (USD-to-AED CBUAE Peg `3.6725` — USD 300.00 = AED 1,101.75 Above AED 1,000)**: `USD`, `fxRate = 3.6725`, `goods = 250.00`, `freight = 45.00`, `insurance = 5.00`, `regime = current_1000`, `duty = 5%`, `fee = none`, `dubaiKi = 0`, `carrier = 0.00` → `CIF = AED 1,101.75` → `Duty = AED 55.09`, `VAT Base = AED 1,156.84`, `Import VAT = AED 57.84`, **`totalGovernmentCharges = AED 112.93`**, `totalLandedCost = AED 1,214.68`.
8. **Case 8 (USD Peg Boundary Below AED 1,000 — USD 272.29 × 3.6725 = AED 999.99 Duty-Exempt)**: `USD`, `fxRate = 3.6725`, `goods = 250.00`, `freight = 22.29`, `insurance = 0.00`, `regime = current_1000`, `duty = 5%`, `fee = none`, `dubaiKi = 0`, `carrier = 0.00` → `CIF = AED 999.99 <= 1,000.00` → `Duty = AED 0.00`, `Import VAT = AED 50.00`, **`totalGovernmentCharges = AED 50.00`**, `totalLandedCost = AED 1,049.99`.
9. **Case 9 (USD Peg Boundary Above AED 1,000 — USD 272.30 × 3.6725 = AED 1,000.02 Dutiable)**: `USD`, `fxRate = 3.6725`, `goods = 250.00`, `freight = 22.30`, `insurance = 0.00`, `regime = current_1000`, `duty = 5%`, `fee = none`, `dubaiKi = 0`, `carrier = 0.00` → `CIF = round_half_up(1,000.02175) = AED 1,000.02 > 1,000.00` → `Duty = AED 50.00`, `VAT Base = AED 1,050.02`, `Import VAT = AED 52.50`, **`totalGovernmentCharges = AED 102.50`**, `totalLandedCost = AED 1,102.52`.
10. **Case 10 (Dubai Courier `Notice 05/2022 Art. 5` — CIF AED 2,000.00 `<= 3,000.00` → Fee AED 0)**: `AED`, `goods = 1,900.00`, `freight = 100.00`, `insurance = 0.00`, `regime = current_1000`, `duty = 5%`, `fee = dubai_courier_n05`, `dubaiKi = 1`, `carrier = 0.00` → `CIF = AED 2,000.00`, `Duty = AED 100.00`, `Import VAT = AED 105.00`, `Declaration = AED 0.00`, `K&I = AED 0.00`, **`totalGovernmentCharges = AED 205.00`**, `totalLandedCost = AED 2,205.00`.
11. **Case 11 (Dubai Courier `Notice 05/2022 Art. 5` — CIF AED 800.00 `<= 1,000.00` & `<= 3,000.00` → Duty AED 0, Fee AED 0)**: `AED`, `goods = 750.00`, `freight = 50.00`, `insurance = 0.00`, `regime = current_1000`, `duty = 5%`, `fee = dubai_courier_n05`, `dubaiKi = 1`, `carrier = 0.00` → `CIF = AED 800.00`, `Duty = AED 0.00`, `Import VAT = AED 40.00`, `Declaration = AED 0.00`, `K&I = AED 0.00`, **`totalGovernmentCharges = AED 40.00`**, `totalLandedCost = AED 840.00`.
12. **Case 12 (`Notice 05/2022 Art. 5` Boundary — Exact AED 3,000.00 → Fee AED 0)**: `AED`, `goods = 2,800.00`, `freight = 200.00`, `insurance = 0.00`, `regime = current_1000`, `duty = 5%`, `fee = dubai_courier_n05`, `dubaiKi = 1`, `carrier = 0.00` → `CIF = AED 3,000.00 <= 3,000.00` → `Duty = AED 150.00`, `Import VAT = AED 157.50`, `Declaration = AED 0.00`, `K&I = AED 0.00`, **`totalGovernmentCharges = AED 307.50`**, `totalLandedCost = AED 3,307.50`.
13. **Case 13 (`Notice 05/2022 Art. 5` Boundary — Exact AED 3,000.01 → Fee AED 10.00, No K&I)**: `AED`, `goods = 2,800.01`, `freight = 200.00`, `insurance = 0.00`, `regime = current_1000`, `duty = 5%`, `fee = dubai_courier_n05`, `dubaiKi = 1`, `carrier = 0.00` → `CIF = AED 3,000.01` → `Duty = AED 150.00`, `Import VAT = AED 157.50`, `Declaration = AED 10.00`, `K&I = AED 0.00`, **`totalGovernmentCharges = AED 317.50`**, `totalLandedCost = AED 3,317.51`.
14. **Case 14 (`Notice 05/2022 Art. 5` Boundary — Exact AED 15,000.00 → Fee AED 10.00, No K&I)**: `AED`, `goods = 14,500.00`, `freight = 500.00`, `insurance = 0.00`, `regime = current_1000`, `duty = 5%`, `fee = dubai_courier_n05`, `dubaiKi = 1`, `carrier = 0.00` → `CIF = AED 15,000.00 <= 15,000.00` → `Duty = AED 750.00`, `Import VAT = AED 787.50`, `Declaration = AED 10.00`, `K&I = AED 0.00`, **`totalGovernmentCharges = AED 1,547.50`**, `totalLandedCost = AED 16,547.50`.
15. **Case 15 (`Notice 05/2022 Art. 5` Boundary — Exact AED 15,000.01 Dutiable → Prescribed AED 40.00, No K&I)**: `AED`, `goods = 14,500.01`, `freight = 500.00`, `insurance = 0.00`, `regime = current_1000`, `duty = 5%`, `fee = dubai_courier_n05`, `dubaiKi = 1`, `carrier = 0.00` → `CIF = AED 15,000.01 > 15,000.00` → `Duty = AED 750.00`, `Import VAT = AED 787.50`, `Declaration = AED 40.00`, `K&I = AED 0.00` (`40 < 50`), **`totalGovernmentCharges = AED 1,577.50`**, `totalLandedCost = AED 16,577.51`.
16. **Case 16 (`Cabinet Res. 45/2009` K&I Gate — `courier_exempt` AED 50 `>= 50` Triggers +AED 20 Dubai K&I = AED 70)**: `AED`, `goods = 750.00`, `freight = 50.00`, `insurance = 0.00`, `regime = current_1000`, `duty = 5%`, `fee = courier_exempt` (`AED 50.00`), `dubaiKi = 1`, `carrier = 0.00` → `CIF = AED 800.00`, `Duty = AED 0.00`, `Import VAT = AED 40.00`, `Declaration = AED 50.00`, `K&I = AED 20.00`, `totalStatutoryFees = AED 70.00`, **`totalGovernmentCharges = AED 110.00`**, `totalLandedCost = AED 910.00`.
17. **Case 17 (Dubai Standard Import AED 70 + AED 20 K&I + Optional Private Courier Handling AED 65.00)**: `AED`, `goods = 4,500.00`, `freight = 400.00`, `insurance = 100.00`, `regime = current_1000`, `duty = 5%`, `fee = standard_import` (`AED 70.00`), `dubaiKi = 1`, `carrier = 65.00` → `CIF = AED 5,000.00`, `Duty = AED 250.00`, `Import VAT = AED 262.50`, `totalStatutoryFees = AED 90.00`, `totalGovernmentCharges = AED 602.50`, `carrierFees = AED 65.00`, **`totalImportCharges = AED 667.50`**, `totalLandedCost = AED 5,667.50`.
18. **Case 18 (Exact Half-Fils Midpoint Rounding + Postal Parcel AED 30 Declaration)**: `AED`, `goods = 1,234.10`, `freight = 0.00`, `insurance = 0.00`, `regime = current_1000`, `duty = 5%`, `fee = postal_parcel` (`AED 30.00`), `dubaiKi = 1`, `carrier = 0.00` → `CIF = AED 1,234.10`, `Duty = round_half_up(61.705) = AED 61.71`, `VAT Base = AED 1,295.81`, `Import VAT = round_half_up(64.7905) = AED 64.79`, `Declaration = AED 30.00`, `K&I = AED 0.00`, **`totalGovernmentCharges = AED 156.50`**, `totalLandedCost = AED 1,390.60`.

---

## 5. Uncertainties & Open Questions

- None.

---

## 6. Change Verification Gate Log（既有 App 變更核實紀錄）

| Date | Reported Change | Classification | Primary Evidence | Action Taken |
|---|---|---|---|---|
| `2026-12-30` | Initial R0 statutory research for 2026 UAE personal parcel & cross-border e-commerce customs duty, 5% Import VAT, declaration fees, Dubai K&I Dirham, and CBUAE 3.6725 USD peg | `verified-enacted-in-force` | S1–S8 | Drafted `docs/LAW-SPEC.md` (`R0 Status: DRAFT`) |
| `2026-12-30` | Codex Phase R1 audit (`P1-03`, `P2-01`..`P2-03`): added explicit `<= 70 kg` & single-service `AED 10/service` condition for `Notice 05/2022 Art. 5`, direct official primary URLs (`CN5_2022.pdf`, `IntegratedCustomsTariff.pdf`, News `2194`/`2195`), Eastern Arabic-Indic digit normalization, and `cifFils < 1` rejection rule | `verified-enacted-in-force` | S3, S4, S6 | Updated `docs/LAW-SPEC.md`, `calc.js`, `app.js`, `locales.js`, `index.html`, `style.css` |
