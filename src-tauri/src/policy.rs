use crate::{PolicyConfig, PaymentRequest, Result, AutoAgentError, PaymentFrequency};
use std::collections::HashMap;

#[derive(Debug, Clone)]
pub struct PolicyEngine {
    daily_spending_limits: HashMap<String, u64>, // identity_id -> daily_spent
    payment_counts: HashMap<String, u64>, // identity_id -> payment_count
    last_payment_times: HashMap<String, u64>, // identity_id -> timestamp
}

impl PolicyEngine {
    pub fn new() -> Self {
        PolicyEngine {
            daily_spending_limits: HashMap::new(),
            payment_counts: HashMap::new(),
            last_payment_times: HashMap::new(),
        }
    }

    pub fn validate_payment_request(
        &mut self,
        request: &PaymentRequest,
        policy: &PolicyConfig,
        current_time: u64,
    ) -> Result<bool> {
        // Validate recipient is in allowlist
        if !policy.recipients.contains(&request.recipient) {
            return Err(AutoAgentError::PolicyValidation(
                format!("Recipient {} not in allowlist", request.recipient)
            ));
        }

        // Validate token is allowed
        if !policy.allowed_tokens.contains(&request.token) {
            return Err(AutoAgentError::PolicyValidation(
                format!("Token {} not allowed", request.token)
            ));
        }

        // Validate amount against daily limit
        let daily_spent = self.daily_spending_limits.get(&request.identity_id).unwrap_or(&0);
        if *daily_spent + request.amount > policy.daily_limit {
            return Err(AutoAgentError::PolicyValidation(
                format!("Payment amount {} exceeds daily limit. Spent: {}, Limit: {}", 
                    request.amount, daily_spent, policy.daily_limit)
            ));
        }

        // Validate payment frequency
        self.validate_frequency(policy, &request.identity_id, current_time)?;

        // Validate time constraints
        self.validate_time_constraints(policy, current_time)?;

        Ok(true)
    }

    fn validate_frequency(
        &self,
        policy: &PolicyConfig,
        identity_id: &str,
        current_time: u64,
    ) -> Result<()> {
        if let Some(last_payment) = self.last_payment_times.get(identity_id) {
            let required_interval = match policy.frequency {
                PaymentFrequency::Daily => 24 * 60 * 60, // 24 hours in seconds
                PaymentFrequency::Weekly => 7 * 24 * 60 * 60, // 7 days in seconds
                PaymentFrequency::Monthly => 30 * 24 * 60 * 60, // 30 days in seconds
            };

            if current_time - last_payment < required_interval {
                return Err(AutoAgentError::PolicyValidation(
                    format!("Payment frequency violation: last payment was {} seconds ago", 
                        current_time - last_payment)
                ));
            }
        }

        Ok(())
    }

    fn validate_time_constraints(
        &self,
        policy: &PolicyConfig,
        current_time: u64,
    ) -> Result<()> {
        // Check if we're within the valid time period
        if let Some(start_date) = &policy.start_date {
            let start_timestamp = self.parse_date_to_timestamp(start_date)?;
            if current_time < start_timestamp {
                return Err(AutoAgentError::PolicyValidation(
                    "Payment before start date".to_string()
                ));
            }
        }

        if let Some(end_date) = &policy.end_date {
            let end_timestamp = self.parse_date_to_timestamp(end_date)?;
            if current_time > end_timestamp {
                return Err(AutoAgentError::PolicyValidation(
                    "Payment after end date".to_string()
                ));
            }
        }

        Ok(())
    }

    fn parse_date_to_timestamp(&self, date_str: &str) -> Result<u64> {
        // Simple date parsing - in a real implementation, use a proper date library
        // Expected format: "YYYY-MM-DD"
        let parts: Vec<&str> = date_str.split('-').collect();
        if parts.len() != 3 {
            return Err(AutoAgentError::PolicyValidation(
                "Invalid date format. Use YYYY-MM-DD".to_string()
            ));
        }

        let year: i32 = parts[0].parse().map_err(|_| {
            AutoAgentError::PolicyValidation("Invalid year".to_string())
        })?;
        
        let month: u32 = parts[1].parse().map_err(|_| {
            AutoAgentError::PolicyValidation("Invalid month".to_string())
        })?;
        
        let day: u32 = parts[2].parse().map_err(|_| {
            AutoAgentError::PolicyValidation("Invalid day".to_string())
        })?;

        // Simple timestamp calculation (mock)
        let timestamp = (year as u64 - 1970) * 365 * 24 * 60 * 60 +
                       (month as u64 - 1) * 30 * 24 * 60 * 60 +
                       (day as u64 - 1) * 24 * 60 * 60;

        Ok(timestamp)
    }

    pub fn record_payment(
        &mut self,
        request: &PaymentRequest,
        current_time: u64,
    ) -> Result<()> {
        // Update daily spending
        let daily_spent = self.daily_spending_limits
            .entry(request.identity_id.clone())
            .or_insert(0);
        *daily_spent += request.amount;

        // Update payment count
        let count = self.payment_counts
            .entry(request.identity_id.clone())
            .or_insert(0);
        *count += 1;

        // Update last payment time
        self.last_payment_times.insert(
            request.identity_id.clone(),
            current_time
        );

        Ok(())
    }

