import { useState, useEffect } from 'react'
import { useVaultContract } from '../hooks/useVaultContract'

interface VaultDashboardProps {
  publicKey: string
}

export default function VaultDashboard({ publicKey }: VaultDashboardProps) {
  const {
    balance,
    totalDeposits,
    yieldRate,
    accruedYield,
    loading,
    deposit,
    withdraw,
    refreshBalance,
  } = useVaultContract(publicKey)

  const [depositAmount, setDepositAmount] = useState('')
  const [withdrawAmount, setWithdrawAmount] = useState('')
  const [activeTab, setActiveTab] = useState<'deposit' | 'withdraw'>('deposit')

  const handleDeposit = async () => {
    if (!depositAmount || parseFloat(depositAmount) <= 0) {
      alert('Please enter a valid amount')
      return
    }

    try {
      await deposit(depositAmount)
      setDepositAmount('')
      await refreshBalance()
    } catch (error) {
      console.error('Deposit error:', error)
      alert('Deposit failed. Please try again.')
    }
  }

  const handleWithdraw = async () => {
    if (!withdrawAmount || parseFloat(withdrawAmount) <= 0) {
      alert('Please enter a valid amount')
      return
    }

    try {
      await withdraw(withdrawAmount)
      setWithdrawAmount('')
      await refreshBalance()
    } catch (error) {
      console.error('Withdraw error:', error)
      alert('Withdraw failed. Please try again.')
    }
  }

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl shadow-2xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-300 mb-1">Your Balance</p>
              <p className="text-3xl font-bold text-white">
                {loading ? '...' : balance.toFixed(2)}
              </p>
              <p className="text-xs text-gray-400 mt-1">XLM</p>
            </div>
            <div className="bg-blue-500/20 p-4 rounded-full">
              <svg
                className="w-8 h-8 text-blue-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"
                />
              </svg>
            </div>
          </div>
        </div>

        <div className="bg-white/10 backdrop-blur-lg rounded-2xl shadow-2xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-300 mb-1">Accrued Yield</p>
              <p className="text-3xl font-bold text-green-400">
                +{loading ? '...' : accruedYield.toFixed(4)}
              </p>
              <p className="text-xs text-gray-400 mt-1">XLM</p>
            </div>
            <div className="bg-green-500/20 p-4 rounded-full">
              <svg
                className="w-8 h-8 text-green-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
                />
              </svg>
            </div>
          </div>
        </div>

        <div className="bg-white/10 backdrop-blur-lg rounded-2xl shadow-2xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-300 mb-1">APY</p>
              <p className="text-3xl font-bold text-purple-400">
                {(yieldRate / 100).toFixed(1)}%
              </p>
              <p className="text-xs text-gray-400 mt-1">Annual Percentage Yield</p>
            </div>
            <div className="bg-purple-500/20 p-4 rounded-full">
              <svg
                className="w-8 h-8 text-purple-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Transaction Panel */}
      <div className="bg-white/10 backdrop-blur-lg rounded-2xl shadow-2xl p-8">
        <div className="flex space-x-4 mb-6">
          <button
            onClick={() => setActiveTab('deposit')}
            className={`flex-1 py-3 px-6 rounded-lg font-semibold transition-all ${
              activeTab === 'deposit'
                ? 'bg-blue-500 text-white shadow-lg'
                : 'bg-white/10 text-gray-300 hover:bg-white/20'
            }`}
          >
            Deposit
          </button>
          <button
            onClick={() => setActiveTab('withdraw')}
            className={`flex-1 py-3 px-6 rounded-lg font-semibold transition-all ${
              activeTab === 'withdraw'
                ? 'bg-blue-500 text-white shadow-lg'
                : 'bg-white/10 text-gray-300 hover:bg-white/20'
            }`}
          >
            Withdraw
          </button>
        </div>

        {activeTab === 'deposit' ? (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Amount to Deposit (XLM)
              </label>
              <input
                type="number"
                value={depositAmount}
                onChange={(e) => setDepositAmount(e.target.value)}
                placeholder="0.00"
                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <button
              onClick={handleDeposit}
              disabled={loading || !depositAmount}
              className="w-full bg-blue-500 hover:bg-blue-600 disabled:bg-gray-500 disabled:cursor-not-allowed text-white font-semibold py-3 px-6 rounded-lg transition-colors"
            >
              {loading ? 'Processing...' : 'Deposit to Vault'}
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Amount to Withdraw (XLM)
              </label>
              <input
                type="number"
                value={withdrawAmount}
                onChange={(e) => setWithdrawAmount(e.target.value)}
                placeholder="0.00"
                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="flex space-x-2">
              <button
                onClick={() => setWithdrawAmount((balance * 0.25).toFixed(2))}
                className="flex-1 bg-white/10 hover:bg-white/20 text-white py-2 px-3 rounded-lg text-sm transition-colors"
              >
                25%
              </button>
              <button
                onClick={() => setWithdrawAmount((balance * 0.5).toFixed(2))}
                className="flex-1 bg-white/10 hover:bg-white/20 text-white py-2 px-3 rounded-lg text-sm transition-colors"
              >
                50%
              </button>
              <button
                onClick={() => setWithdrawAmount((balance * 0.75).toFixed(2))}
                className="flex-1 bg-white/10 hover:bg-white/20 text-white py-2 px-3 rounded-lg text-sm transition-colors"
              >
                75%
              </button>
              <button
                onClick={() => setWithdrawAmount(balance.toFixed(2))}
                className="flex-1 bg-white/10 hover:bg-white/20 text-white py-2 px-3 rounded-lg text-sm transition-colors"
              >
                MAX
              </button>
            </div>
            <button
              onClick={handleWithdraw}
              disabled={loading || !withdrawAmount}
              className="w-full bg-purple-500 hover:bg-purple-600 disabled:bg-gray-500 disabled:cursor-not-allowed text-white font-semibold py-3 px-6 rounded-lg transition-colors"
            >
              {loading ? 'Processing...' : 'Withdraw from Vault'}
            </button>
          </div>
        )}
      </div>

      {/* TVL */}
      <div className="bg-white/10 backdrop-blur-lg rounded-2xl shadow-2xl p-6">
        <h3 className="text-xl font-bold text-white mb-2">Total Value Locked</h3>
        <p className="text-4xl font-bold text-blue-400">
          {loading ? '...' : totalDeposits.toFixed(2)} XLM
        </p>
        <p className="text-sm text-gray-400 mt-2">
          Total assets secured in StarVault
        </p>
      </div>
    </div>
  )
}
