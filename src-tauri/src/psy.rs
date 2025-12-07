use crate::{PolicyConfig, PaymentRequest, ZKProof, Result};

pub trait PsySdk {
    fn create_identity(&self, policy: &PolicyConfig, identity_type: &str) -> Result<String>;
    fn submit_proof(&self, identity_id: &str, proof: &ZKProof) -> Result<bool>;
    fn execute_payment(&self, request: &PaymentRequest, proof: &ZKProof) -> Result<String>;
}

pub struct MockPsySdk;

impl PsySdk for MockPsySdk {
    fn create_identity(&self, policy: &PolicyConfig, identity_type: &str) -> Result<String> {
        let _ = (policy, identity_type);
        Ok(format!("sdkey_mock_{}", std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).unwrap().as_secs()))
    }

    fn submit_proof(&self, _identity_id: &str, _proof: &ZKProof) -> Result<bool> {
        Ok(true)
    }

    fn execute_payment(&self, request: &PaymentRequest, _proof: &ZKProof) -> Result<String> {
        let tx = format!("tx_mock_{}_{}", request.identity_id, request.recipient);
        Ok(tx)
    }
}

