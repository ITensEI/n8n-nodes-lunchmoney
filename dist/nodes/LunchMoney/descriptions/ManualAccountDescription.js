"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.manualAccountFields = exports.manualAccountOperations = void 0;
exports.manualAccountOperations = [
    {
        displayName: 'Operation',
        name: 'operation',
        type: 'options',
        noDataExpression: true,
        displayOptions: {
            show: {
                resource: ['manualAccount'],
            },
        },
        options: [
            {
                name: 'Create',
                value: 'create',
                description: 'Create a new manual account',
                action: 'Create a manual account',
            },
            {
                name: 'Delete',
                value: 'delete',
                description: 'Delete a manual account',
                action: 'Delete a manual account',
            },
            {
                name: 'Get',
                value: 'get',
                description: 'Get a single manual account by ID',
                action: 'Get a manual account',
            },
            {
                name: 'Get Many',
                value: 'getAll',
                description: 'Get all manual accounts',
                action: 'Get many manual accounts',
            },
            {
                name: 'Update',
                value: 'update',
                description: 'Update a manual account',
                action: 'Update a manual account',
            },
        ],
        default: 'create',
    },
];
exports.manualAccountFields = [
    {
        "displayName": "Account ID",
        "name": "accountId",
        "type": "string",
        "required": true,
        "default": "",
        "description": "The ID of the manual account",
        "displayOptions": {
            "show": {
                "resource": [
                    "manualAccount"
                ],
                "operation": [
                    "get",
                    "update",
                    "delete"
                ]
            }
        }
    },
    {
        "displayName": "Name",
        "name": "name",
        "type": "string",
        "default": "",
        "description": "Name of the manual account.",
        "displayOptions": {
            "show": {
                "resource": [
                    "manualAccount"
                ],
                "operation": [
                    "create"
                ]
            }
        },
        "required": true
    },
    {
        "displayName": "Account Type",
        "name": "type",
        "type": "options",
        "default": "",
        "description": "The type of the manual account.",
        "displayOptions": {
            "show": {
                "resource": [
                    "manualAccount"
                ],
                "operation": [
                    "create"
                ]
            }
        },
        "required": true,
        "options": [
            {
                "name": "Cash",
                "value": "cash"
            },
            {
                "name": "Credit",
                "value": "credit"
            },
            {
                "name": "Investment",
                "value": "investment"
            },
            {
                "name": "Other asset",
                "value": "other asset"
            },
            {
                "name": "Other liability",
                "value": "other liability"
            },
            {
                "name": "Loan",
                "value": "loan"
            },
            {
                "name": "Real estate",
                "value": "real estate"
            },
            {
                "name": "Vehicle",
                "value": "vehicle"
            },
            {
                "name": "Cryptocurrency",
                "value": "cryptocurrency"
            },
            {
                "name": "Employee compensation",
                "value": "employee compensation"
            }
        ]
    },
    {
        "displayName": "Balance",
        "name": "balance",
        "type": "string",
        "default": "",
        "description": "Current balance as a number or decimal string (up to 4 decimal places).",
        "displayOptions": {
            "show": {
                "resource": [
                    "manualAccount"
                ],
                "operation": [
                    "create"
                ]
            }
        },
        "required": true,
        "placeholder": "1000.00"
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
                    "manualAccount"
                ],
                "operation": [
                    "create"
                ]
            }
        },
        "options": [
            {
                "displayName": "Currency",
                "name": "currency",
                "type": "options",
                "default": "",
                "description": "Three-letter lowercase ISO 4217 currency code.",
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
                "displayName": "Institution Name",
                "name": "institution_name",
                "type": "string",
                "default": "",
                "description": "Name of institution holding the account."
            },
            {
                "displayName": "Display Name",
                "name": "display_name",
                "type": "string",
                "default": "",
                "description": "Display name for the account as shown in the app. Derived from institution_name and name if not set."
            },
            {
                "displayName": "Subtype",
                "name": "subtype",
                "type": "string",
                "default": "",
                "description": "Optional account subtype (e.g. \"checking\", \"savings\", \"retirement\")."
            },
            {
                "displayName": "Balance As Of",
                "name": "balance_as_of",
                "type": "string",
                "default": "",
                "description": "Date/time the balance was last updated in ISO 8601 format."
            },
            {
                "displayName": "Status",
                "name": "status",
                "type": "options",
                "default": "",
                "description": "Status of the account.",
                "options": [
                    {
                        "name": "Active",
                        "value": "active"
                    },
                    {
                        "name": "Closed",
                        "value": "closed"
                    }
                ]
            },
            {
                "displayName": "Closed On",
                "name": "closed_on",
                "type": "string",
                "default": "",
                "description": "Date this account was closed (YYYY-MM-DD). If set, status must also be set to \"closed\"."
            },
            {
                "displayName": "External ID",
                "name": "external_id",
                "type": "string",
                "default": "",
                "description": "Optional user-defined ID for the account."
            },
            {
                "displayName": "Custom Metadata (JSON)",
                "name": "custom_metadata",
                "type": "json",
                "default": "",
                "description": "Optional JSON object with additional data related to this account."
            },
            {
                "displayName": "Exclude From Transactions",
                "name": "exclude_from_transactions",
                "type": "boolean",
                "default": false,
                "description": "If true, transactions may not be created or imported for this account."
            }
        ]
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
                    "manualAccount"
                ],
                "operation": [
                    "delete"
                ]
            }
        },
        "options": [
            {
                "displayName": "Delete Items",
                "name": "delete_items",
                "type": "boolean",
                "default": false,
                "description": "If true, also delete any transactions, rules, and recurring items associated with this account."
            },
            {
                "displayName": "Delete Balance History",
                "name": "delete_balance_history",
                "type": "boolean",
                "default": false,
                "description": "If true, delete any balance history associated with this account."
            }
        ]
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
                    "manualAccount"
                ],
                "operation": [
                    "update"
                ]
            }
        },
        "options": [
            {
                "displayName": "Name",
                "name": "name",
                "type": "string",
                "default": "",
                "description": "New name for the account."
            },
            {
                "displayName": "Institution Name",
                "name": "institution_name",
                "type": "string",
                "default": "",
                "description": "New name of the institution holding the account."
            },
            {
                "displayName": "Display Name",
                "name": "display_name",
                "type": "string",
                "default": "",
                "description": "New display name. Must be unique for the user."
            },
            {
                "displayName": "Account Type",
                "name": "type",
                "type": "options",
                "default": "",
                "description": "New type for the account.",
                "options": [
                    {
                        "name": "Cash",
                        "value": "cash"
                    },
                    {
                        "name": "Credit",
                        "value": "credit"
                    },
                    {
                        "name": "Investment",
                        "value": "investment"
                    },
                    {
                        "name": "Other asset",
                        "value": "other asset"
                    },
                    {
                        "name": "Other liability",
                        "value": "other liability"
                    },
                    {
                        "name": "Loan",
                        "value": "loan"
                    },
                    {
                        "name": "Real estate",
                        "value": "real estate"
                    },
                    {
                        "name": "Vehicle",
                        "value": "vehicle"
                    },
                    {
                        "name": "Cryptocurrency",
                        "value": "cryptocurrency"
                    },
                    {
                        "name": "Employee compensation",
                        "value": "employee compensation"
                    }
                ]
            },
            {
                "displayName": "Subtype",
                "name": "subtype",
                "type": "string",
                "default": "",
                "description": "New account subtype (e.g. \"checking\", \"savings\")."
            },
            {
                "displayName": "Balance",
                "name": "balance",
                "type": "string",
                "default": "",
                "description": "New balance as a number or decimal string."
            },
            {
                "displayName": "Currency",
                "name": "currency",
                "type": "options",
                "default": "",
                "description": "New three-letter lowercase ISO 4217 currency code.",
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
                "displayName": "Balance As Of",
                "name": "balance_as_of",
                "type": "string",
                "default": "",
                "description": "New date for the balance timestamp (YYYY-MM-DD or ISO 8601 datetime)."
            },
            {
                "displayName": "Status",
                "name": "status",
                "type": "options",
                "default": "",
                "description": "New status. If set to \"closed\", closed_on will be set to today if not provided.",
                "options": [
                    {
                        "name": "Active",
                        "value": "active"
                    },
                    {
                        "name": "Closed",
                        "value": "closed"
                    }
                ]
            },
            {
                "displayName": "Closed On",
                "name": "closed_on",
                "type": "string",
                "default": "",
                "description": "Date this account was closed (YYYY-MM-DD). Account must currently be closed or being set to closed."
            },
            {
                "displayName": "External ID",
                "name": "external_id",
                "type": "string",
                "default": "",
                "description": "User-defined external ID."
            },
            {
                "displayName": "Custom Metadata (JSON)",
                "name": "custom_metadata",
                "type": "json",
                "default": "",
                "description": "Optional JSON object with additional data related to this account."
            },
            {
                "displayName": "Exclude From Transactions",
                "name": "exclude_from_transactions",
                "type": "boolean",
                "default": false,
                "description": "If true, transactions may not be created or imported for this account."
            }
        ]
    },
];
//# sourceMappingURL=ManualAccountDescription.js.map