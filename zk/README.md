# ZK Policy Circuit

- Circuit: `zk/policy.circom`
- Inputs: `amount`, `daily_limit`, `recipient_idx`, `token_idx`, `last_time`, `now_time`, `interval`
- Output: `out` (1 if compliant)

Build steps (local):
- Install `circom` and `snarkjs`
- Compile: `circom policy.circom --r1cs --wasm --sym`
- Setup and prove: `snarkjs` groth16 setup, prove, and verify

Integrate:
- Replace Rust mock prover with wasm witness generation and snarkjs proof verification.
