use crate::{PolicyConfig, Result, AutoAgentError};
use serde::{Deserialize, Serialize};
use sha2::{Sha256, Digest};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SDKey {
    pub id: String,
    pub public_key: Vec<u8>,
    pub private_key: Vec<u8>,
    pub policy_hash: String,
    pub metadata: SDKeyMetadata,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SDKeyMetadata {
    pub created_at: u64,
    pub identity_type: String,
    pub permissions: Vec<String>,
    pub delegation_rules: DelegationRules,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct DelegationRules {
    pub can_delegate: bool,
    pub max_delegation_depth: u32,
    pub allowed_delegate_types: Vec<String>,
}

impl SDKey {
    pub fn new(policy: &PolicyConfig, identity_type: &str) -> Result<Self> {
        let timestamp = std::time::SystemTime::now()
            .duration_since(std::time::UNIX_EPOCH)
            .unwrap()
            .as_secs();

        let policy_hash = Self::hash_policy(policy);
        let keypair = Self::generate_keypair();
        
        let id = format!("sdkey_{}_{}", policy_hash, timestamp);
        
        Ok(SDKey {
            id,
            public_key: keypair.0,
            private_key: keypair.1,
            policy_hash,
            metadata: SDKeyMetadata {
                created_at: timestamp,
                identity_type: identity_type.to_string(),
                permissions: Self::derive_permissions(policy, identity_type),
                delegation_rules: Self::derive_delegation_rules(policy),
            },
        })
    }

    pub fn verify_policy_compliance(&self, policy: &PolicyConfig) -> Result<bool> {
        let current_hash = Self::hash_policy(policy);
        Ok(current_hash == self.policy_hash)
    }

    pub fn can_perform_action(&self, action: &str) -> bool {
        self.metadata.permissions.contains(&action.to_string())
    }

    pub fn can_delegate_to(&self, delegate_type: &str) -> bool {
        if !self.metadata.delegation_rules.can_delegate {
            return false;
        }
        
        self.metadata.delegation_rules.allowed_delegate_types
            .contains(&delegate_type.to_string())
    }

    fn hash_policy(policy: &PolicyConfig) -> String {
        let policy_json = serde_json::to_string(policy).unwrap();
        let mut hasher = Sha256::new();
        hasher.update(policy_json.as_bytes());
        format!("{:x}", hasher.finalize())[..32].to_string()
    }

    fn generate_keypair() -> (Vec<u8>, Vec<u8>) {
        // In a real implementation, this would generate a proper cryptographic keypair
        // For now, we'll use mock keys
        let public_key = vec![0u8; 32];
        let private_key = vec![1u8; 32];
        (public_key, private_key)
    }

    fn derive_permissions(policy: &PolicyConfig, identity_type: &str) -> Vec<String> {
        let mut permissions = vec!["view".to_string(), "execute_payment".to_string()];
        
        match identity_type {
            "dao_treasury" => {
                permissions.push("delegate_management".to_string());
                permissions.push("treasury_operations".to_string());
            }
            "salary" => {
                permissions.push("batch_payments".to_string());
                permissions.push("schedule_management".to_string());
            }
            "subscription" => {
                permissions.push("recurring_payments".to_string());
                permissions.push("customer_management".to_string());
            }
            _ => {
                permissions.push("custom_operations".to_string());
            }
        }
        
        permissions
    }

    fn derive_delegation_rules(policy: &PolicyConfig) -> DelegationRules {
        DelegationRules {
            can_delegate: true,
            max_delegation_depth: 3,
            allowed_delegate_types: vec![
                "ai_agent".to_string(),
                "service_account".to_string(),
                "sub_identity".to_string(),
            ],
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct DelegationRequest {
    pub delegator_id: String,
    pub delegatee_id: String,
    pub permissions: Vec<String>,
    pub validity_period: Option<(u64, u64)>, // (start, end) timestamps
}

pub struct SDKeyRegistry {
    keys: std::collections::HashMap<String, SDKey>,
    delegations: std::collections::HashMap<String, Vec<DelegationRequest>>,
}

impl SDKeyRegistry {
    pub fn new() -> Self {
        SDKeyRegistry {
            keys: std::collections::HashMap::new(),
            delegations: std::collections::HashMap::new(),
        }
    }

    pub fn register_key(&mut self, key: SDKey) -> Result<String> {
        let key_id = key.id.clone();
        self.keys.insert(key_id.clone(), key);
        Ok(key_id)
    }

    pub fn get_key(&self, key_id: &str) -> Option<&SDKey> {
        self.keys.get(key_id)
    }

    pub fn delegate_permissions(
        &mut self,
        delegator_id: &str,
        delegatee_id: &str,
        permissions: Vec<String>,
        validity_period: Option<(u64, u64)>,
    ) -> Result<()> {
        let delegator = self.keys.get(delegator_id)
            .ok_or_else(|| AutoAgentError::SDKeyError("Delegator not found".to_string()))?;

        if !delegator.can_delegate_to("ai_agent") {
            return Err(AutoAgentError::SDKeyError(
                "Delegator cannot delegate to AI agents".to_string()
            ));
        }

        // Verify delegator has all requested permissions
        for permission in &permissions {
            if !delegator.can_perform_action(permission) {
                return Err(AutoAgentError::SDKeyError(
                    format!("Delegator lacks permission: {}", permission)
                ));
            }
        }

        let delegation = DelegationRequest {
            delegator_id: delegator_id.to_string(),
            delegatee_id: delegatee_id.to_string(),
            permissions,
            validity_period,
        };

        self.delegations
            .entry(delegator_id.to_string())
            .or_insert_with(Vec::new)
            .push(delegation);

        Ok(())
    }

    pub fn get_delegations(&self, delegator_id: &str) -> Option<&Vec<DelegationRequest>> {
        self.delegations.get(delegator_id)
    }

    pub fn is_delegation_valid(
        &self,
        delegator_id: &str,
        delegatee_id: &str,
        permission: &str,
        current_time: u64,
    ) -> bool {
        if let Some(delegations) = self.delegations.get(delegator_id) {
            for delegation in delegations {
                if delegation.delegatee_id == delegatee_id
                    && delegation.permissions.contains(&permission.to_string())
                {
                    if let Some((start, end)) = delegation.validity_period {
                        if current_time >= start && current_time <= end {
                            return true;
                        }
                    } else {
                        return true;
                    }
                }
            }
        }
        false
    }
}

impl Default for SDKeyRegistry {
    fn default() -> Self {
        Self::new()
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_sdkey_creation() {
        let policy = PolicyConfig {
            daily_limit: 1000,
            allowed_tokens: vec!["0xA0b86a33E6441e0A421e56c1CBAe4b4c24f4Ab6c".to_string()],
            recipients: vec!["0x123".to_string()],
            frequency: crate::PaymentFrequency::Weekly,
            start_date: None,
            end_date: None,
        };

        let result = SDKey::new(&policy, "salary");
        assert!(result.is_ok());
        
        let sdkey = result.unwrap();
        assert!(sdkey.id.starts_with("sdkey_"));
        assert_eq!(sdkey.metadata.identity_type, "salary");
    }

    #[test]
    fn test_delegation() {
        let mut registry = SDKeyRegistry::new();
        
        let policy = PolicyConfig {
            daily_limit: 1000,
            allowed_tokens: vec!["0xA0b86a33E6441e0A421e56c1CBAe4b4c24f4Ab6c".to_string()],
            recipients: vec!["0x123".to_string()],
            frequency: crate::PaymentFrequency::Weekly,
            start_date: None,
            end_date: None,
        };

        let delegator = SDKey::new(&policy, "dao_treasury").unwrap();
        let delegator_id = delegator.id.clone();
        registry.register_key(delegator).unwrap();

        let result = registry.delegate_permissions(
            &delegator_id,
            "agent_123",
            vec!["execute_payment".to_string()],
            None,
        );
        
        assert!(result.is_ok());
        
        let is_valid = registry.is_delegation_valid(
            &delegator_id,
            "agent_123",
            "execute_payment",
            1234567890,
        );
        
        assert!(is_valid);
    }
}