    pub fn get_payment_stats(&self, identity_id: &str) -> PaymentStats {
        PaymentStats {
            total_payments: *self.payment_counts.get(identity_id).unwrap_or(&0),
            total_amount: *self.daily_spending_limits.get(identity_id).unwrap_or(&0),
            last_payment_time: self.last_payment_times.get(identity_id).copied(),
        }
    }

    pub fn reset_daily_limits(&mut self) {
        self.daily_spending_limits.clear();
    }
}

#[derive(Debug, Clone)]
pub struct PaymentStats {
    pub total_payments: u64,
    pub total_amount: u64,
    pub last_payment_time: Option<u64>,
}

// Policy template generator
pub struct PolicyTemplate;

impl PolicyTemplate {
    pub fn salary_policy() -> PolicyConfig {
        PolicyConfig {
            daily_limit: 50_000, // $50k daily limit for salary payments
            allowed_tokens: vec!["0xA0b86a33E6441e0A421e56c1CBAe4b4c24f4Ab6c".to_string()], // USDC
            recipients: vec![],
            frequency: PaymentFrequency::Monthly,
            start_date: None,
            end_date: None,
        }
    }

    pub fn dao_treasury_policy() -> PolicyConfig {
        PolicyConfig {
            daily_limit: 100_000, // $100k daily limit for DAO operations
            allowed_tokens: vec![
                "0xA0b86a33E6441e0A421e56c1CBAe4b4c24f4Ab6c".to_string(), // USDC
                "0x6B175474E89094C44Da98b954EedeAC495271d0F".to_string(), // DAI
            ],
            recipients: vec![],
            frequency: PaymentFrequency::Weekly,
            start_date: None,
            end_date: None,
        }
    }

    pub fn subscription_policy() -> PolicyConfig {
        PolicyConfig {
            daily_limit: 10_000, // $10k daily limit for subscriptions
            allowed_tokens: vec!["0xA0b86a33E6441e0A421e56c1CBAe4b4c24f4Ab6c".to_string()], // USDC
            recipients: vec![],
            frequency: PaymentFrequency::Monthly,
            start_date: None,
            end_date: None,
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_policy_validation_success() {
        let mut engine = PolicyEngine::new();
        let policy = PolicyConfig {
            daily_limit: 1000,
            allowed_tokens: vec!["0xA0b86a33E6441e0A421e56c1CBAe4b4c24f4Ab6c".to_string()],
            recipients: vec!["0x123".to_string()],
            frequency: PaymentFrequency::Weekly,
            start_date: None,
            end_date: None,
        };

        let request = PaymentRequest {
            recipient: "0x123".to_string(),
            amount: 500,
            token: "0xA0b86a33E6441e0A421e56c1CBAe4b4c24f4Ab6c".to_string(),
            identity_id: "test_identity".to_string(),
        };

        let result = engine.validate_payment_request(&request, &policy, 1000000);
        assert!(result.is_ok());
        assert_eq!(result.unwrap(), true);
    }

    #[test]
    fn test_policy_validation_invalid_recipient() {
        let mut engine = PolicyEngine::new();
        let policy = PolicyConfig {
            daily_limit: 1000,
            allowed_tokens: vec!["0xA0b86a33E6441e0A421e56c1CBAe4b4c24f4Ab6c".to_string()],
            recipients: vec!["0x123".to_string()],
            frequency: PaymentFrequency::Weekly,
            start_date: None,
            end_date: None,
        };

        let request = PaymentRequest {
            recipient: "0x456".to_string(), // Not in allowlist
            amount: 500,
            token: "0xA0b86a33E6441e0A421e56c1CBAe4b4c24f4Ab6c".to_string(),
            identity_id: "test_identity".to_string(),
        };

        let result = engine.validate_payment_request(&request, &policy, 1000000);
        assert!(result.is_err());
    }

    #[test]
    fn test_policy_validation_exceeds_daily_limit() {
        let mut engine = PolicyEngine::new();
        let policy = PolicyConfig {
            daily_limit: 1000,
            allowed_tokens: vec!["0xA0b86a33E6441e0A421e56c1CBAe4b4c24f4Ab6c".to_string()],
            recipients: vec!["0x123".to_string()],
            frequency: PaymentFrequency::Weekly,
            start_date: None,
            end_date: None,
        };

        let request = PaymentRequest {
            recipient: "0x123".to_string(),
            amount: 1500, // Exceeds daily limit
            token: "0xA0b86a33E6441e0A421e56c1CBAe4b4c24f4Ab6c".to_string(),
            identity_id: "test_identity".to_string(),
        };

        let result = engine.validate_payment_request(&request, &policy, 1000000);
        assert!(result.is_err());
    }

    #[test]
    fn test_policy_templates() {
        let salary_policy = PolicyTemplate::salary_policy();
        assert_eq!(salary_policy.daily_limit, 50_000);
        assert_eq!(salary_policy.frequency, PaymentFrequency::Monthly);

        let dao_policy = PolicyTemplate::dao_treasury_policy();
        assert_eq!(dao_policy.daily_limit, 100_000);
        assert_eq!(dao_policy.frequency, PaymentFrequency::Weekly);

        let subscription_policy = PolicyTemplate::subscription_policy();
        assert_eq!(subscription_policy.daily_limit, 10_000);
        assert_eq!(subscription_policy.frequency, PaymentFrequency::Monthly);
    }
}
