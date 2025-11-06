#![no_std]
use soroban_sdk::{contract, contractimpl, contracttype, contracterror, Address, Env, Vec};

#[derive(Clone)]
#[contracttype]
pub struct Deposit {
    pub user: Address,
    pub amount: i128,
    pub timestamp: u64,
}

#[contracttype]
pub enum DataKey {
    Balance(Address),
    TotalDeposits,
    Deposits(Address),
    YieldRate,
    LastYieldUpdate,
}

#[contracterror]
#[derive(Copy, Clone, Debug, Eq, PartialEq, PartialOrd, Ord)]
#[repr(u32)]
pub enum Error {
    AlreadyInitialized = 1,
    InvalidAmount = 2,
    InsufficientBalance = 3,
}

const YIELD_RATE_BPS: i128 = 500; // 5% annual yield (500 basis points)
const SECONDS_PER_YEAR: u64 = 31_536_000;

#[contract]
pub struct VaultContract;

#[contractimpl]
impl VaultContract {
    /// Initialize the vault with default yield rate
    pub fn initialize(env: Env) -> Result<(), Error> {
        if env.storage().instance().has(&DataKey::YieldRate) {
            return Err(Error::AlreadyInitialized);
        }

        env.storage().instance().set(&DataKey::YieldRate, &YIELD_RATE_BPS);
        env.storage().instance().set(&DataKey::TotalDeposits, &0i128);
        env.storage().instance().set(&DataKey::LastYieldUpdate, &env.ledger().timestamp());

        Ok(())
    }

    /// Deposit funds into the vault
    pub fn deposit(env: Env, user: Address, amount: i128) -> Result<i128, Error> {
        user.require_auth();

        if amount <= 0 {
            return Err(Error::InvalidAmount);
        }

        // Get current balance
        let current_balance: i128 = env
            .storage()
            .instance()
            .get(&DataKey::Balance(user.clone()))
            .unwrap_or(0);

        // Calculate accrued yield before adding new deposit
        let accrued_yield = Self::calculate_yield_internal(&env, &user);
        let new_balance = current_balance + amount + accrued_yield;

        // Update balance
        env.storage()
            .instance()
            .set(&DataKey::Balance(user.clone()), &new_balance);

        // Update total deposits
        let total: i128 = env
            .storage()
            .instance()
            .get(&DataKey::TotalDeposits)
            .unwrap_or(0);
        env.storage()
            .instance()
            .set(&DataKey::TotalDeposits, &(total + amount));

        // Record deposit
        let deposit = Deposit {
            user: user.clone(),
            amount,
            timestamp: env.ledger().timestamp(),
        };

        let mut deposits: Vec<Deposit> = env
            .storage()
            .instance()
            .get(&DataKey::Deposits(user.clone()))
            .unwrap_or(Vec::new(&env));
        deposits.push_back(deposit);
        env.storage()
            .instance()
            .set(&DataKey::Deposits(user.clone()), &deposits);

        // Update last yield update timestamp
        env.storage()
            .instance()
            .set(&DataKey::LastYieldUpdate, &env.ledger().timestamp());

        Ok(new_balance)
    }

    /// Withdraw funds from the vault
    pub fn withdraw(env: Env, user: Address, amount: i128) -> Result<i128, Error> {
        user.require_auth();

        if amount <= 0 {
            return Err(Error::InvalidAmount);
        }

        // Get current balance with accrued yield
        let current_balance: i128 = env
            .storage()
            .instance()
            .get(&DataKey::Balance(user.clone()))
            .unwrap_or(0);

        let accrued_yield = Self::calculate_yield_internal(&env, &user);
        let total_balance = current_balance + accrued_yield;

        if total_balance < amount {
            return Err(Error::InsufficientBalance);
        }

        let new_balance = total_balance - amount;

        // Update balance
        env.storage()
            .instance()
            .set(&DataKey::Balance(user.clone()), &new_balance);

        // Update total deposits
        let total: i128 = env
            .storage()
            .instance()
            .get(&DataKey::TotalDeposits)
            .unwrap_or(0);
        env.storage()
            .instance()
            .set(&DataKey::TotalDeposits, &(total - amount.min(total)));

        // Update last yield update timestamp
        env.storage()
            .instance()
            .set(&DataKey::LastYieldUpdate, &env.ledger().timestamp());

        Ok(new_balance)
    }

    /// Get balance of a user (principal + accrued yield)
    pub fn balance(env: Env, user: Address) -> i128 {
        let principal: i128 = env
            .storage()
            .instance()
            .get(&DataKey::Balance(user.clone()))
            .unwrap_or(0);

        let accrued_yield = Self::calculate_yield_internal(&env, &user);

        principal + accrued_yield
    }

