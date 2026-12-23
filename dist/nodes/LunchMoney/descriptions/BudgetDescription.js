"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.budgetFields = exports.budgetOperations = void 0;
exports.budgetOperations = [
    {
        displayName: 'Operation',
        name: 'operation',
        type: 'options',
        noDataExpression: true,
        displayOptions: {
            show: {
                resource: ['budget'],
            },
        },
        options: [
            {
                name: 'Get Settings',
                value: 'getSettings',
                description: 'Get budget settings',
                action: 'Get budget settings',
            },
            {
                name: 'Remove',
                value: 'remove',
                description: 'Remove a budget entry',
                action: 'Remove a budget entry',
            },
            {
                name: 'Upsert',
                value: 'upsert',
                description: 'Create or update a budget entry',
                action: 'Upsert a budget entry',
            },
        ],
        default: 'getSettings',
    },
];
exports.budgetFields = [
    {
        "displayName": "Start Date",
        "name": "start_date",
        "type": "string",
        "default": "",
        "description": "Start date of the budget period to remove (YYYY-MM-DD).",
        "displayOptions": {
            "show": {
                "resource": [
                    "budget"
                ],
                "operation": [
                    "remove"
                ]
            }
        },
        "required": true,
        "placeholder": "2024-01-01"
    },
    {
        "displayName": "Category ID",
        "name": "category_id",
        "type": "string",
        "default": "",
        "description": "Category ID of the budget to remove.",
        "displayOptions": {
            "show": {
                "resource": [
                    "budget"
                ],
                "operation": [
                    "remove"
                ]
            }
        },
        "required": true
    },
    {
        "displayName": "Start Date",
        "name": "start_date",
        "type": "string",
        "default": "",
        "description": "Start date of the budget period (YYYY-MM-DD). Must be a valid budget period start for the account.",
        "displayOptions": {
            "show": {
                "resource": [
                    "budget"
                ],
                "operation": [
                    "upsert"
                ]
            }
        },
        "required": true,
        "placeholder": "2024-01-01"
    },
    {
        "displayName": "Category ID",
        "name": "category_id",
        "type": "string",
        "default": "",
        "description": "Category ID for the budget.",
        "displayOptions": {
            "show": {
                "resource": [
                    "budget"
                ],
                "operation": [
                    "upsert"
                ]
            }
        },
        "required": true
    },
    {
        "displayName": "Amount",
        "name": "amount",
        "type": "string",
        "default": "",
        "description": "Budget amount as a number or decimal string.",
        "displayOptions": {
            "show": {
                "resource": [
                    "budget"
                ],
                "operation": [
                    "upsert"
                ]
            }
        },
        "required": true,
        "placeholder": "500.00"
    },
    {
        "displayName": "Additional Fields",
        "name": "additionalFields",
        "type": "collection",
        "placeholder": "Add Field",
        "default": {},
        "displayOptions": {
            "show": {
                "resource": [
                    "budget"
                ],
                "operation": [
                    "upsert"
                ]
            }
        },
        "options": [
            {
                "displayName": "Currency",
                "name": "currency",
                "type": "options",
                "default": "",
                "description": "Three-letter currency code. Defaults to the account primary currency.",
                "options": [
                    {
                        "name": "Aed",
                        "value": "aed"
                    },
                    {
                        "name": "Afn",
                        "value": "afn"
                    },
                    {
                        "name": "All",
                        "value": "all"
                    },
                    {
                        "name": "Amd",
                        "value": "amd"
                    },
                    {
                        "name": "Ang",
                        "value": "ang"
                    },
                    {
                        "name": "Aoa",
                        "value": "aoa"
                    },
                    {
                        "name": "Ars",
                        "value": "ars"
                    },
                    {
                        "name": "Aud",
                        "value": "aud"
                    },
                    {
                        "name": "Awg",
                        "value": "awg"
                    },
                    {
                        "name": "Azn",
                        "value": "azn"
                    },
                    {
                        "name": "Bam",
                        "value": "bam"
                    },
                    {
                        "name": "Bbd",
                        "value": "bbd"
                    },
                    {
                        "name": "Bdt",
                        "value": "bdt"
                    },
                    {
                        "name": "Bgn",
                        "value": "bgn"
                    },
                    {
                        "name": "Bhd",
                        "value": "bhd"
                    },
                    {
                        "name": "Bif",
                        "value": "bif"
                    },
                    {
                        "name": "Bmd",
                        "value": "bmd"
                    },
                    {
                        "name": "Bnd",
                        "value": "bnd"
                    },
                    {
                        "name": "Bob",
                        "value": "bob"
                    },
                    {
                        "name": "Brl",
                        "value": "brl"
                    },
                    {
                        "name": "Bsd",
                        "value": "bsd"
                    },
                    {
                        "name": "Btc",
                        "value": "btc"
                    },
                    {
                        "name": "Btn",
                        "value": "btn"
                    },
                    {
                        "name": "Bwp",
                        "value": "bwp"
                    },
                    {
                        "name": "Byn",
                        "value": "byn"
                    },
                    {
                        "name": "Bzd",
                        "value": "bzd"
                    },
                    {
                        "name": "Cad",
                        "value": "cad"
                    },
                    {
                        "name": "Cdf",
                        "value": "cdf"
                    },
                    {
                        "name": "Chf",
                        "value": "chf"
                    },
                    {
                        "name": "Clf",
                        "value": "clf"
                    },
                    {
                        "name": "Clp",
                        "value": "clp"
                    },
                    {
                        "name": "Cny",
                        "value": "cny"
                    },
                    {
                        "name": "Cop",
                        "value": "cop"
                    },
                    {
                        "name": "Crc",
                        "value": "crc"
                    },
                    {
                        "name": "Cuc",
                        "value": "cuc"
                    },
                    {
                        "name": "Cup",
                        "value": "cup"
                    },
                    {
                        "name": "Cve",
                        "value": "cve"
                    },
                    {
                        "name": "Czk",
                        "value": "czk"
                    },
                    {
                        "name": "Djf",
                        "value": "djf"
                    },
                    {
                        "name": "Dkk",
                        "value": "dkk"
                    },
                    {
                        "name": "Dop",
                        "value": "dop"
                    },
                    {
                        "name": "Dzd",
                        "value": "dzd"
                    },
                    {
                        "name": "Egp",
                        "value": "egp"
                    },
                    {
                        "name": "Ern",
                        "value": "ern"
                    },
                    {
                        "name": "Etb",
                        "value": "etb"
                    },
                    {
                        "name": "Eth",
                        "value": "eth"
                    },
                    {
                        "name": "Eur",
                        "value": "eur"
                    },
                    {
                        "name": "Fjd",
                        "value": "fjd"
                    },
                    {
                        "name": "Fkp",
                        "value": "fkp"
                    },
                    {
                        "name": "Gbp",
                        "value": "gbp"
                    },
                    {
                        "name": "Gel",
                        "value": "gel"
                    },
                    {
                        "name": "Ggp",
                        "value": "ggp"
                    },
                    {
                        "name": "Ghs",
                        "value": "ghs"
                    },
                    {
                        "name": "Gip",
                        "value": "gip"
                    },
                    {
                        "name": "Gmd",
                        "value": "gmd"
                    },
                    {
                        "name": "Gnf",
                        "value": "gnf"
                    },
                    {
                        "name": "Gtq",
                        "value": "gtq"
                    },
                    {
                        "name": "Gyd",
                        "value": "gyd"
                    },
                    {
                        "name": "Hkd",
                        "value": "hkd"
                    },
                    {
                        "name": "Hnl",
                        "value": "hnl"
                    },
                    {
                        "name": "Hrk",
                        "value": "hrk"
                    },
                    {
                        "name": "Htg",
                        "value": "htg"
                    },
                    {
                        "name": "Huf",
                        "value": "huf"
                    },
                    {
                        "name": "Idr",
                        "value": "idr"
                    },
                    {
                        "name": "Ils",
                        "value": "ils"
                    },
                    {
                        "name": "Imp",
                        "value": "imp"
                    },
                    {
                        "name": "Inr",
                        "value": "inr"
                    },
                    {
                        "name": "Iqd",
                        "value": "iqd"
                    },
                    {
                        "name": "Irr",
                        "value": "irr"
                    },
                    {
                        "name": "Isk",
                        "value": "isk"
                    },
                    {
                        "name": "Jep",
                        "value": "jep"
                    },
                    {
                        "name": "Jmd",
                        "value": "jmd"
                    },
                    {
                        "name": "Jod",
                        "value": "jod"
                    },
                    {
                        "name": "Jpy",
                        "value": "jpy"
                    },
                    {
                        "name": "Kes",
                        "value": "kes"
                    },
                    {
                        "name": "Kgs",
                        "value": "kgs"
                    },
                    {
                        "name": "Khr",
                        "value": "khr"
                    },
                    {
                        "name": "Kmf",
                        "value": "kmf"
                    },
                    {
                        "name": "Kpw",
                        "value": "kpw"
                    },
                    {
                        "name": "Krw",
                        "value": "krw"
                    },
                    {
                        "name": "Kwd",
                        "value": "kwd"
                    },
                    {
                        "name": "Kyd",
                        "value": "kyd"
                    },
                    {
                        "name": "Kzt",
                        "value": "kzt"
                    },
                    {
                        "name": "Lak",
                        "value": "lak"
                    },
                    {
                        "name": "Lbp",
                        "value": "lbp"
                    },
                    {
                        "name": "Lkr",
                        "value": "lkr"
                    },
                    {
                        "name": "Lrd",
                        "value": "lrd"
                    },
                    {
                        "name": "Lsl",
                        "value": "lsl"
                    },
                    {
                        "name": "Ltl",
                        "value": "ltl"
                    },
                    {
                        "name": "Lvl",
                        "value": "lvl"
                    },
                    {
                        "name": "Lyd",
                        "value": "lyd"
                    },
                    {
                        "name": "Mad",
                        "value": "mad"
                    },
                    {
                        "name": "Mdl",
                        "value": "mdl"
                    },
                    {
                        "name": "Mga",
                        "value": "mga"
                    },
                    {
                        "name": "Mkd",
                        "value": "mkd"
                    },
                    {
                        "name": "Mmk",
                        "value": "mmk"
                    },
                    {
                        "name": "Mnt",
                        "value": "mnt"
                    },
                    {
                        "name": "Mop",
                        "value": "mop"
                    },
                    {
                        "name": "Mro",
                        "value": "mro"
                    },
                    {
                        "name": "Mur",
                        "value": "mur"
                    },
                    {
                        "name": "Mvr",
                        "value": "mvr"
                    },
                    {
                        "name": "Mwk",
                        "value": "mwk"
                    },
                    {
                        "name": "Mxn",
                        "value": "mxn"
                    },
                    {
                        "name": "Myr",
                        "value": "myr"
                    },
                    {
                        "name": "Mzn",
                        "value": "mzn"
                    },
                    {
                        "name": "Nad",
                        "value": "nad"
                    },
                    {
                        "name": "Ngn",
                        "value": "ngn"
                    },
                    {
                        "name": "Nio",
                        "value": "nio"
                    },
                    {
                        "name": "Nok",
                        "value": "nok"
                    },
                    {
                        "name": "Npr",
                        "value": "npr"
                    },
                    {
                        "name": "Nzd",
                        "value": "nzd"
                    },
                    {
                        "name": "Omr",
                        "value": "omr"
                    },
                    {
                        "name": "Pab",
                        "value": "pab"
                    },
                    {
                        "name": "Pen",
                        "value": "pen"
                    },
                    {
                        "name": "Pgk",
                        "value": "pgk"
                    },
                    {
                        "name": "Php",
                        "value": "php"
                    },
                    {
                        "name": "Pkr",
                        "value": "pkr"
                    },
                    {
                        "name": "Pln",
                        "value": "pln"
                    },
                    {
                        "name": "Pyg",
                        "value": "pyg"
                    },
                    {
                        "name": "Qar",
                        "value": "qar"
                    },
                    {
                        "name": "Ron",
                        "value": "ron"
                    },
                    {
                        "name": "Rsd",
                        "value": "rsd"
                    },
                    {
                        "name": "Rub",
                        "value": "rub"
                    },
                    {
                        "name": "Rwf",
                        "value": "rwf"
                    },
                    {
                        "name": "Sar",
                        "value": "sar"
                    },
                    {
                        "name": "Sbd",
                        "value": "sbd"
                    },
                    {
                        "name": "Scr",
                        "value": "scr"
                    },
                    {
                        "name": "Sdg",
                        "value": "sdg"
                    },
                    {
                        "name": "Sek",
                        "value": "sek"
                    },
                    {
                        "name": "Sgd",
                        "value": "sgd"
                    },
                    {
                        "name": "Shp",
                        "value": "shp"
                    },
                    {
                        "name": "Sll",
                        "value": "sll"
                    },
                    {
                        "name": "Sos",
                        "value": "sos"
                    },
                    {
                        "name": "Srd",
                        "value": "srd"
                    },
                    {
                        "name": "Std",
                        "value": "std"
                    },
                    {
                        "name": "Svc",
                        "value": "svc"
                    },
                    {
                        "name": "Syp",
                        "value": "syp"
                    },
                    {
                        "name": "Szl",
                        "value": "szl"
                    },
                    {
                        "name": "Thb",
                        "value": "thb"
                    },
                    {
                        "name": "Tjs",
                        "value": "tjs"
                    },
                    {
                        "name": "Tmt",
                        "value": "tmt"
                    },
                    {
                        "name": "Tnd",
                        "value": "tnd"
                    },
                    {
                        "name": "Top",
                        "value": "top"
                    },
                    {
                        "name": "Try",
                        "value": "try"
                    },
                    {
                        "name": "Ttd",
                        "value": "ttd"
                    },
                    {
                        "name": "Twd",
                        "value": "twd"
                    },
                    {
                        "name": "Tzs",
                        "value": "tzs"
                    },
                    {
                        "name": "Uah",
                        "value": "uah"
                    },
                    {
                        "name": "Ugx",
                        "value": "ugx"
                    },
                    {
                        "name": "Usd",
                        "value": "usd"
                    },
                    {
                        "name": "Uyu",
                        "value": "uyu"
                    },
                    {
                        "name": "Uzs",
                        "value": "uzs"
                    },
                    {
                        "name": "Vef",
                        "value": "vef"
                    },
                    {
                        "name": "Ves",
                        "value": "ves"
                    },
                    {
                        "name": "Vnd",
                        "value": "vnd"
                    },
                    {
                        "name": "Vuv",
                        "value": "vuv"
                    },
                    {
                        "name": "Wst",
                        "value": "wst"
                    },
                    {
                        "name": "Xaf",
                        "value": "xaf"
                    },
                    {
                        "name": "Xag",
                        "value": "xag"
                    },
                    {
                        "name": "Xau",
                        "value": "xau"
                    },
                    {
                        "name": "Xcd",
                        "value": "xcd"
                    },
                    {
                        "name": "Xof",
                        "value": "xof"
                    },
                    {
                        "name": "Xpf",
                        "value": "xpf"
                    },
                    {
                        "name": "Yer",
                        "value": "yer"
                    },
                    {
                        "name": "Zar",
                        "value": "zar"
                    },
                    {
                        "name": "Zmw",
                        "value": "zmw"
                    },
                    {
                        "name": "Zwl",
                        "value": "zwl"
                    }
                ]
            },
            {
                "displayName": "Notes",
                "name": "notes",
                "type": "string",
                "default": "",
                "description": "Optional notes for the budget period."
            }
        ]
    },
];
//# sourceMappingURL=BudgetDescription.js.map