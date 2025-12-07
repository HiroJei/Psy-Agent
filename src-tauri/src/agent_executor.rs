use crate::{PolicyEngine, PolicyConfig, PaymentRequest, Result};
use crate::prover::{generate_mock_proof, verify_mock_proof};

pub fn execute_payment(
    policy: &PolicyConfig,
    request: &PaymentRequest,
    current_time: u64,
) -> Result<()> {
    let mut engine = PolicyEngine::new();
    engine.validate_payment_request(request, policy, current_time)?;
    let proof = generate_mock_proof(policy, request)?;
    let _ = verify_mock_proof(&proof)?;
    engine.record_payment(request, current_time)?;
    Ok(())
}

