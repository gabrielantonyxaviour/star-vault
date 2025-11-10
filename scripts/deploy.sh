#!/bin/bash

# StarVault Deployment Script
# This script helps deploy the StarVault contract to Stellar testnet

set -e

echo "🌟 StarVault Deployment Script"
echo "================================"
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if stellar CLI is installed
if ! command -v stellar &> /dev/null; then
    echo -e "${RED}❌ Stellar CLI not found!${NC}"
    echo "Install it with: cargo install --locked stellar-cli --features opt"
    exit 1
fi

echo -e "${GREEN}✅ Stellar CLI found${NC}"

# Check if WASM file exists
WASM_FILE="contracts/vault/target/wasm32-unknown-unknown/release/star_vault.wasm"
if [ ! -f "$WASM_FILE" ]; then
    echo -e "${YELLOW}⚠️  WASM file not found. Building contract...${NC}"
    cd contracts/vault
    cargo build --target wasm32-unknown-unknown --release
    cd ../..
    echo -e "${GREEN}✅ Contract built successfully${NC}"
else
    echo -e "${GREEN}✅ WASM file found${NC}"
fi

# Ask for network
echo ""
echo "Select network:"
echo "1) Testnet (recommended for testing)"
echo "2) Mainnet (production)"
read -p "Enter choice (1 or 2): " network_choice

if [ "$network_choice" == "1" ]; then
    NETWORK="testnet"
else
    NETWORK="mainnet"
fi

echo -e "${YELLOW}📡 Using network: $NETWORK${NC}"

# Ask for identity name
echo ""
read -p "Enter Stellar identity name (or create new): " IDENTITY

# Check if identity exists
if ! stellar keys address "$IDENTITY" &> /dev/null; then
    echo -e "${YELLOW}Creating new identity: $IDENTITY${NC}"
    stellar keys generate "$IDENTITY" --network "$NETWORK"

    if [ "$NETWORK" == "testnet" ]; then
        echo -e "${YELLOW}Funding testnet account...${NC}"
        stellar keys fund "$IDENTITY" --network "$NETWORK" || echo -e "${YELLOW}Auto-funding failed. Please fund manually at https://laboratory.stellar.org/${NC}"
    fi
else
    echo -e "${GREEN}✅ Using existing identity: $IDENTITY${NC}"
fi

# Get public key
PUBLIC_KEY=$(stellar keys address "$IDENTITY")
echo -e "${GREEN}Public Key: $PUBLIC_KEY${NC}"

# Deploy contract
echo ""
echo -e "${YELLOW}🚀 Deploying contract to $NETWORK...${NC}"

CONTRACT_ID=$(stellar contract deploy \
    --wasm "$WASM_FILE" \
    --source "$IDENTITY" \
    --network "$NETWORK" 2>&1 | tail -n 1)

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ Contract deployed successfully!${NC}"
    echo -e "${GREEN}Contract ID: $CONTRACT_ID${NC}"
else
    echo -e "${RED}❌ Deployment failed${NC}"
    exit 1
fi

# Initialize contract
echo ""
read -p "Initialize contract now? (y/n): " init_choice

if [ "$init_choice" == "y" ]; then
    echo -e "${YELLOW}Initializing contract...${NC}"
    stellar contract invoke \
        --id "$CONTRACT_ID" \
        --source "$IDENTITY" \
        --network "$NETWORK" \
        -- initialize

    if [ $? -eq 0 ]; then
        echo -e "${GREEN}✅ Contract initialized${NC}"
    else
        echo -e "${RED}❌ Initialization failed${NC}"
    fi
fi

# Create .env file for frontend
echo ""
echo -e "${YELLOW}📝 Creating frontend .env file...${NC}"

cat > frontend/.env << EOF
VITE_STELLAR_PUBLIC_KEY=$PUBLIC_KEY
VITE_CONTRACT_ADDRESS=$CONTRACT_ID
VITE_NETWORK=$NETWORK
EOF

echo -e "${GREEN}✅ Created frontend/.env${NC}"

# Summary
echo ""
echo "================================"
echo -e "${GREEN}🎉 Deployment Complete!${NC}"
echo "================================"
echo ""
echo "Contract ID: $CONTRACT_ID"
echo "Network: $NETWORK"
echo "Public Key: $PUBLIC_KEY"
echo ""
echo "Next steps:"
echo "1. cd frontend"
echo "2. npm install"
echo "3. npm run dev"
echo ""
echo -e "${YELLOW}⚠️  Remember to update frontend/src/hooks/useVaultContract.ts to use the real Stellar SDK${NC}"
