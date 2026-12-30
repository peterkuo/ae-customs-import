# UAE Customs Duty & 5% VAT Calculator (2026)

100% offline, exact `BigInt` fils calculator for United Arab Emirates (UAE) personal parcels and cross-border e-commerce imports in **2026** (bilingual English LTR + Arabic `ar-AE` RTL).

## Verified 2026 Statutory Scope
- **De Minimis Customs Duty Threshold**:
  - **`AED 1,000` CIF** (`current_1000`, default): Dubai Customs Notice No. 16/2026 (eff. `2026-08-03`) for qualifying cross-border e-commerce shipments.
  - **`AED 300` CIF** (`legacy_300`, selectable): Dubai Customs Notice No. 05/2022 courier baseline and pre-`2026-08-03` e-commerce (Notice No. 15/2021).
- **5% UAE Import VAT (No Low-Value Exemption)**: `5% × (CIF + Customs Duty)` per Federal Decree-Law No. 8 of 2017 (`Art. 3, 35(1), 49`) & Cabinet Decision No. 52 of 2017 (`Art. 47(2), 50`) — applies even when `CIF <= AED 1,000` (or `<= AED 300`).
- **GCC Common Customs Tariff (`Cabinet Res. 119/2024`)**: Standard `5%` on CIF; **`0%` for Smartphones (`HS 851713000000`)**, qualifying printed books/dictionaries, and GCC-origin goods with valid CoO; custom rate override (`0%–50%`).
- **Dubai Customs Fees & Knowledge/Innovation Dirham**:
  - `Notice No. 05/2022 Art. 5` tiered courier fees (`<= AED 3,000` → `AED 0`; `AED 3,000.01–15,000` → `AED 10`; `> AED 15,000` → prescribed `Cabinet Res. 45/2009` fee).
  - Explicit `Cabinet Res. 45/2009` presets (`AED 30` postal, `AED 40` courier dutiable, `AED 50` courier exempt, `AED 70` standard import).
  - `Dubai Law No. 1 & 2 of 2018`: `+AED 20` Knowledge & Innovation Dirham when Dubai statutory fee `>= AED 50`.
- **Official USD Peg**: `1 USD = 3.6725 AED` (CBUAE), user-editable FX.

See [docs/LAW-SPEC.md](docs/LAW-SPEC.md) for primary sources, exclusions, and 18 hand-calculated statutory spot checks.
