use anchor_lang::prelude::*;

/// Who runs the registry and which server key may relay requests.
#[account]
#[derive(InitSpace)]
pub struct Config {
    pub admin: Pubkey,
    pub relayer: Pubkey,
    pub bump: u8,
}

/// A doctor whose key the registry has verified. Only these keys can issue prescriptions.
#[account]
#[derive(InitSpace)]
pub struct Doctor {
    pub key: Pubkey,
    #[max_len(48)]
    pub name: String,
    pub bump: u8,
}

/// A verified pharmacy, lab or hospital wallet. Money only ever goes to one of these.
#[account]
#[derive(InitSpace)]
pub struct Payee {
    pub key: Pubkey,
    #[max_len(48)]
    pub name: String,
    pub kind: u8, // 0 pharmacy, 1 lab, 2 hospital
    pub bump: u8,
}

/// A care fund (family wallet, charity pool, employer allowance). Holds lamports itself.
#[account]
#[derive(InitSpace)]
pub struct Fund {
    pub id: u64,
    pub authority: Pubkey,
    pub cap: u64,
    pub total_in: u64,
    pub total_out: u64,
    pub payouts: u32,
    pub bump: u8,
}

/// A signed prescription. Only fingerprints and counters live here, never patient data.
#[account]
#[derive(InitSpace)]
pub struct Prescription {
    pub id: [u8; 16],
    pub doctor: Pubkey,
    pub patient: [u8; 32],
    pub content: [u8; 32],
    pub fills_total: u8,
    pub fills_used: u8,
    pub max_per_fill: u64,
    pub issued_at: i64,
    pub bump: u8,
}

/// Proof that one payout was authorized: which fund, prescription, payee, amount, rail.
#[account]
#[derive(InitSpace)]
pub struct Receipt {
    pub fund: Pubkey,
    pub prescription: Pubkey,
    pub payee: Pubkey,
    pub amount: u64,
    pub fill: u8,
    pub rail: u8, // 0 on-chain transfer, 1 off-chain rail (Raast, JazzCash, card)
    pub settlement: [u8; 32],
    pub at: i64,
    pub bump: u8,
}
