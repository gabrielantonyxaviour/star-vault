# StarVault - Local Testing & Deployment Guide

## Current Status ✅

### What's Built:
- ✅ Soroban smart contract (`star_vault.wasm` compiled)
- ✅ React + TypeScript frontend
- ✅ All dependencies and configurations
- ✅ Code pushed to GitHub

### What's NOT Done Yet:
- ❌ Contract NOT deployed to Stellar network
- ❌ Frontend NOT connected to real contract (using localStorage mock)
- ❌ Need to deploy contract to testnet/mainnet

---

## Step 1: Clone the Repository Locally

```bash
git clone https://github.com/gabrielantonyxaviour/star-vault.git
cd star-vault
```

---

## Step 2: Install Prerequisites

### Required:
1. **Rust & Cargo**
   ```bash
   curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
   rustup target add wasm32-unknown-unknown
   ```

2. **Node.js 18+**
   ```bash
   # Download from https://nodejs.org/
   node --version  # Should be 18+
   ```

3. **Stellar CLI** (for deployment)
   ```bash
   cargo install --locked stellar-cli --features opt
   ```

---

## Step 3: Test Smart Contract Locally

```bash
cd contracts/vault

# Build the contract
cargo build --target wasm32-unknown-unknown --release

# Run tests
cargo test

# The WASM file will be at:
# target/wasm32-unknown-unknown/release/star_vault.wasm
```

---

## Step 4: Deploy Contract to Stellar Testnet

### A. Configure Stellar CLI

```bash
# Create a new identity (or use existing)
stellar keys generate alice --network testnet

# Fund your account with testnet XLM
# Visit: https://laboratory.stellar.org/#account-creator?network=test
# Or use: stellar keys fund alice --network testnet
```

### B. Deploy the Contract

```bash
cd contracts/vault

# Deploy to testnet
stellar contract deploy \
  --wasm target/wasm32-unknown-unknown/release/star_vault.wasm \
  --source alice \
  --network testnet

# This will output a CONTRACT_ID like:
# CBVR...XXXX (save this!)
```

### C. Initialize the Contract

```bash
# Replace CONTRACT_ID with your deployed contract ID
stellar contract invoke \
  --id <CONTRACT_ID> \
  --source alice \
  --network testnet \
  -- initialize
```

---

## Step 5: Setup Frontend

```bash
cd frontend

# Install dependencies
npm install

# Create .env file
cp .env.example .env
```

### Edit `.env` file:
```bash
VITE_STELLAR_PUBLIC_KEY=<YOUR_PUBLIC_KEY>
VITE_CONTRACT_ADDRESS=<CONTRACT_ID_FROM_STEP_4>
```

---

## Step 6: Update Frontend to Use Real Contract

You need to update `frontend/src/hooks/useVaultContract.ts` to use the Stellar SDK instead of localStorage mock.

### Install Stellar SDK:
```bash
cd frontend
npm install @stellar/stellar-sdk
```

### Update the hook (simplified example):
```typescript
import * as StellarSDK from '@stellar/stellar-sdk';

// Replace localStorage calls with actual contract invocations
// Example:
const server = new StellarSDK.Horizon.Server('https://horizon-testnet.stellar.org');
const contract = new StellarSDK.Contract(contractAddress);
```

---

## Step 7: Run the Frontend

```bash
cd frontend
npm run dev

# Visit http://localhost:3000
```

---

## Step 8: Test the Complete Flow

1. **Connect Wallet**
   - Install Freighter wallet extension
   - Connect to testnet
   - Fund with testnet XLM

2. **Test Deposit**
   - Enter amount (e.g., 100 XLM)
   - Click "Deposit to Vault"
   - Approve transaction in Freighter

3. **Check Balance**
   - Should see your deposit
   - Yield should accrue over time

4. **Test Withdraw**
   - Enter amount
   - Click "Withdraw from Vault"
   - Approve transaction

---

## Quick Test Commands Summary

```bash
# 1. Clone
git clone https://github.com/gabrielantonyxaviour/star-vault.git
cd star-vault

# 2. Build contract
cd contracts/vault
cargo test
cargo build --target wasm32-unknown-unknown --release

# 3. Deploy (requires Stellar CLI)
stellar contract deploy \
  --wasm target/wasm32-unknown-unknown/release/star_vault.wasm \
  --source alice \
  --network testnet

# 4. Setup frontend
cd ../../frontend
npm install
cp .env.example .env
# Edit .env with your keys and contract ID

# 5. Run
npm run dev
```

---

## Important Notes

### Current Frontend Limitations:
The frontend currently uses **localStorage for demo purposes**. To make it production-ready:

1. Replace mock contract calls in `useVaultContract.ts`
2. Add proper Stellar SDK integration
3. Handle transaction signing with Freighter
4. Add error handling for network issues

### Contract Functions Available:
- `initialize()` - Set up the vault
- `deposit(user, amount)` - Deposit XLM
- `withdraw(user, amount)` - Withdraw XLM
- `balance(user)` - Get balance + yield
- `calculate_yield(user)` - Get accrued yield
- `total_deposits()` - Get TVL

---

## Troubleshooting

### Contract build fails:
```bash
rustup target add wasm32-unknown-unknown
```

### npm install fails:
```bash
rm -rf node_modules package-lock.json
npm install
```

### Stellar CLI not found:
```bash
cargo install --locked stellar-cli --features opt
```

### Need testnet XLM:
Visit https://laboratory.stellar.org/#account-creator?network=test

---

## Next Steps for Production

1. ✅ Deploy contract to testnet
2. ✅ Test all functions
3. ✅ Update frontend with real SDK calls
4. ✅ Audit contract security
5. ✅ Deploy to mainnet
6. ✅ Update frontend .env for mainnet

---

**Need Help?**
- Stellar Docs: https://developers.stellar.org/
- Soroban Docs: https://soroban.stellar.org/
- Discord: https://discord.gg/stellardev