    /// Calculate accrued yield for a user
    pub fn calculate_yield(env: Env, user: Address) -> i128 {
        Self::calculate_yield_internal(&env, &user)
    }

    /// Get total value locked in the vault
    pub fn total_deposits(env: Env) -> i128 {
        env.storage()
            .instance()
            .get(&DataKey::TotalDeposits)
            .unwrap_or(0)
    }

    /// Get yield rate in basis points (100 bps = 1%)
    pub fn yield_rate(env: Env) -> i128 {
        env.storage()
            .instance()
            .get(&DataKey::YieldRate)
            .unwrap_or(YIELD_RATE_BPS)
    }

    /// Get user's deposit history
    pub fn get_deposits(env: Env, user: Address) -> Vec<Deposit> {
        env.storage()
            .instance()
            .get(&DataKey::Deposits(user))
            .unwrap_or(Vec::new(&env))
    }

    // Internal function to calculate yield
    fn calculate_yield_internal(env: &Env, user: &Address) -> i128 {
        let balance: i128 = env
            .storage()
            .instance()
            .get(&DataKey::Balance(user.clone()))
            .unwrap_or(0);

        if balance == 0 {
            return 0;
        }

        let last_update: u64 = env
            .storage()
            .instance()
            .get(&DataKey::LastYieldUpdate)
            .unwrap_or(env.ledger().timestamp());

        let current_time = env.ledger().timestamp();
        let time_elapsed = if current_time > last_update {
            current_time - last_update
        } else {
            0
        };

        if time_elapsed == 0 {
            return 0;
        }

        let yield_rate: i128 = env
            .storage()
            .instance()
            .get(&DataKey::YieldRate)
            .unwrap_or(YIELD_RATE_BPS);

        // Calculate yield: (balance * rate * time) / (10000 * seconds_per_year)
        // Using 10000 because rate is in basis points
        let yield_amount = (balance * yield_rate * time_elapsed as i128)
            / (10000 * SECONDS_PER_YEAR as i128);

        yield_amount
    }
}

#[cfg(test)]
mod test {
    use super::*;
    use soroban_sdk::testutils::{Address as _, Ledger};
    use soroban_sdk::{Address, Env};

    #[test]
    fn test_initialize() {
        let env = Env::default();
        let contract_id = env.register_contract(None, VaultContract);
        let client = VaultContractClient::new(&env, &contract_id);

        client.initialize();
        assert_eq!(client.yield_rate(), YIELD_RATE_BPS);
    }

    #[test]
    fn test_deposit_and_balance() {
        let env = Env::default();
        let contract_id = env.register_contract(None, VaultContract);
        let client = VaultContractClient::new(&env, &contract_id);

        let user = Address::generate(&env);
        client.initialize();

        // Make a deposit
        let deposit_amount = 1000i128;
        let balance = client.deposit(&user, &deposit_amount);
        assert_eq!(balance, deposit_amount);

        // Check balance
        let user_balance = client.balance(&user);
        assert_eq!(user_balance, deposit_amount);
    }

    #[test]
    fn test_withdraw() {
        let env = Env::default();
        let contract_id = env.register_contract(None, VaultContract);
        let client = VaultContractClient::new(&env, &contract_id);

        let user = Address::generate(&env);
        client.initialize();

        // Deposit
        client.deposit(&user, &1000i128);

        // Withdraw
        let new_balance = client.withdraw(&user, &400i128);
        assert_eq!(new_balance, 600i128);
    }

    #[test]
    fn test_yield_calculation() {
        let env = Env::default();
        env.ledger().set(soroban_sdk::testutils::LedgerInfo {
            timestamp: 0,
            protocol_version: 20,
            sequence_number: 0,
            network_id: Default::default(),
            base_reserve: 10,
            min_temp_entry_ttl: 10,
            min_persistent_entry_ttl: 10,
            max_entry_ttl: 3110400,
        });

        let contract_id = env.register_contract(None, VaultContract);
        let client = VaultContractClient::new(&env, &contract_id);

        let user = Address::generate(&env);
        client.initialize();

        // Deposit 10000
        client.deposit(&user, &10000i128);

        // Simulate 1 year passing
        env.ledger().set(soroban_sdk::testutils::LedgerInfo {
            timestamp: SECONDS_PER_YEAR,
            protocol_version: 20,
            sequence_number: 100,
            network_id: Default::default(),
            base_reserve: 10,
            min_temp_entry_ttl: 10,
            min_persistent_entry_ttl: 10,
            max_entry_ttl: 3110400,
        });

        // Check yield (should be approximately 5% of 10000 = 500)
        let yield_amount = client.calculate_yield(&user);
        assert!(yield_amount >= 490 && yield_amount <= 510);
    }
}
