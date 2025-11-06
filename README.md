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

## Getting Started

### Prerequisites

- Rust and Cargo
- Node.js 18+
- Stellar CLI (optional)

### Smart Contract

1. Build the smart contract:
```bash
cd contracts/vault
cargo build --target wasm32-unknown-unknown --release
```

2. The compiled WASM file will be in `target/wasm32-unknown-unknown/release/`

### Frontend

1. Install dependencies:
```bash
cd frontend
npm install
```

2. Create a `.env` file:
```bash
cp .env.example .env
```

3. Add your Stellar credentials to `.env`:
```
VITE_STELLAR_PUBLIC_KEY=your_public_key
VITE_STELLAR_SECRET_PHRASE=your_secret_phrase
VITE_CONTRACT_ADDRESS=your_contract_address
```

4. Start the development server:
```bash
npm run dev
```

5. Open http://localhost:3000 in your browser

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
