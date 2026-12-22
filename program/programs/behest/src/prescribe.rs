use anchor_lang::prelude::*;

use crate::errors::BehestError;
use crate::registry::is_registered;
use crate::state::*;

#[derive(Accounts)]
#[instruction(id: [u8; 16])]
pub struct IssuePrescription<'info> {
    /// The doctor signs with their own key. The relayer only pays the rent.
    pub doctor: Signer<'info>,
    #[account(mut)]
    pub payer: Signer<'info>,
    /// CHECK: must be the registry record for `doctor`; checked in the handler for a clear error.
    pub doctor_record: UncheckedAccount<'info>,
    #[account(init, payer = payer, space = 8 + Prescription::INIT_SPACE, seeds = [b"rx", id.as_ref()], bump)]
    pub prescription: Account<'info, Prescription>,
    pub system_program: Program<'info, System>,
}

pub fn issue(ctx: Context<IssuePrescription>, id: [u8; 16], patient: [u8; 32], content: [u8; 32], fills_total: u8, max_per_fill: u64) -> Result<()> {
    let doctor = ctx.accounts.doctor.key();
    require!(is_registered(&ctx.accounts.doctor_record, b"doctor", &doctor, ctx.program_id), BehestError::DoctorNotVerified);
    require!(fills_total > 0, BehestError::BadPrescription);
    let rx = &mut ctx.accounts.prescription;
    rx.id = id;
    rx.doctor = doctor;
    rx.patient = patient;
    rx.content = content;
    rx.fills_total = fills_total;
    rx.fills_used = 0;
    rx.max_per_fill = max_per_fill;
    rx.issued_at = Clock::get()?.unix_timestamp;
    rx.bump = ctx.bumps.prescription;
    emit!(Prescribed { prescription: rx.key(), doctor, content });
    Ok(())
}

#[event]
pub struct Prescribed {
    pub prescription: Pubkey,
    pub doctor: Pubkey,
    pub content: [u8; 32],
}
