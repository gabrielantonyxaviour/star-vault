#!/bin/bash

# StarVault Local Testing Script

set -e

echo "🧪 StarVault Local Testing"
echo "=========================="
echo ""

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

# Test smart contract
echo -e "${YELLOW}1. Testing Smart Contract...${NC}"
cd contracts/vault

if cargo test; then
    echo -e "${GREEN}✅ Contract tests passed${NC}"
else
    echo -e "${RED}❌ Contract tests failed${NC}"
    exit 1
fi

# Build contract
echo ""
echo -e "${YELLOW}2. Building Contract...${NC}"
if cargo build --target wasm32-unknown-unknown --release; then
    echo -e "${GREEN}✅ Contract built successfully${NC}"
    WASM_SIZE=$(ls -lh target/wasm32-unknown-unknown/release/star_vault.wasm | awk '{print $5}')
    echo -e "${GREEN}   WASM size: $WASM_SIZE${NC}"
else
    echo -e "${RED}❌ Build failed${NC}"
    exit 1
fi

cd ../..

# Check frontend
echo ""
echo -e "${YELLOW}3. Checking Frontend...${NC}"
cd frontend

if [ ! -d "node_modules" ]; then
    echo -e "${YELLOW}   Installing dependencies...${NC}"
    npm install
fi

# Build frontend
echo ""
echo -e "${YELLOW}4. Building Frontend (TypeScript check)...${NC}"
if npm run build; then
    echo -e "${GREEN}✅ Frontend builds successfully${NC}"
else
    echo -e "${RED}❌ Frontend build failed${NC}"
    exit 1
fi

cd ..

# Summary
echo ""
echo "=========================="
echo -e "${GREEN}🎉 All Tests Passed!${NC}"
echo "=========================="
echo ""
echo "Next steps:"
echo "1. Deploy contract: ./scripts/deploy.sh"
echo "2. Run frontend: cd frontend && npm run dev"
echo ""
