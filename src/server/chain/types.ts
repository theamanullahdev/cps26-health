/**
 * Program IDL in camelCase format in order to be used in JS/TS.
 *
 * Note that this is only a type helper and is not the actual IDL. The original
 * IDL can be found at `target/idl/behest.json`.
 */
export type Behest = {
  "address": "DfQJQ6ujUTkeexwW872phetVZMGxWeTDJ3seSaTWVQ8Z",
  "metadata": {
    "name": "behest",
    "version": "0.1.0",
    "spec": "0.1.0",
    "description": "Behest: authorization layer for health payouts"
  },
  "docs": [
    "Behest: health money only moves against a verified doctor's signed order, to a verified provider."
  ],
  "instructions": [
    {
      "name": "addDoctor",
      "discriminator": [
        79,
        195,
        205,
        116,
        208,
        136,
        89,
        161
      ],
      "accounts": [
        {
          "name": "admin",
          "writable": true,
          "signer": true
        },
        {
          "name": "config",
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  99,
                  111,
                  110,
                  102,
                  105,
                  103
                ]
              }
            ]
          }
        },
        {
          "name": "doctorKey"
        },
        {
          "name": "doctor",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  100,
                  111,
                  99,
                  116,
                  111,
                  114
                ]
              },
              {
                "kind": "account",
                "path": "doctorKey"
              }
            ]
          }
        },
        {
          "name": "systemProgram",
          "address": "11111111111111111111111111111111"
        }
      ],
      "args": [
        {
          "name": "name",
          "type": "string"
        }
      ]
    },
    {
      "name": "addPayee",
      "discriminator": [
        248,
        28,
        137,
        95,
        9,
        128,
        223,
        82
      ],
      "accounts": [
        {
          "name": "admin",
          "writable": true,
          "signer": true
        },
        {
          "name": "config",
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  99,
                  111,
                  110,
                  102,
                  105,
                  103
                ]
              }
            ]
          }
        },
        {
          "name": "payeeKey"
        },
        {
          "name": "payee",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  112,
                  97,
                  121,
                  101,
                  101
                ]
              },
              {
                "kind": "account",
                "path": "payeeKey"
              }
            ]
          }
        },
        {
          "name": "systemProgram",
          "address": "11111111111111111111111111111111"
        }
      ],
      "args": [
        {
          "name": "name",
          "type": "string"
        },
        {
          "name": "kind",
          "type": "u8"
        }
      ]
    },
    {
      "name": "authorize",
      "discriminator": [
        173,
        193,
        102,
        210,
        219,
        137,
        113,
        120
      ],
      "accounts": [
        {
          "name": "relayer",
          "docs": [
            "The server key that relays a request. It can ask; the checks below decide."
          ],
          "writable": true,
          "signer": true
        },
        {
          "name": "config",
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  99,
                  111,
                  110,
                  102,
                  105,
                  103
                ]
              }
            ]
          }
        },
        {
          "name": "fund",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  102,
                  117,
                  110,
                  100
                ]
              },
              {
                "kind": "account",
                "path": "fund.id",
                "account": "fund"
              }
            ]
          }
        },
        {
          "name": "prescription",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  114,
                  120
                ]
              },
              {
                "kind": "account",
                "path": "prescription.id",
                "account": "prescription"
              }
            ]
          }
        },
        {
          "name": "payeeWallet",
          "writable": true
        },
        {
          "name": "payeeRecord"
        },
        {
          "name": "receipt",
          "writable": true
        },
        {
          "name": "systemProgram",
          "address": "11111111111111111111111111111111"
        }
      ],
      "args": [
        {
          "name": "content",
          "type": {
            "array": [
              "u8",
              32
            ]
          }
        },
        {
          "name": "amount",
          "type": "u64"
        },
        {
          "name": "rail",
          "type": "u8"
        },
        {
          "name": "settlement",
          "type": {
            "array": [
              "u8",
              32
            ]
          }
        }
      ]
    },
    {
      "name": "createFund",
      "discriminator": [
        38,
        128,
        18,
        11,
        203,
        0,
        153,
        21
      ],
      "accounts": [
        {
          "name": "admin",
          "writable": true,
          "signer": true
        },
        {
          "name": "config",
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  99,
                  111,
                  110,
                  102,
                  105,
                  103
                ]
              }
            ]
          }
        },
        {
          "name": "fund",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  102,
                  117,
                  110,
                  100
                ]
              },
              {
                "kind": "arg",
                "path": "id"
              }
            ]
          }
        },
        {
          "name": "systemProgram",
          "address": "11111111111111111111111111111111"
        }
      ],
      "args": [
        {
          "name": "id",
          "type": "u64"
        },
        {
          "name": "cap",
          "type": "u64"
        }
      ]
    },
    {
      "name": "donate",
      "discriminator": [
        121,
        186,
        218,
        211,
        73,
        70,
        196,
        180
      ],
      "accounts": [
        {
          "name": "donor",
          "writable": true,
          "signer": true
        },
        {
          "name": "fund",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  102,
                  117,
                  110,
                  100
                ]
              },
              {
                "kind": "account",
                "path": "fund.id",
                "account": "fund"
              }
            ]
          }
        },
        {
          "name": "systemProgram",
          "address": "11111111111111111111111111111111"
        }
      ],
      "args": [
        {
          "name": "amount",
          "type": "u64"
        }
      ]
    },
    {
      "name": "initialize",
      "discriminator": [
        175,
        175,
        109,
        31,
        13,
        152,
        155,
        237
      ],
      "accounts": [
        {
          "name": "admin",
          "writable": true,
          "signer": true
        },
        {
          "name": "config",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  99,
                  111,
                  110,
                  102,
                  105,
                  103
                ]
              }
            ]
          }
        },
        {
          "name": "systemProgram",
          "address": "11111111111111111111111111111111"
        }
      ],
      "args": [
        {
          "name": "relayer",
          "type": "pubkey"
        }
      ]
    },
    {
      "name": "issuePrescription",
      "discriminator": [
        160,
        93,
        87,
        188,
        30,
        1,
        222,
        88
      ],
      "accounts": [
        {
          "name": "doctor",
          "docs": [
            "The doctor signs with their own key. The relayer only pays the rent."
          ],
          "signer": true
        },
        {
          "name": "payer",
          "writable": true,
          "signer": true
        },
        {
          "name": "doctorRecord"
        },
        {
          "name": "prescription",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  114,
                  120
                ]
              },
              {
                "kind": "arg",
                "path": "id"
              }
            ]
          }
        },
        {
          "name": "systemProgram",
          "address": "11111111111111111111111111111111"
        }
      ],
      "args": [
        {
          "name": "id",
          "type": {
            "array": [
              "u8",
              16
            ]
          }
        },
        {
          "name": "patient",
          "type": {
            "array": [
              "u8",
              32
            ]
          }
        },
        {
          "name": "content",
          "type": {
            "array": [
              "u8",
              32
            ]
          }
        },
        {
          "name": "fillsTotal",
          "type": "u8"
        },
        {
          "name": "maxPerFill",
          "type": "u64"
        }
      ]
    }
  ],
  "accounts": [
    {
      "name": "config",
      "discriminator": [
        155,
        12,
        170,
        224,
        30,
        250,
        204,
        130
      ]
    },
    {
      "name": "doctor",
      "discriminator": [
        162,
        178,
        42,
        216,
        185,
        32,
        68,
        183
      ]
    },
    {
      "name": "fund",
      "discriminator": [
        62,
        128,
        183,
        208,
        91,
        31,
        212,
        209
      ]
    },
    {
      "name": "payee",
      "discriminator": [
        55,
        185,
        7,
        92,
        94,
        200,
        10,
        246
      ]
    },
    {
      "name": "prescription",
      "discriminator": [
        43,
        110,
        88,
        57,
        223,
        111,
        195,
        251
      ]
    },
    {
      "name": "receipt",
      "discriminator": [
        39,
        154,
        73,
        106,
        80,
        102,
        145,
        153
      ]
    }
  ],
  "events": [
    {
      "name": "authorized",
      "discriminator": [
        118,
        46,
        103,
        253,
        101,
        118,
        6,
        128
      ]
    },
    {
      "name": "donated",
      "discriminator": [
        12,
        83,
        251,
        183,
        39,
        211,
        125,
        44
      ]
    },
    {
      "name": "prescribed",
      "discriminator": [
        198,
        21,
        77,
        192,
        159,
        8,
        242,
        51
      ]
    }
  ],
  "errors": [
    {
      "code": 6000,
      "name": "payeeNotVerified",
      "msg": "Payee is not a verified pharmacy, lab or hospital"
    },
    {
      "code": 6001,
      "name": "notOnPrescription",
      "msg": "Request does not match the signed prescription"
    },
    {
      "code": 6002,
      "name": "alreadyDispensed",
      "msg": "All fills on this prescription are already used"
    },
    {
      "code": 6003,
      "name": "overLimit",
      "msg": "Amount is over the fund or prescription limit"
    },
    {
      "code": 6004,
      "name": "fundEmpty",
      "msg": "Fund does not hold enough to pay"
    },
    {
      "code": 6005,
      "name": "notAdmin",
      "msg": "Only the registry admin can do this"
    },
    {
      "code": 6006,
      "name": "notRelayer",
      "msg": "Only the relayer can submit requests"
    },
    {
      "code": 6007,
      "name": "badPrescription",
      "msg": "Prescription needs at least one fill"
    },
    {
      "code": 6008,
      "name": "doctorNotVerified",
      "msg": "Signer is not a verified doctor"
    },
    {
      "code": 6009,
      "name": "nameTooLong",
      "msg": "Name is too long"
    }
  ],
  "types": [
    {
      "name": "authorized",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "receipt",
            "type": "pubkey"
          },
          {
            "name": "prescription",
            "type": "pubkey"
          },
          {
            "name": "payee",
            "type": "pubkey"
          },
          {
            "name": "amount",
            "type": "u64"
          },
          {
            "name": "rail",
            "type": "u8"
          }
        ]
      }
    },
    {
      "name": "config",
      "docs": [
        "Who runs the registry and which server key may relay requests."
      ],
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "admin",
            "type": "pubkey"
          },
          {
            "name": "relayer",
            "type": "pubkey"
          },
          {
            "name": "bump",
            "type": "u8"
          }
        ]
      }
    },
    {
      "name": "doctor",
      "docs": [
        "A doctor whose key the registry has verified. Only these keys can issue prescriptions."
      ],
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "key",
            "type": "pubkey"
          },
          {
            "name": "name",
            "type": "string"
          },
          {
            "name": "bump",
            "type": "u8"
          }
        ]
      }
    },
    {
      "name": "donated",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "fund",
            "type": "pubkey"
          },
          {
            "name": "donor",
            "type": "pubkey"
          },
          {
            "name": "amount",
            "type": "u64"
          }
        ]
      }
    },
    {
      "name": "fund",
      "docs": [
        "A care fund (family wallet, charity pool, employer allowance). Holds lamports itself."
      ],
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "id",
            "type": "u64"
          },
          {
            "name": "authority",
            "type": "pubkey"
          },
          {
            "name": "cap",
            "type": "u64"
          },
          {
            "name": "totalIn",
            "type": "u64"
          },
          {
            "name": "totalOut",
            "type": "u64"
          },
          {
            "name": "payouts",
            "type": "u32"
          },
          {
            "name": "bump",
            "type": "u8"
          }
        ]
      }
    },
    {
      "name": "payee",
      "docs": [
        "A verified pharmacy, lab or hospital wallet. Money only ever goes to one of these."
      ],
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "key",
            "type": "pubkey"
          },
          {
            "name": "name",
            "type": "string"
          },
          {
            "name": "kind",
            "type": "u8"
          },
          {
            "name": "bump",
            "type": "u8"
          }
        ]
      }
    },
    {
      "name": "prescribed",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "prescription",
            "type": "pubkey"
          },
          {
            "name": "doctor",
            "type": "pubkey"
          },
          {
            "name": "content",
            "type": {
              "array": [
                "u8",
                32
              ]
            }
          }
        ]
      }
    },
    {
      "name": "prescription",
      "docs": [
        "A signed prescription. Only fingerprints and counters live here, never patient data."
      ],
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "id",
            "type": {
              "array": [
                "u8",
                16
              ]
            }
          },
          {
            "name": "doctor",
            "type": "pubkey"
          },
          {
            "name": "patient",
            "type": {
              "array": [
                "u8",
                32
              ]
            }
          },
          {
            "name": "content",
            "type": {
              "array": [
                "u8",
                32
              ]
            }
          },
          {
            "name": "fillsTotal",
            "type": "u8"
          },
          {
            "name": "fillsUsed",
            "type": "u8"
          },
          {
            "name": "maxPerFill",
            "type": "u64"
          },
          {
            "name": "issuedAt",
            "type": "i64"
          },
          {
            "name": "bump",
            "type": "u8"
          }
        ]
      }
    },
    {
      "name": "receipt",
      "docs": [
        "Proof that one payout was authorized: which fund, prescription, payee, amount, rail."
      ],
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "fund",
            "type": "pubkey"
          },
          {
            "name": "prescription",
            "type": "pubkey"
          },
          {
            "name": "payee",
            "type": "pubkey"
          },
          {
            "name": "amount",
            "type": "u64"
          },
          {
            "name": "fill",
            "type": "u8"
          },
          {
            "name": "rail",
            "type": "u8"
          },
          {
            "name": "settlement",
            "type": {
              "array": [
                "u8",
                32
              ]
            }
          },
          {
            "name": "at",
            "type": "i64"
          },
          {
            "name": "bump",
            "type": "u8"
          }
        ]
      }
    }
  ]
};
