"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.transactionFields = exports.transactionOperations = void 0;
exports.transactionOperations = [
    {
        displayName: 'Operation',
        name: 'operation',
        type: 'options',
        noDataExpression: true,
        displayOptions: {
            show: {
                resource: ['transaction'],
            },
        },
        options: [
            {
                name: 'Create',
                value: 'create',
                description: 'Create one or more transactions',
                action: 'Create transactions',
            },
            {
                name: 'Create Group',
                value: 'createGroup',
                description: 'Group multiple transactions',
                action: 'Create a transaction group',
            },
            {
                name: 'Delete',
                value: 'delete',
                description: 'Delete a single transaction',
                action: 'Delete a transaction',
            },
            {
                name: 'Delete Attachment',
                value: 'deleteAttachment',
                description: 'Delete a transaction attachment',
                action: 'Delete a transaction attachment',
            },
            {
                name: 'Delete Group',
                value: 'deleteGroup',
                description: 'Delete a transaction group',
                action: 'Delete a transaction group',
            },
            {
                name: 'Get',
                value: 'get',
                description: 'Get a single transaction by ID',
                action: 'Get a transaction',
            },
            {
                name: 'Get Attachment',
                value: 'getAttachment',
                description: 'Get a transaction attachment',
                action: 'Get a transaction attachment',
            },
            {
                name: 'Get Many',
                value: 'getAll',
                description: 'Get all transactions with optional filters',
                action: 'Get many transactions',
            },
            {
                name: 'Split',
                value: 'split',
                description: 'Split a transaction into parts',
                action: 'Split a transaction',
            },
            {
                name: 'Unsplit',
                value: 'unsplit',
                description: 'Remove split from a transaction',
                action: 'Unsplit a transaction',
            },
            {
                name: 'Update',
                value: 'update',
                description: 'Update a single transaction',
                action: 'Update a transaction',
            },
            {
                name: 'Upload Attachment',
                value: 'uploadAttachment',
                description: 'Upload an attachment to a transaction',
                action: 'Upload a transaction attachment',
            },
            {
                name: 'Update Many',
                value: 'updateMany',
                description: 'Update several transactions, one per input item',
                action: 'Update many transactions',
            },
            {
                name: 'Delete Many',
                value: 'deleteMany',
                description: 'Delete several transactions. This cannot be undone.',
                action: 'Delete many transactions',
            },
        ],
        default: 'create',
    },
];
exports.transactionFields = [
    {
        "displayName": "Transaction ID",
        "name": "transactionId",
        "type": "string",
        "required": true,
        "default": "",
        "description": "The ID of the transaction",
        "displayOptions": {
            "show": {
                "resource": [
                    "transaction"
                ],
                "operation": [
                    "updateMany",
                    "get",
                    "update",
                    "delete",
                    "split",
                    "unsplit"
                ]
            }
        }
    },
    {
        "displayName": "Date",
        "name": "date",
        "type": "string",
        "default": "",
        "description": "Date of the transaction in ISO 8601 format (YYYY-MM-DD).",
        "displayOptions": {
            "show": {
                "resource": [
                    "transaction"
                ],
                "operation": [
                    "create"
                ]
            }
        },
        "required": true,
        "placeholder": "2024-01-15"
    },
    {
        "displayName": "Amount",
        "name": "amount",
        "type": "string",
        "default": "",
        "description": "Numeric amount without currency symbol (e.g. 4.25 for $4.25). Negative for credits.",
        "displayOptions": {
            "show": {
                "resource": [
                    "transaction"
                ],
                "operation": [
                    "create"
                ]
            }
        },
        "required": true,
        "placeholder": "25.00"
    },
    {
        "displayName": "Payee",
        "name": "payee",
        "type": "string",
        "default": "",
        "description": "Payee or merchant name. Not sent when empty.",
        "displayOptions": {
            "show": {
                "resource": [
                    "transaction"
                ],
                "operation": [
                    "create"
                ]
            }
        }
    },
    {
        "displayName": "Create in Bulk",
        "name": "createInBulk",
        "type": "boolean",
        "noDataExpression": true,
        "default": false,
        "description": "Whether to send all input items together, up to 500 transactions per request, instead of one request per item. Apply Rules, Skip Duplicates and Skip Balance Update must then be the same on every item. Returns one item per request.",
        "displayOptions": {
            "show": {
                "resource": [
                    "transaction"
                ],
                "operation": [
                    "create"
                ]
            }
        }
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
                    "transaction"
                ],
                "operation": [
                    "create"
                ]
            }
        },
        "options": [
            {
                "displayName": "Original Payee Name",
                "name": "original_name",
                "type": "string",
                "default": "",
                "description": "Original payee name. Defaults to Payee when omitted."
            },
            {
                "displayName": "Currency",
                "name": "currency",
                "type": "options",
                "default": "",
                "description": "Three-letter lowercase ISO 4217 currency code (e.g. \"usd\"). Defaults to the account primary currency.",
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
                "displayName": "Category ID",
                "name": "category_id",
                "type": "string",
                "default": "",
                "description": "Unique identifier of the category to assign."
            },
            {
                "displayName": "Notes",
                "name": "notes",
                "type": "string",
                "default": "",
                "description": "Notes for the transaction."
            },
            {
                "displayName": "Status",
                "name": "status",
                "type": "options",
                "default": "",
                "description": "Transaction status.",
                "options": [
                    {
                        "name": "Reviewed",
                        "value": "reviewed"
                    },
                    {
                        "name": "Unreviewed",
                        "value": "unreviewed"
                    }
                ]
            },
            {
                "displayName": "External ID",
                "name": "external_id",
                "type": "string",
                "default": "",
                "description": "User-defined external ID for deduplication (requires manual_account_id)."
            },
            {
                "displayName": "Manual Account ID",
                "name": "manual_account_id",
                "type": "string",
                "default": "",
                "description": "ID of the manual account to associate with this transaction."
            },
            {
                "displayName": "Plaid Account ID",
                "name": "plaid_account_id",
                "type": "string",
                "default": "",
                "description": "ID of the Plaid account to associate with this transaction. Cannot be combined with Manual Account ID."
            },
            {
                "displayName": "Tag IDs",
                "name": "tag_ids",
                "type": "string",
                "default": "",
                "description": "Comma-separated list of tag IDs to assign to the transaction."
            },
            {
                "displayName": "Recurring Item ID",
                "name": "recurring_id",
                "type": "string",
                "default": "",
                "description": "ID of the recurring item to link to this transaction."
            },
            {
                "displayName": "Custom Metadata (JSON)",
                "name": "custom_metadata",
                "type": "json",
                "default": "",
                "description": "Optional JSON object with additional transaction data. The stringified object must not exceed 4096 characters."
            },
            {
                "displayName": "Apply Rules",
                "name": "apply_rules",
                "type": "boolean",
                "default": false,
                "description": "If true, any rules associated with the manual_account_id will be applied to the transaction."
            },
            {
                "displayName": "Skip Duplicates",
                "name": "skip_duplicates",
                "type": "boolean",
                "default": false,
                "description": "If true, flag transactions as duplicates if they share the same date, payee, amount, and account."
            },
            {
                "displayName": "Skip Balance Update",
                "name": "skip_balance_update",
                "type": "boolean",
                "default": false,
                "description": "If true, the balance of the associated manual account will not be updated."
            }
        ]
    },
    {
        "displayName": "Date",
        "name": "date",
        "type": "string",
        "default": "",
        "description": "Date for the new grouped transaction in ISO 8601 format (YYYY-MM-DD).",
        "displayOptions": {
            "show": {
                "resource": [
                    "transaction"
                ],
                "operation": [
                    "createGroup"
                ]
            }
        },
        "required": true,
        "placeholder": "2024-01-15"
    },
    {
        "displayName": "Payee",
        "name": "payee",
        "type": "string",
        "default": "",
        "description": "Payee for the new grouped transaction.",
        "displayOptions": {
            "show": {
                "resource": [
                    "transaction"
                ],
                "operation": [
                    "createGroup"
                ]
            }
        },
        "required": true
    },
    {
        "displayName": "Transaction IDs",
        "name": "ids",
        "type": "string",
        "default": "",
        "description": "Comma-separated list of existing transaction IDs to group. Split and recurring transactions may not be grouped.",
        "displayOptions": {
            "show": {
                "resource": [
                    "transaction"
                ],
                "operation": [
                    "createGroup"
                ]
            }
        },
        "required": true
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
                    "transaction"
                ],
                "operation": [
                    "createGroup"
                ]
            }
        },
        "options": [
            {
                "displayName": "Category ID",
                "name": "category_id",
                "type": "string",
                "default": "",
                "description": "ID of an existing category to assign to the grouped transaction."
            },
            {
                "displayName": "Notes",
                "name": "notes",
                "type": "string",
                "default": "",
                "description": "Notes for the grouped transaction."
            },
            {
                "displayName": "Status",
                "name": "status",
                "type": "options",
                "default": "",
                "description": "Status of the grouped transaction.",
                "options": [
                    {
                        "name": "Reviewed",
                        "value": "reviewed"
                    },
                    {
                        "name": "Unreviewed",
                        "value": "unreviewed"
                    }
                ]
            },
            {
                "displayName": "Tag IDs",
                "name": "tag_ids",
                "type": "string",
                "default": "",
                "description": "Comma-separated list of tag IDs to assign to the grouped transaction."
            }
        ]
    },
    {
        "displayName": "File ID",
        "name": "fileId",
        "type": "string",
        "default": "",
        "description": "ID of the attachment file to delete.",
        "displayOptions": {
            "show": {
                "resource": [
                    "transaction"
                ],
                "operation": [
                    "deleteAttachment"
                ]
            }
        },
        "required": true
    },
    {
        "displayName": "Group ID",
        "name": "groupId",
        "type": "string",
        "default": "",
        "description": "Transaction ID of the group parent to delete.",
        "displayOptions": {
            "show": {
                "resource": [
                    "transaction"
                ],
                "operation": [
                    "deleteGroup"
                ]
            }
        },
        "required": true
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
                    "transaction"
                ],
                "operation": [
                    "get"
                ]
            }
        },
        "options": [
            {
                "displayName": "Include Files",
                "name": "include_files",
                "type": "boolean",
                "default": false,
                "description": "Whether to include the files attached to the transaction. The API includes them when this option is not added."
            }
        ]
    },
    {
        "displayName": "File ID",
        "name": "fileId",
        "type": "string",
        "default": "",
        "description": "ID of the attachment file.",
        "displayOptions": {
            "show": {
                "resource": [
                    "transaction"
                ],
                "operation": [
                    "getAttachment"
                ]
            }
        },
        "required": true
    },
    {
        "displayName": "Return All",
        "name": "returnAll",
        "type": "boolean",
        "default": false,
        "description": "Whether to return all results or only up to a given limit",
        "displayOptions": {
            "show": {
                "resource": [
                    "transaction"
                ],
                "operation": [
                    "getAll"
                ]
            }
        }
    },
    {
        "displayName": "Limit",
        "name": "limit",
        "type": "number",
        "default": 1000,
        "description": "Max number of results to return",
        "typeOptions": {
            "minValue": 1,
            "maxValue": 2000
        },
        "displayOptions": {
            "show": {
                "resource": [
                    "transaction"
                ],
                "operation": [
                    "getAll"
                ],
                "returnAll": [
                    false
                ]
            }
        }
    },
    {
        "displayName": "Offset",
        "name": "offset",
        "type": "number",
        "default": 0,
        "description": "Number of matching results to skip before returning results",
        "typeOptions": {
            "minValue": 0
        },
        "displayOptions": {
            "show": {
                "resource": [
                    "transaction"
                ],
                "operation": [
                    "getAll"
                ],
                "returnAll": [
                    false
                ]
            }
        }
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
                    "transaction"
                ],
                "operation": [
                    "getAll"
                ]
            }
        },
        "options": [
            {
                "displayName": "Start Date",
                "name": "start_date",
                "type": "string",
                "default": "",
                "description": "Beginning of the time period to fetch transactions for (YYYY-MM-DD).",
                "placeholder": "2024-01-01"
            },
            {
                "displayName": "End Date",
                "name": "end_date",
                "type": "string",
                "default": "",
                "description": "End of the time period to fetch transactions for (YYYY-MM-DD). Required if start_date is set.",
                "placeholder": "2024-12-31"
            },
            {
                "displayName": "Created Since",
                "name": "created_since",
                "type": "string",
                "default": "",
                "description": "Filter to transactions created after this timestamp. Accepts YYYY-MM-DD or ISO 8601 datetime.",
                "placeholder": "2024-01-01"
            },
            {
                "displayName": "Updated Since",
                "name": "updated_since",
                "type": "string",
                "default": "",
                "description": "Filter to transactions updated after this timestamp. Accepts YYYY-MM-DD or ISO 8601 datetime.",
                "placeholder": "2024-01-01"
            },
            {
                "displayName": "Category ID",
                "name": "category_id",
                "type": "string",
                "default": "",
                "description": "Filter to transactions associated with the specified category ID. Also matches category groups. Set to 0 to filter for uncategorized."
            },
            {
                "displayName": "Tag ID",
                "name": "tag_id",
                "type": "string",
                "default": "",
                "description": "Filter to transactions that have a tag with the specified Tag ID."
            },
            {
                "displayName": "Recurring ID",
                "name": "recurring_id",
                "type": "string",
                "default": "",
                "description": "Filter to transactions associated with the specified Recurring Item ID."
            },
            {
                "displayName": "Plaid Account ID",
                "name": "plaid_account_id",
                "type": "string",
                "default": "",
                "description": "Filter to transactions associated with the specified Plaid account ID. Set to 0 to omit Plaid transactions."
            },
            {
                "displayName": "Manual Account ID",
                "name": "manual_account_id",
                "type": "string",
                "default": "",
                "description": "Filter to transactions associated with the specified manual account ID. Set to 0 to omit manual account transactions."
            },
            {
                "displayName": "Status",
                "name": "status",
                "type": "options",
                "default": "",
                "description": "Filter to transactions with the specified status.",
                "options": [
                    {
                        "name": "Reviewed",
                        "value": "reviewed"
                    },
                    {
                        "name": "Unreviewed",
                        "value": "unreviewed"
                    },
                    {
                        "name": "Delete pending",
                        "value": "delete_pending"
                    }
                ]
            },
            {
                "displayName": "Is Group Parent",
                "name": "is_group_parent",
                "type": "boolean",
                "default": false,
                "description": "If true, return only transaction groups (parent transactions)."
            },
            {
                "displayName": "Is Pending",
                "name": "is_pending",
                "type": "boolean",
                "default": false,
                "description": "If true, return only pending transactions. If false, return only non-pending transactions."
            },
            {
                "displayName": "Include Pending",
                "name": "include_pending",
                "type": "boolean",
                "default": false,
                "description": "By default, pending transactions are excluded. Set to true to include imported transactions with a pending status."
            },
            {
                "displayName": "Include Metadata",
                "name": "include_metadata",
                "type": "boolean",
                "default": false,
                "description": "If true, include custom and Plaid metadata in the response."
            },
            {
                "displayName": "Include Split Parents",
                "name": "include_split_parents",
                "type": "boolean",
                "default": false,
                "description": "By default, transactions that were split are not included. Set to true to include them."
            },
            {
                "displayName": "Include Group Children",
                "name": "include_group_children",
                "type": "boolean",
                "default": false,
                "description": "By default, individual transactions that joined a transaction group are not included. Set to true to include them."
            },
            {
                "displayName": "Include Children",
                "name": "include_children",
                "type": "boolean",
                "default": false,
                "description": "If true, include the children property containing split or grouped child transactions."
            },
            {
                "displayName": "Include Files",
                "name": "include_files",
                "type": "boolean",
                "default": false,
                "description": "If true, include the files property containing a list of attached files for each transaction."
            }
        ]
    },
    {
        "displayName": "Child Transactions (JSON)",
        "name": "child_transactions",
        "type": "json",
        "default": "[]",
        "description": "JSON array of child transactions. The sum of amounts must match the parent transaction amount. Each item needs at minimum an \"amount\" field.",
        "displayOptions": {
            "show": {
                "resource": [
                    "transaction"
                ],
                "operation": [
                    "split"
                ]
            }
        },
        "required": true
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
                    "transaction"
                ],
                "operation": [
                    "update"
                ]
            }
        },
        "options": [
            {
                "displayName": "Date",
                "name": "date",
                "type": "string",
                "default": "",
                "description": "Date of the transaction in ISO 8601 format (YYYY-MM-DD)."
            },
            {
                "displayName": "Amount",
                "name": "amount",
                "type": "string",
                "default": "",
                "description": "Numeric amount without currency symbol."
            },
            {
                "displayName": "Payee",
                "name": "payee",
                "type": "string",
                "default": "",
                "description": "New payee for the transaction."
            },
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
                "displayName": "Category ID",
                "name": "category_id",
                "type": "string",
                "default": "",
                "description": "Category to assign. Set to null to clear."
            },
            {
                "displayName": "Notes",
                "name": "notes",
                "type": "string",
                "default": "",
                "description": "New notes. Set to empty string to clear."
            },
            {
                "displayName": "Status",
                "name": "status",
                "type": "options",
                "default": "",
                "description": "Transaction status.",
                "options": [
                    {
                        "name": "Reviewed",
                        "value": "reviewed"
                    },
                    {
                        "name": "Unreviewed",
                        "value": "unreviewed"
                    }
                ]
            },
            {
                "displayName": "Recurring Item ID",
                "name": "recurring_id",
                "type": "string",
                "default": "",
                "description": "ID of a recurring item to associate. Set to null to clear."
            },
            {
                "displayName": "Tag IDs (replace)",
                "name": "tag_ids",
                "type": "string",
                "default": "",
                "description": "Comma-separated tag IDs. Overwrites any existing tags on the transaction."
            },
            {
                "displayName": "Tag IDs (add)",
                "name": "additional_tag_ids",
                "type": "string",
                "default": "",
                "description": "Comma-separated tag IDs to add without replacing existing tags."
            },
            {
                "displayName": "External ID",
                "name": "external_id",
                "type": "string",
                "default": "",
                "description": "User-defined external ID (requires manual_account_id)."
            },
            {
                "displayName": "Manual Account ID",
                "name": "manual_account_id",
                "type": "string",
                "default": "",
                "description": "ID of the manual account. Set to null to disassociate."
            },
            {
                "displayName": "Plaid Account ID",
                "name": "plaid_account_id",
                "type": "string",
                "default": "",
                "description": "ID of the Plaid account to associate. If set, manual_account_id may not also be set."
            },
            {
                "displayName": "Custom Metadata (JSON)",
                "name": "custom_metadata",
                "type": "json",
                "default": "",
                "description": "User-defined JSON data that can be set or cleared via the API."
            },
            {
                "displayName": "Update Balance",
                "name": "update_balance",
                "type": "boolean",
                "default": false,
                "description": "Set to false to skip updating the account's balance when changing the transaction."
            }
        ]
    },
    {
        "displayName": "Transaction ID",
        "name": "uploadTransactionId",
        "type": "string",
        "default": "",
        "description": "ID of the transaction to attach the file to.",
        "displayOptions": {
            "show": {
                "resource": [
                    "transaction"
                ],
                "operation": [
                    "uploadAttachment"
                ]
            }
        },
        "required": true
    },
    {
        "displayName": "Input Binary Field",
        "name": "binaryPropertyName",
        "type": "string",
        "default": "data",
        "description": "Name of the binary property on the input item containing the file to upload (from an upstream node like HTTP Request or Read Binary File). Max 10MB.",
        "displayOptions": {
            "show": {
                "resource": [
                    "transaction"
                ],
                "operation": [
                    "uploadAttachment"
                ]
            }
        },
        "required": true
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
                    "transaction"
                ],
                "operation": [
                    "uploadAttachment"
                ]
            }
        },
        "options": [
            {
                "displayName": "Notes",
                "name": "notes",
                "type": "string",
                "default": "",
                "description": "Optional notes about the file."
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
                    "transaction"
                ],
                "operation": [
                    "updateMany"
                ]
            }
        },
        "options": [
            {
                "displayName": "Date",
                "name": "date",
                "type": "string",
                "default": "",
                "description": "Date of the transaction in ISO 8601 format (YYYY-MM-DD)."
            },
            {
                "displayName": "Amount",
                "name": "amount",
                "type": "string",
                "default": "",
                "description": "Numeric amount without currency symbol."
            },
            {
                "displayName": "Payee",
                "name": "payee",
                "type": "string",
                "default": "",
                "description": "New payee for the transaction."
            },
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
                "displayName": "Category ID",
                "name": "category_id",
                "type": "string",
                "default": "",
                "description": "Category to assign. Pass null from an expression to clear."
            },
            {
                "displayName": "Notes",
                "name": "notes",
                "type": "string",
                "default": "",
                "description": "New notes. Pass null from an expression to clear."
            },
            {
                "displayName": "Status",
                "name": "status",
                "type": "options",
                "default": "",
                "description": "Transaction status.",
                "options": [
                    {
                        "name": "Reviewed",
                        "value": "reviewed"
                    },
                    {
                        "name": "Unreviewed",
                        "value": "unreviewed"
                    }
                ]
            },
            {
                "displayName": "Recurring Item ID",
                "name": "recurring_id",
                "type": "string",
                "default": "",
                "description": "ID of a recurring item to associate. Pass null from an expression to clear."
            },
            {
                "displayName": "Tag IDs (replace)",
                "name": "tag_ids",
                "type": "string",
                "default": "",
                "description": "Comma-separated tag IDs. Overwrites any existing tags on the transaction."
            },
            {
                "displayName": "Tag IDs (add)",
                "name": "additional_tag_ids",
                "type": "string",
                "default": "",
                "description": "Comma-separated tag IDs to add without replacing existing tags."
            },
            {
                "displayName": "External ID",
                "name": "external_id",
                "type": "string",
                "default": "",
                "description": "User-defined external ID (requires manual_account_id)."
            },
            {
                "displayName": "Manual Account ID",
                "name": "manual_account_id",
                "type": "string",
                "default": "",
                "description": "ID of the manual account. Pass null from an expression to disassociate."
            },
            {
                "displayName": "Plaid Account ID",
                "name": "plaid_account_id",
                "type": "string",
                "default": "",
                "description": "ID of the Plaid account to associate. If set, manual_account_id may not also be set."
            },
            {
                "displayName": "Custom Metadata (JSON)",
                "name": "custom_metadata",
                "type": "json",
                "default": "",
                "description": "User-defined JSON data to set. Pass null from an expression to clear."
            }
        ]
    },
    {
        "displayName": "Transaction IDs",
        "name": "ids",
        "type": "string",
        "default": "",
        "description": "One transaction ID, a comma-separated list, or an array from an expression. The IDs from all input items are combined, up to 500 per request. The delete cannot be undone.",
        "displayOptions": {
            "show": {
                "resource": [
                    "transaction"
                ],
                "operation": [
                    "deleteMany"
                ]
            }
        },
        "required": true
    },
];
//# sourceMappingURL=TransactionDescription.js.map