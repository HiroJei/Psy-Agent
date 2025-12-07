use crate::{PaymentRequest, PolicyConfig, ZKProof, Result, AutoAgentError};

pub fn generate_mock_proof(_policy: &PolicyConfig, _request: &PaymentRequest) -> Result<ZKProof> {
    let proof = ZKProof {
        proof_data: vec![42; 64],
        public_inputs: vec!["compliant".to_string()],
        verification_key: "vk_mock_001".to_string(),
    };
    Ok(proof)
}

pub fn verify_mock_proof(proof: &ZKProof) -> Result<bool> {
    if proof.verification_key.starts_with("vk_mock_") {
        Ok(true)
    } else {
        Err(AutoAgentError::ProofGeneration("invalid verification key".to_string()))
    }
}

