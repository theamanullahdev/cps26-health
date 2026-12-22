use anchor_lang::prelude::*;

use crate::errors::BehestError;
use crate::registry::is_registered;
use crate::state::*;

#[derive(Accounts)]
pub struct Authorize<'info> {
    /// The server key that relays a request. It can ask; the checks below decide.
    #[account(mut, address = config.relayer @ BehestError::NotRelayer)]
    pub relayer: Signer<'info>,
    #[account(seeds = [b"config"], bump = config.bump)]
    pub config: Account<'info, Config>,
    #[account(mut, seeds = [b"fund", fund.id.to_le_bytes().as_ref()], bump = fund.bump)]
    pub fund: Account<'info, Fund>,
    #[account(mut, seeds = [b"rx", prescription.id.as_ref()], bump = prescription.bump)]
    pub prescription: Account<'info, Prescription>,
    /// CHECK: destination wallet; only paid if `payee_record` proves it is verified.
    #[account(mut)]
    pub payee_wallet: UncheckedAccount<'info>,
    /// CHECK: registry record for `payee_wallet`; checked in the handler for a clear error.
    pub payee_record: UncheckedAccount<'info>,
    #[account(init, payer = relayer, space = 8 + Receipt::INIT_SPACE,
        seeds = [b"receipt", prescription.key().as_ref(), &[prescription.fills_used]], bump)]
    pub receipt: Account<'info, Receipt>,
    pub system_program: Program<'info, System>,
}

/// Checks run in the same order the app shows them: payee, prescription, fills, limit, balance.
pub fn authorize(ctx: Context<Authorize>, content: [u8; 32], amount: u64, rail: u8, settlement: [u8; 32]) -> Result<()> {
    let payee = ctx.accounts.payee_wallet.key();
    require!(is_registered(&ctx.accounts.payee_record, b"payee", &payee, ctx.program_id), BehestError::PayeeNotVerified);

    let rx = &mut ctx.accounts.prescription;
    require!(rx.content == content, BehestError::NotOnPrescription);
    require!(rx.fills_used < rx.fills_total, BehestError::AlreadyDispensed);

    let fund = &mut ctx.accounts.fund;
    require!(amount <= rx.max_per_fill && amount <= fund.cap, BehestError::OverLimit);

    if rail == 0 {
        let info = fund.to_account_info();
        let floor = Rent::get()?.minimum_balance(info.data_len());
        require!(info.lamports().saturating_sub(floor) >= amount, BehestError::FundEmpty);
        info.sub_lamports(amount)?;
        ctx.accounts.payee_wallet.add_lamports(amount)?;
    }

    let fill = rx.fills_used;
    rx.fills_used += 1;
    fund.total_out = fund.total_out.saturating_add(amount);
    fund.payouts += 1;

    let r = &mut ctx.accounts.receipt;
    r.fund = fund.key();
    r.prescription = rx.key();
    r.payee = payee;
    r.amount = amount;
    r.fill = fill;
    r.rail = rail;
    r.settlement = settlement;
    r.at = Clock::get()?.unix_timestamp;
    r.bump = ctx.bumps.receipt;
    emit!(Authorized { receipt: r.key(), prescription: rx.key(), payee, amount, rail });
    Ok(())
}

#[event]
pub struct Authorized {
    pub receipt: Pubkey,
    pub prescription: Pubkey,
    pub payee: Pubkey,
    pub amount: u64,
    pub rail: u8,
}
