# AGENTS — `ae-customs-import`

- **Region & Domain**: United Arab Emirates (`AE`, `Asia/Dubai`, `AED / د.إ`, `1 AED = 100 fils`), `M10` (L2), bilingual `en` (LTR) + `ar` (`ar-AE`, RTL).
- **Single Source of Truth**:
  1. Statutory specification: [docs/LAW-SPEC.md](docs/LAW-SPEC.md) (`R0-VERIFIED` by Codex `01a2c813-3841-7d72-a560-e1bae6e76de8`).
  2. Engine descriptor: [tools/calculator-kit/descriptor.json](tools/calculator-kit/descriptor.json) mirrored identically in [calc-descriptor.js](calc-descriptor.js), executed by [calc-kit.js](calc-kit.js) (`calculator-kit v1.1.0`) and adapted by [calc.js](calc.js) (0% floating-point math).
  3. 32 independent hand-calculated Oracles: [tools/oracles/index.json](tools/oracles/index.json) + R230 probes [tools/r230-probes.json](tools/r230-probes.json).
- **Verification**:
  - `node C:\projects\webApp\webapp-kit\tools\check-law-spec.mjs ae-customs-import --require-r0-verified`
  - `node C:\projects\webApp\webapp-kit\tools\verify-calc-app.mjs ae-customs-import --smoke --require-law-spec`
  - `node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs . --strict`
  - `node tools/test-profile.mjs . --require-confirmed`
