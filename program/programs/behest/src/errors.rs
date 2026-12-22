use anchor_lang::prelude::*;

#[error_code]
pub enum BehestError {
    #[msg("Payee is not a verified pharmacy, lab or hospital")]
    PayeeNotVerified,
    #[msg("Request does not match the signed prescription")]
    NotOnPrescription,
    #[msg("All fills on this prescription are already used")]
    AlreadyDispensed,
    #[msg("Amount is over the fund or prescription limit")]
    OverLimit,
    #[msg("Fund does not hold enough to pay")]
    FundEmpty,
    #[msg("Only the registry admin can do this")]
    NotAdmin,
    #[msg("Only the relayer can submit requests")]
    NotRelayer,
    #[msg("Prescription needs at least one fill")]
    BadPrescription,
    #[msg("Signer is not a verified doctor")]
    DoctorNotVerified,
    #[msg("Name is too long")]
    NameTooLong,
}
