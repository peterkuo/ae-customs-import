'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "ae-customs-import",
  "revision": "1.1.0",
  "mode": "production",
  "templates": [
    "A",
    "B",
    "D",
    "F"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "AE",
    "jurisdiction": "United Arab Emirates",
    "taxYear": 2026,
    "effectiveFrom": "2026-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2026-12-31",
    "authority": "Federal Authority for Identity, Citizenship, Customs & Port Security (ICP), Dubai Customs & Federal Tax Authority (FTA) — Federal Decree No. 15 of 2022, Cabinet Resolution No. 119 of 2024, Dubai Customs Notice No. 16/2026 (eff. 2026-08-03), Notice No. 05/2022 Art. 2 & 5, Federal Decree-Law No. 8 of 2017 on VAT (Art. 3, 35(1), 49), Cabinet Decision No. 52 of 2017 (Art. 47(2), 50), Cabinet Resolution No. 45 of 2009, Dubai Law No. 1 & 2 of 2018",
    "officialUrl": "https://u.ae/en/information-and-services/finance-and-investment/taxation/customs-duty-and-tariff",
    "checkedAt": "2026-12-30",
    "timeZone": "Asia/Dubai",
    "sources": [
      "u.ae — Customs Duty and Tariff & Value Added Tax (5% GCC CIF duty, 5% UAE VAT).",
      "uaelegislation.gov.ae & tax.gov.ae — Federal Decree-Law No. (8) of 2017 on VAT (Art. 3, 35(1), 49), Cabinet Decision No. 52 of 2017 (Art. 47(2), 50), Federal Decree No. 15 of 2022 (GCC Common Customs Law), Cabinet Resolution No. 119 of 2024 (Integrated Customs Tariff Nomenclature).",
      "dubaicustoms.gov.ae, adcustoms.gov.ae, dlp.dubai.gov.ae & centralbank.ae — Dubai Customs Notice No. 16/2026 (eff. 2026-08-03, AED 1,000 e-commerce de minimis), Notice No. 05/2022 (AED 300 baseline & Art. 5 courier fee tiers), Integrated Tariff (Smartphones HS 851713000000 = 0%), Cabinet Resolution No. 45 of 2009, Dubai Law No. 1 & 2 of 2018 (AED 20 K&I on fees >= AED 50), CBUAE USD peg 3.6725."
    ],
    "exclusions": [
      "Excludes tobacco, e-cigarettes/vaping liquids, alcoholic beverages, energy drinks, and sweetened drinks (subject to separate high duties and UAE Federal Excise Tax, including 2026 tiered volumetric sweetened-drink excise).",
      "Excludes essential healthcare/medicine 0% zero-rated VAT exceptions, VAT-registered B2B Reverse Charge (Art. 48), Designated Free Zones (Art. 50), traveler-accompanied baggage (Art. 47(2)), B2C 60-day return duty refunds, regulatory permits (MOHAP/TDRA/MOIAT), and domestic 5% VAT on separate private courier brokerage invoices."
    ],
    "assumptions": [
      "All monetary arithmetic uses exact BigInt UAE fils (1 AED = 100n fils; zero IEEE-754 floats) with per-stage nearest-fils (AED 0.01) half-up rounding as an explicit estimator convention.",
      "5% Import VAT is computed on CIF + Customs Duty (sovereign declaration/K&I fees and optional private courier handling fees are itemized separately from the goods VAT base)."
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "ruleSets": [
    {
      "id": "ae-customs-import-2026",
      "from": "2026-01-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "ae2026"
    }
  ],
  "format": {
    "currency": "AED",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "inputCurrency",
      "type": "enum",
      "options": [
        "AED",
        "USD",
        "CUSTOM"
      ],
      "default": "AED",
      "privacy": "private",
      "required": true
    },
    {
      "id": "fxRate",
      "type": "decimal",
      "scale": 4,
      "min": "1",
      "max": "10000000",
      "default": "3.6725",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "goodsValue",
      "type": "money",
      "min": "1",
      "max": "500000000",
      "default": "900.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "freight",
      "type": "money",
      "min": "0",
      "max": "50000000",
      "default": "100.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "insurance",
      "type": "money",
      "min": "0",
      "max": "50000000",
      "default": "0.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "deMinimisRegime",
      "type": "enum",
      "options": [
        "current_1000",
        "legacy_300"
      ],
      "default": "current_1000",
      "privacy": "private",
      "required": true
    },
    {
      "id": "dutyRatePct",
      "type": "money",
      "min": "0",
      "max": "5000",
      "default": "5.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "declarationFeeMode",
      "type": "enum",
      "options": [
        "dubai_courier_n05",
        "none",
        "postal_parcel",
        "courier_dutiable",
        "courier_exempt",
        "standard_import"
      ],
      "default": "dubai_courier_n05",
      "privacy": "private",
      "required": true
    },
    {
      "id": "applyDubaiKiFee",
      "type": "enum",
      "options": [
        "1",
        "0"
      ],
      "default": "1",
      "privacy": "private",
      "required": true
    },
    {
      "id": "carrierHandlingAed",
      "type": "money",
      "min": "0",
      "max": "5000000",
      "default": "0.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    }
  ],
  "presets": [
    {
      "id": "deMinimis1000",
      "kind": "official",
      "values": {
        "inputCurrency": "AED",
        "fxRate": "3.6725",
        "goodsValue": "900.00",
        "freight": "100.00",
        "insurance": "0.00",
        "deMinimisRegime": "current_1000",
        "dutyRatePct": "5.00",
        "declarationFeeMode": "dubai_courier_n05",
        "applyDubaiKiFee": "1",
        "carrierHandlingAed": "0.00"
      }
    },
    {
      "id": "standardDutiable",
      "kind": "official",
      "values": {
        "inputCurrency": "AED",
        "fxRate": "3.6725",
        "goodsValue": "1900.00",
        "freight": "100.00",
        "insurance": "0.00",
        "deMinimisRegime": "current_1000",
        "dutyRatePct": "5.00",
        "declarationFeeMode": "dubai_courier_n05",
        "applyDubaiKiFee": "1",
        "carrierHandlingAed": "0.00"
      }
    },
    {
      "id": "smartphoneZeroDuty",
      "kind": "official",
      "values": {
        "inputCurrency": "AED",
        "fxRate": "3.6725",
        "goodsValue": "1800.00",
        "freight": "200.00",
        "insurance": "0.00",
        "deMinimisRegime": "current_1000",
        "dutyRatePct": "0.00",
        "declarationFeeMode": "dubai_courier_n05",
        "applyDubaiKiFee": "1",
        "carrierHandlingAed": "0.00"
      }
    },
    {
      "id": "usd300Courier",
      "kind": "official",
      "values": {
        "inputCurrency": "USD",
        "fxRate": "3.6725",
        "goodsValue": "250.00",
        "freight": "45.00",
        "insurance": "5.00",
        "deMinimisRegime": "current_1000",
        "dutyRatePct": "5.00",
        "declarationFeeMode": "dubai_courier_n05",
        "applyDubaiKiFee": "1",
        "carrierHandlingAed": "0.00"
      }
    }
  ],
  "params": {
    "ae2026": {
      "deMinimisCurrentFils": "100000",
      "deMinimisLegacyFils": "30000",
      "vatRatePct": "5",
      "n05Tier1MaxFils": "300000",
      "n05Tier2MaxFils": "1500000",
      "n05Tier2FeeFils": "1000",
      "postalFeeFils": "3000",
      "courierDutiableFeeFils": "4000",
      "courierExemptFeeFils": "5000",
      "standardImportFeeFils": "7000",
      "kiGateFils": "5000",
      "kiFeeFils": "2000",
      "usdPeg10k": "36725"
    }
  },
  "nodes": [
    {
      "id": "zero",
      "op": "const",
      "value": {
        "int": "0"
      }
    },
    {
      "id": "one",
      "op": "const",
      "value": {
        "int": "1"
      }
    },
    {
      "id": "hundred",
      "op": "const",
      "value": {
        "int": "100"
      }
    },
    {
      "id": "tenThousand",
      "op": "const",
      "value": {
        "int": "10000"
      }
    },
    {
      "id": "goodsPlusFreightInput",
      "op": "math.add",
      "args": [
        "$in.goodsValue",
        "$in.freight"
      ]
    },
    {
      "id": "rawCifInputCents",
      "op": "math.add",
      "args": [
        "$n.goodsPlusFreightInput",
        "$in.insurance"
      ]
    },
    {
      "id": "isAedCurrency",
      "op": "logic.eq",
      "args": [
        "$in.inputCurrency",
        "AED"
      ]
    },
    {
      "id": "effectiveFx10k",
      "op": "logic.if",
      "args": [
        "$n.isAedCurrency",
        "$n.tenThousand",
        "$in.fxRate"
      ]
    },
    {
      "id": "cifFils",
      "op": "math.mulDivRound",
      "args": [
        "$n.rawCifInputCents",
        "$n.effectiveFx10k",
        "$n.tenThousand"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "isLegacy300",
      "op": "logic.eq",
      "args": [
        "$in.deMinimisRegime",
        "legacy_300"
      ]
    },
    {
      "id": "rawThresholdFils",
      "op": "logic.if",
      "args": [
        "$n.isLegacy300",
        "$p.deMinimisLegacyFils",
        "$p.deMinimisCurrentFils"
      ]
    },
    {
      "id": "thresholdFils",
      "op": "math.add",
      "args": [
        "$n.rawThresholdFils",
        "$n.zero"
      ]
    },
    {
      "id": "cifGtZero",
      "op": "logic.gt",
      "args": [
        "$n.cifFils",
        "$n.zero"
      ]
    },
    {
      "id": "cifLteThreshold",
      "op": "logic.lte",
      "args": [
        "$n.cifFils",
        "$n.thresholdFils"
      ]
    },
    {
      "id": "isDutyExemptByDeMinimis",
      "op": "logic.and",
      "args": [
        "$n.cifGtZero",
        "$n.cifLteThreshold"
      ]
    },
    {
      "id": "rawCustomsDutyFils",
      "op": "math.mulDivRound",
      "args": [
        "$n.cifFils",
        "$in.dutyRatePct",
        "$n.tenThousand"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "customsDutyFils",
      "op": "logic.if",
      "args": [
        "$n.isDutyExemptByDeMinimis",
        "$n.zero",
        "$n.rawCustomsDutyFils"
      ]
    },
    {
      "id": "vatBaseFils",
      "op": "math.add",
      "args": [
        "$n.cifFils",
        "$n.customsDutyFils"
      ]
    },
    {
      "id": "importVatFils",
      "op": "math.mulDivRound",
      "args": [
        "$n.vatBaseFils",
        "$p.vatRatePct",
        "$n.hundred"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "isN05Mode",
      "op": "logic.eq",
      "args": [
        "$in.declarationFeeMode",
        "dubai_courier_n05"
      ]
    },
    {
      "id": "isPostalMode",
      "op": "logic.eq",
      "args": [
        "$in.declarationFeeMode",
        "postal_parcel"
      ]
    },
    {
      "id": "isCourierDutMode",
      "op": "logic.eq",
      "args": [
        "$in.declarationFeeMode",
        "courier_dutiable"
      ]
    },
    {
      "id": "isCourierExMode",
      "op": "logic.eq",
      "args": [
        "$in.declarationFeeMode",
        "courier_exempt"
      ]
    },
    {
      "id": "isStdImportMode",
      "op": "logic.eq",
      "args": [
        "$in.declarationFeeMode",
        "standard_import"
      ]
    },
    {
      "id": "cifLte3000",
      "op": "logic.lte",
      "args": [
        "$n.cifFils",
        "$p.n05Tier1MaxFils"
      ]
    },
    {
      "id": "cifLte15000",
      "op": "logic.lte",
      "args": [
        "$n.cifFils",
        "$p.n05Tier2MaxFils"
      ]
    },
    {
      "id": "dutyGtZero",
      "op": "logic.gt",
      "args": [
        "$n.customsDutyFils",
        "$n.zero"
      ]
    },
    {
      "id": "n05Over15kFee",
      "op": "logic.if",
      "args": [
        "$n.dutyGtZero",
        "$p.courierDutiableFeeFils",
        "$p.courierExemptFeeFils"
      ]
    },
    {
      "id": "n05MidOrHighFee",
      "op": "logic.if",
      "args": [
        "$n.cifLte15000",
        "$p.n05Tier2FeeFils",
        "$n.n05Over15kFee"
      ]
    },
    {
      "id": "n05FeeFils",
      "op": "logic.if",
      "args": [
        "$n.cifLte3000",
        "$n.zero",
        "$n.n05MidOrHighFee"
      ]
    },
    {
      "id": "feeStdOrZero",
      "op": "logic.if",
      "args": [
        "$n.isStdImportMode",
        "$p.standardImportFeeFils",
        "$n.zero"
      ]
    },
    {
      "id": "feeExOrNext",
      "op": "logic.if",
      "args": [
        "$n.isCourierExMode",
        "$p.courierExemptFeeFils",
        "$n.feeStdOrZero"
      ]
    },
    {
      "id": "feeDutOrNext",
      "op": "logic.if",
      "args": [
        "$n.isCourierDutMode",
        "$p.courierDutiableFeeFils",
        "$n.feeExOrNext"
      ]
    },
    {
      "id": "feePostalOrNext",
      "op": "logic.if",
      "args": [
        "$n.isPostalMode",
        "$p.postalFeeFils",
        "$n.feeDutOrNext"
      ]
    },
    {
      "id": "rawDeclarationBaseFeeFils",
      "op": "logic.if",
      "args": [
        "$n.isN05Mode",
        "$n.n05FeeFils",
        "$n.feePostalOrNext"
      ]
    },
    {
      "id": "declarationBaseFeeFils",
      "op": "math.add",
      "args": [
        "$n.rawDeclarationBaseFeeFils",
        "$n.zero"
      ]
    },
    {
      "id": "isDubaiKiEnabled",
      "op": "logic.eq",
      "args": [
        "$in.applyDubaiKiFee",
        "1"
      ]
    },
    {
      "id": "baseFeeGe50",
      "op": "logic.gte",
      "args": [
        "$n.declarationBaseFeeFils",
        "$p.kiGateFils"
      ]
    },
    {
      "id": "kiApplies",
      "op": "logic.and",
      "args": [
        "$n.isDubaiKiEnabled",
        "$n.baseFeeGe50"
      ]
    },
    {
      "id": "rawKnowledgeInnovationFeeFils",
      "op": "logic.if",
      "args": [
        "$n.kiApplies",
        "$p.kiFeeFils",
        "$n.zero"
      ]
    },
    {
      "id": "knowledgeInnovationFeeFils",
      "op": "math.add",
      "args": [
        "$n.rawKnowledgeInnovationFeeFils",
        "$n.zero"
      ]
    },
    {
      "id": "totalStatutoryFeesFils",
      "op": "math.add",
      "args": [
        "$n.declarationBaseFeeFils",
        "$n.knowledgeInnovationFeeFils"
      ]
    },
    {
      "id": "dutyPlusVatFils",
      "op": "math.add",
      "args": [
        "$n.customsDutyFils",
        "$n.importVatFils"
      ]
    },
    {
      "id": "totalGovernmentChargesFils",
      "op": "math.add",
      "args": [
        "$n.dutyPlusVatFils",
        "$n.totalStatutoryFeesFils"
      ]
    },
    {
      "id": "totalCarrierFeesFils",
      "op": "math.add",
      "args": [
        "$in.carrierHandlingAed",
        "$n.zero"
      ]
    },
    {
      "id": "totalImportChargesFils",
      "op": "math.add",
      "args": [
        "$n.totalGovernmentChargesFils",
        "$n.totalCarrierFeesFils"
      ]
    },
    {
      "id": "totalLandedCostFils",
      "op": "math.add",
      "args": [
        "$n.cifFils",
        "$n.totalImportChargesFils"
      ]
    },
    {
      "id": "cifDivisor",
      "op": "logic.if",
      "args": [
        "$n.cifGtZero",
        "$n.cifFils",
        "$n.one"
      ]
    },
    {
      "id": "rawEffGovRateBps",
      "op": "math.mulDivRound",
      "args": [
        "$n.totalGovernmentChargesFils",
        "$n.tenThousand",
        "$n.cifDivisor"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "effectiveGovRateBps",
      "op": "logic.if",
      "args": [
        "$n.cifGtZero",
        "$n.rawEffGovRateBps",
        "$n.zero"
      ]
    }
  ],
  "outputs": [
    {
      "id": "cifFils",
      "ref": "$n.cifFils",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "thresholdFils",
      "ref": "$n.thresholdFils",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "isDutyExemptByDeMinimis",
      "ref": "$n.isDutyExemptByDeMinimis",
      "type": "boolean",
      "role": "secondary"
    },
    {
      "id": "customsDutyFils",
      "ref": "$n.customsDutyFils",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "vatBaseFils",
      "ref": "$n.vatBaseFils",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "importVatFils",
      "ref": "$n.importVatFils",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "declarationBaseFeeFils",
      "ref": "$n.declarationBaseFeeFils",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "knowledgeInnovationFeeFils",
      "ref": "$n.knowledgeInnovationFeeFils",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "totalStatutoryFeesFils",
      "ref": "$n.totalStatutoryFeesFils",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "totalGovernmentChargesFils",
      "ref": "$n.totalGovernmentChargesFils",
      "type": "money",
      "role": "primary"
    },
    {
      "id": "totalCarrierFeesFils",
      "ref": "$n.totalCarrierFeesFils",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "totalImportChargesFils",
      "ref": "$n.totalImportChargesFils",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "totalLandedCostFils",
      "ref": "$n.totalLandedCostFils",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "effectiveGovRateBps",
      "ref": "$n.effectiveGovRateBps",
      "type": "integer",
      "role": "secondary"
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "kpi",
        "refs": [
          "totalGovernmentChargesFils",
          "customsDutyFils",
          "importVatFils",
          "totalStatutoryFeesFils"
        ]
      },
      {
        "type": "compare"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ],
    "mobileTabs": [
      "result",
      "input",
      "detail"
    ]
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "ae-01-deminimis-1000-exact",
      "ae-02-cliff-1000-01",
      "ae-03-standard-10000-cascade",
      "ae-04-legacy-300-exact",
      "ae-05-legacy-300-01-cliff",
      "ae-06-smartphone-0pct-duty",
      "ae-07-usd-300-peg-36725",
      "ae-08-usd-272-29-below-1000",
      "ae-09-usd-272-30-above-1000",
      "ae-10-n05-2000-zero-fee",
      "ae-11-n05-800-exempt-zero-fee",
      "ae-12-n05-3000-exact-zero-fee",
      "ae-13-n05-3000-01-aed10-fee",
      "ae-14-n05-15000-exact-aed10-fee",
      "ae-15-n05-15000-01-dutiable-aed40",
      "ae-16-cab45-courier-exempt-ki-70",
      "ae-17-standard-import-ki-plus-carrier",
      "ae-18-half-fils-midpoint-postal-30",
      "ae-19-deminimis-999-99",
      "ae-20-legacy-299-99",
      "ae-21-n05-15000-01-exempt-ki-70",
      "ae-22-n05-15000-01-exempt-nondubai-50",
      "ae-23-cab45-courier-dutiable-40-noki",
      "ae-24-standard-import-nondubai-70",
      "ae-25-custom-duty-12-5pct",
      "ae-26-custom-duty-50pct-max",
      "ae-27-custom-fx-4-0000-dutiable",
      "ae-28-custom-fx-4-0000-exempt",
      "ae-29-min-parcel-0-01",
      "ae-30-vat-half-fils-0-10",
      "ae-31-jan1-2026-window-start",
      "ae-32-dec31-2026-window-end"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ],
    "print": true,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
