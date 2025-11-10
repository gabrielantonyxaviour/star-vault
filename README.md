# ⭐ StarVault

A decentralized vault application built on the Stellar blockchain for the Stellar hackathon. Deposit your XLM tokens and earn passive yield with a beautiful, user-friendly interface.

## Features

- 💰 Deposit and withdraw XLM tokens
- 📈 Earn 5% APY on your deposits
- 🔒 Secure smart contract on Stellar (Soroban)
- ⚡ Fast and low-cost transactions
- 🎨 Modern, responsive UI with React and Tailwind CSS

## Tech Stack

### Smart Contract
- Soroban (Stellar's smart contract platform)
- Rust
- Cargo

### Frontend
- React 18
- TypeScript
- Vite
- Tailwind CSS
- Stellar SDK

## Project Structure

```
star-vault/
├── contracts/
│   └── vault/
│       ├── src/
│       │   └── lib.rs          # Soroban smart contract
│       └── Cargo.toml
└── frontend/
    ├── src/
    │   ├── components/         # React components
    │   ├── hooks/              # Custom React hooks
    │   ├── App.tsx
    │   └── main.tsx
    ├── package.json
    └── vite.config.ts
```

## 🚀 Quick Start (Clone & Test Locally)

### Step 1: Clone the Repository
```bash
git clone https://github.com/gabrielantonyxaviour/star-vault.git
cd star-vault
```

### Step 2: Install Prerequisites
- **Rust & Cargo**: `curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh`
- **wasm32 target**: `rustup target add wasm32-unknown-unknown`
- **Node.js 18+**: https://nodejs.org/
- **Stellar CLI**: `cargo install --locked stellar-cli --features opt`

### Step 3: Run Automated Tests
```bash
# Run all tests (contract + frontend build)
./scripts/test-local.sh
```

Or test manually:

**Test Smart Contract:**
```bash
cd contracts/vault
cargo test                                              # Run unit tests
cargo build --target wasm32-unknown-unknown --release  # Build WASM
```

**Test Frontend:**
```bash
cd frontend
npm install
npm run build  # TypeScript check
npm run dev    # Start dev server
```

### Step 4: Deploy to Stellar Testnet

**Option A: Automated (Recommended)**
```bash
./scripts/deploy.sh
# Follow the prompts to deploy and initialize
```

**Option B: Manual**
```bash
# Generate identity
stellar keys generate alice --network testnet

# Fund testnet account
stellar keys fund alice --network testnet

# Deploy contract
stellar contract deploy \
  --wasm contracts/vault/target/wasm32-unknown-unknown/release/star_vault.wasm \
  --source alice \
  --network testnet

# Initialize (use CONTRACT_ID from above)
stellar contract invoke \
  --id <CONTRACT_ID> \
  --source alice \
  --network testnet \
  -- initialize
```

### Step 5: Setup Frontend
```bash
cd frontend
cp .env.example .env
# Edit .env and add:
# VITE_STELLAR_PUBLIC_KEY=<your_public_key>
# VITE_CONTRACT_ADDRESS=<contract_id_from_deployment>
```

### Step 6: Run the App
```bash
npm run dev
# Visit http://localhost:3000
```

## ⚠️ Important Notes

### Current Implementation Status:
- ✅ Smart contract fully implemented and tested
- ✅ Frontend UI complete with all components
- ✅ WASM contract compiled (7.5KB)
- ⚠️ Contract NOT deployed to network yet
- ⚠️ Frontend uses localStorage mock (not real contract calls)

### To Make Production-Ready:
1. Deploy contract using `./scripts/deploy.sh`
2. Update `frontend/src/hooks/useVaultContract.ts` to use real Stellar SDK calls
3. Replace localStorage with actual contract invocations
4. Add proper transaction signing with Freighter wallet

See **[DEPLOYMENT.md](DEPLOYMENT.md)** for detailed deployment and production setup instructions.

## Smart Contract Functions

- `initialize()` - Initialize the vault with default yield rate
- `deposit(user, amount)` - Deposit tokens into the vault
- `withdraw(user, amount)` - Withdraw tokens from the vault
- `balance(user)` - Get user's balance including accrued yield
- `calculate_yield(user)` - Calculate accrued yield for a user
- `total_deposits()` - Get total value locked in the vault
- `yield_rate()` - Get current yield rate in basis points

## License

MIT

## Built for Stellar Hackathon 2025
