use anchor_lang::prelude::*;

pub mod authorize;
pub mod errors;
pub mod prescribe;
pub mod registry;
pub mod state;

use authorize::*;
use errors::BehestError;
use prescribe::*;
use registry::*;

declare_id!("DfQJQ6ujUTkeexwW872phetVZMGxWeTDJ3seSaTWVQ8Z");

/// Behest: health money only moves against a verified doctor's signed order, to a verified provider.
#[program]
pub mod behest {
    use super::*;

    pub fn initialize(ctx: Context<Initialize>, relayer: Pubkey) -> Result<()> {
        let c = &mut ctx.accounts.config;
        c.admin = ctx.accounts.admin.key();
        c.relayer = relayer;
        c.bump = ctx.bumps.config;
        Ok(())
    }

    pub fn add_doctor(ctx: Context<AddDoctor>, name: String) -> Result<()> {
        require!(name.len() <= 48, BehestError::NameTooLong);
        let d = &mut ctx.accounts.doctor;
        d.key = ctx.accounts.doctor_key.key();
        d.name = name;
        d.bump = ctx.bumps.doctor;
        Ok(())
    }

    pub fn add_payee(ctx: Context<AddPayee>, name: String, kind: u8) -> Result<()> {
        require!(name.len() <= 48, BehestError::NameTooLong);
        let p = &mut ctx.accounts.payee;
        p.key = ctx.accounts.payee_key.key();
        p.name = name;
        p.kind = kind;
        p.bump = ctx.bumps.payee;
        Ok(())
    }

    pub fn create_fund(ctx: Context<CreateFund>, id: u64, cap: u64) -> Result<()> {
        let f = &mut ctx.accounts.fund;
        f.id = id;
        f.authority = ctx.accounts.admin.key();
        f.cap = cap;
        f.bump = ctx.bumps.fund;
        Ok(())
    }

    pub fn donate(ctx: Context<Donate>, amount: u64) -> Result<()> {
        registry::donate(ctx, amount)
    }

    pub fn issue_prescription(ctx: Context<IssuePrescription>, id: [u8; 16], patient: [u8; 32], content: [u8; 32], fills_total: u8, max_per_fill: u64) -> Result<()> {
        prescribe::issue(ctx, id, patient, content, fills_total, max_per_fill)
    }

    pub fn authorize(ctx: Context<Authorize>, content: [u8; 32], amount: u64, rail: u8, settlement: [u8; 32]) -> Result<()> {
        authorize::authorize(ctx, content, amount, rail, settlement)
    }
}
