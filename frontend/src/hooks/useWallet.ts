import { useState, useEffect } from 'react'

export function useWallet() {
  const [publicKey, setPublicKey] = useState<string | null>(null)
  const [isConnected, setIsConnected] = useState(false)

  useEffect(() => {
    // Check if wallet is already connected
    const savedPublicKey = localStorage.getItem('stellar_public_key')
    if (savedPublicKey) {
      setPublicKey(savedPublicKey)
      setIsConnected(true)
    }
  }, [])

  const connect = async () => {
    try {
      // Check if Freighter wallet is available
      if (typeof window !== 'undefined' && (window as any).freighter) {
        const freighter = (window as any).freighter
        const publicKey = await freighter.getPublicKey()

        if (publicKey) {
          setPublicKey(publicKey)
          setIsConnected(true)
          localStorage.setItem('stellar_public_key', publicKey)
        }
      } else {
        // Fallback to environment variable for demo
        const envPublicKey = import.meta.env.VITE_STELLAR_PUBLIC_KEY
        if (envPublicKey) {
          setPublicKey(envPublicKey)
          setIsConnected(true)
          localStorage.setItem('stellar_public_key', envPublicKey)
        } else {
          alert('Please install Freighter wallet or set VITE_STELLAR_PUBLIC_KEY')
        }
      }
    } catch (error) {
      console.error('Failed to connect wallet:', error)
      alert('Failed to connect wallet. Please try again.')
    }
  }

  const disconnect = () => {
    setPublicKey(null)
    setIsConnected(false)
    localStorage.removeItem('stellar_public_key')
  }

  return {
    publicKey,
    isConnected,
    connect,
    disconnect,
  }
}
