import { useState, useEffect } from 'react'
import VaultDashboard from './components/VaultDashboard'
import WalletConnect from './components/WalletConnect'
import { useWallet } from './hooks/useWallet'
import './App.css'

function App() {
  const { publicKey, isConnected, connect, disconnect } = useWallet()

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900">
      <div className="container mx-auto px-4 py-8">
        <header className="text-center mb-12">
          <h1 className="text-5xl font-bold text-white mb-4">
            ⭐ StarVault
          </h1>
          <p className="text-xl text-gray-300">
            Decentralized Vault on Stellar Blockchain
          </p>
        </header>

        <div className="max-w-6xl mx-auto">
          {!isConnected ? (
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl shadow-2xl p-8 text-center">
              <h2 className="text-3xl font-bold text-white mb-4">
                Welcome to StarVault
              </h2>
              <p className="text-gray-300 mb-8">
                Connect your Stellar wallet to start earning yield on your deposits
              </p>
              <WalletConnect onConnect={connect} />
            </div>
          ) : (
            <div className="space-y-6">
              <div className="bg-white/10 backdrop-blur-lg rounded-2xl shadow-2xl p-6">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-sm text-gray-300">Connected Wallet</p>
                    <p className="text-white font-mono text-sm">
                      {publicKey?.substring(0, 8)}...{publicKey?.substring(publicKey.length - 8)}
                    </p>
                  </div>
                  <button
                    onClick={disconnect}
                    className="bg-red-500 hover:bg-red-600 text-white px-6 py-2 rounded-lg transition-colors"
                  >
                    Disconnect
                  </button>
                </div>
              </div>

              <VaultDashboard publicKey={publicKey!} />
            </div>
          )}
        </div>

        <footer className="text-center mt-12 text-gray-400">
          <p>Built on Stellar Blockchain | StarVault © 2025</p>
        </footer>
      </div>
    </div>
  )
}

export default App
