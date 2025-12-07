use serde::{Deserialize, Serialize};
use sha2::{Sha256, Digest};
use std::collections::HashMap;

pub mod sdkey;
pub mod policy;
pub mod prover;
pub mod types;
pub mod agent_executor;
pub mod psy;

pub use sdkey::*;
pub use policy::*;
pub use prover::*;
pub use types::*;
pub use agent_executor::*;
pub use psy::*;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PaymentIdentity {
    pub id: String,
    pub name: String,
    pub identity_type: IdentityType,
    pub sdkey_id: String,
    pub policy: PolicyConfig,
    pub is_active: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub enum IdentityType {
    Salary,
    DaoTreasury,
    Subscription,
    Custom,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PolicyConfig {
    pub daily_limit: u64,
    pub allowed_tokens: Vec<String>,
    pub recipients: Vec<String>,
    pub frequency: PaymentFrequency,
    pub start_date: Option<String>,
    pub end_date: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
pub enum PaymentFrequency {
    Daily,
    Weekly,
    Monthly,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PaymentRequest {
    pub recipient: String,
    pub amount: u64,
    pub token: String,
    pub identity_id: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ZKProof {
    pub proof_data: Vec<u8>,
    pub public_inputs: Vec<String>,
    pub verification_key: String,
}

#[derive(Debug, thiserror::Error)]
pub enum AutoAgentError {
    #[error("Policy validation failed: {0}")]
    PolicyValidation(String),
    
    #[error("ZK proof generation failed: {0}")]
    ProofGeneration(String),
    
    #[error("SDKey operation failed: {0}")]
    SDKeyError(String),
    
    #[error("Payment execution failed: {0}")]
    PaymentExecution(String),
}

pub type Result<T> = std::result::Result<T, AutoAgentError>;

// Mock implementation of Psy Protocol SDK functions
pub fn initialize_psy_sdk() -> Result<()> {
    // In a real implementation, this would initialize the Psy Protocol SDK
    Ok(())
}

pub fn generate_sdkey(policy: &PolicyConfig) -> Result<String> {
    // Mock implementation - in real app, this would use Psy SDK
    let policy_hash = hash_policy(policy);
    let timestamp = std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .unwrap()
        .as_secs();
    
    Ok(format!("sdkey_{}_{}", policy_hash, timestamp))
}

fn hash_policy(policy: &PolicyConfig) -> String {
    let policy_json = serde_json::to_string(policy).unwrap();
    let mut hasher = Sha256::new();
    hasher.update(policy_json.as_bytes());
    format!("{:x}", hasher.finalize())[..16].to_string()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_policy_hashing() {
        let policy = PolicyConfig {
            daily_limit: 1000,
            allowed_tokens: vec!["0xA0b86a33E6441e0A421e56c1CBAe4b4c24f4Ab6c".to_string()],
            recipients: vec!["0x123".to_string(), "0x456".to_string()],
            frequency: PaymentFrequency::Weekly,
            start_date: None,
            end_date: None,
        };

        let hash = hash_policy(&policy);
        assert_eq!(hash.len(), 16);
    }

    #[test]
    fn test_sdkey_generation() {
        let policy = PolicyConfig {
            daily_limit: 1000,
            allowed_tokens: vec!["0xA0b86a33E6441e0A421e56c1CBAe4b4c24f4Ab6c".to_string()],
            recipients: vec!["0x123".to_string()],
            frequency: PaymentFrequency::Weekly,
            start_date: None,
            end_date: None,
        };

        let result = generate_sdkey(&policy);
        assert!(result.is_ok());
        let sdkey = result.unwrap();
        assert!(sdkey.starts_with("sdkey_"));
    }
}
