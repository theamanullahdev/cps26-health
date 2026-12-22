use anchor_lang::prelude::*;
use anchor_lang::system_program::{transfer, Transfer};

use crate::errors::BehestError;
use crate::state::*;

/// True when `record` is this program's PDA for (`tag`, `key`) and has been created.
pub fn is_registered(record: &AccountInfo, tag: &[u8], key: &Pubkey, program_id: &Pubkey) -> bool {
    let (expected, _) = Pubkey::find_program_address(&[tag, key.as_ref()], program_id);
    record.key() == expected && record.owner == program_id && !record.data_is_empty()
}

#[derive(Accounts)]
pub struct Initialize<'info> {
    #[account(mut)]
    pub admin: Signer<'info>,
    #[account(init, payer = admin, space = 8 + Config::INIT_SPACE, seeds = [b"config"], bump)]
    pub config: Account<'info, Config>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct AddDoctor<'info> {
    #[account(mut, address = config.admin @ BehestError::NotAdmin)]
    pub admin: Signer<'info>,
    #[account(seeds = [b"config"], bump = config.bump)]
    pub config: Account<'info, Config>,
    /// CHECK: the doctor's public key being verified; it does not sign here.
    pub doctor_key: UncheckedAccount<'info>,
    #[account(init, payer = admin, space = 8 + Doctor::INIT_SPACE, seeds = [b"doctor", doctor_key.key().as_ref()], bump)]
    pub doctor: Account<'info, Doctor>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct AddPayee<'info> {
    #[account(mut, address = config.admin @ BehestError::NotAdmin)]
    pub admin: Signer<'info>,
    #[account(seeds = [b"config"], bump = config.bump)]
    pub config: Account<'info, Config>,
    /// CHECK: the payee's wallet being verified.
    pub payee_key: UncheckedAccount<'info>,
    #[account(init, payer = admin, space = 8 + Payee::INIT_SPACE, seeds = [b"payee", payee_key.key().as_ref()], bump)]
    pub payee: Account<'info, Payee>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
#[instruction(id: u64)]
pub struct CreateFund<'info> {
    #[account(mut, address = config.admin @ BehestError::NotAdmin)]
    pub admin: Signer<'info>,
    #[account(seeds = [b"config"], bump = config.bump)]
    pub config: Account<'info, Config>,
    #[account(init, payer = admin, space = 8 + Fund::INIT_SPACE, seeds = [b"fund", id.to_le_bytes().as_ref()], bump)]
    pub fund: Account<'info, Fund>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct Donate<'info> {
    #[account(mut)]
    pub donor: Signer<'info>,
    #[account(mut, seeds = [b"fund", fund.id.to_le_bytes().as_ref()], bump = fund.bump)]
    pub fund: Account<'info, Fund>,
    pub system_program: Program<'info, System>,
}

pub fn donate(ctx: Context<Donate>, amount: u64) -> Result<()> {
    let cpi = Transfer { from: ctx.accounts.donor.to_account_info(), to: ctx.accounts.fund.to_account_info() };
    transfer(CpiContext::new(ctx.accounts.system_program.to_account_info(), cpi), amount)?;
    let fund = &mut ctx.accounts.fund;
    fund.total_in = fund.total_in.saturating_add(amount);
    emit!(Donated { fund: fund.key(), donor: ctx.accounts.donor.key(), amount });
    Ok(())
}

#[event]
pub struct Donated {
    pub fund: Pubkey,
    pub donor: Pubkey,
    pub amount: u64,
}
