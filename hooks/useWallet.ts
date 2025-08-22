import { useState, useEffect, useCallback } from 'react'
import { AptosAccount } from 'aptos'

declare global {
  interface Window {
    aptos?: {
      connect: () => Promise<{ address: string }>
      disconnect: () => Promise<void>
      account: () => Promise<{ address: string }>
      isConnected: () => Promise<boolean>
      signAndSubmitTransaction: (transaction: any) => Promise<any>
      signTransaction: (transaction: any) => Promise<any>
      submitTransaction: (signedTransaction: any) => Promise<any>
    }
  }
}

export interface WalletState {
  connected: boolean
  address: string | null
  account: AptosAccount | null
  loading: boolean
  error: string | null
}

export function useWallet() {
  const [state, setState] = useState<WalletState>({
    connected: false,
    address: null,
    account: null,
    loading: true,
    error: null,
  })

  // Check if Petra wallet is available
  const isPetraAvailable = typeof window !== 'undefined' && window.aptos

  // Connect to Petra wallet
  const connect = useCallback(async () => {
    if (!isPetraAvailable) {
      setState(prev => ({
        ...prev,
        error: 'Petra wallet is not installed. Please install it from https://petra.app/',
        loading: false,
      }))
      return
    }

    try {
      setState(prev => ({ ...prev, loading: true, error: null }))
      
      const { address } = await window.aptos!.connect()
      
      setState(prev => ({
        ...prev,
        connected: true,
        address,
        loading: false,
        error: null,
      }))
    } catch (error) {
      console.error('Failed to connect to Petra wallet:', error)
      setState(prev => ({
        ...prev,
        error: 'Failed to connect to Petra wallet',
        loading: false,
      }))
    }
  }, [isPetraAvailable])

  // Disconnect from Petra wallet
  const disconnect = useCallback(async () => {
    if (!isPetraAvailable) return

    try {
      await window.aptos!.disconnect()
      setState({
        connected: false,
        address: null,
        account: null,
        loading: false,
        error: null,
      })
    } catch (error) {
      console.error('Failed to disconnect from Petra wallet:', error)
    }
  }, [isPetraAvailable])

  // Sign and submit transaction
  const signAndSubmitTransaction = useCallback(async (transaction: any) => {
    if (!isPetraAvailable || !state.connected) {
      throw new Error('Petra wallet is not connected')
    }

    try {
      const result = await window.aptos!.signAndSubmitTransaction(transaction)
      return result
    } catch (error) {
      console.error('Transaction failed:', error)
      throw error
    }
  }, [isPetraAvailable, state.connected])

  // Sign transaction only
  const signTransaction = useCallback(async (transaction: any) => {
    if (!isPetraAvailable || !state.connected) {
      throw new Error('Petra wallet is not connected')
    }

    try {
      const signedTransaction = await window.aptos!.signTransaction(transaction)
      return signedTransaction
    } catch (error) {
      console.error('Transaction signing failed:', error)
      throw error
    }
  }, [isPetraAvailable, state.connected])

  // Submit signed transaction
  const submitTransaction = useCallback(async (signedTransaction: any) => {
    if (!isPetraAvailable || !state.connected) {
      throw new Error('Petra wallet is not connected')
    }

    try {
      const result = await window.aptos!.submitTransaction(signedTransaction)
      return result
    } catch (error) {
      console.error('Transaction submission failed:', error)
      throw error
    }
  }, [isPetraAvailable, state.connected])

  // Check connection status on mount
  useEffect(() => {
    const checkConnection = async () => {
      if (!isPetraAvailable) {
        setState(prev => ({
          ...prev,
          loading: false,
          error: 'Petra wallet is not installed',
        }))
        return
      }

      try {
        const isConnected = await window.aptos!.isConnected()
        if (isConnected) {
          const { address } = await window.aptos!.account()
          setState(prev => ({
            ...prev,
            connected: true,
            address,
            loading: false,
          }))
        } else {
          setState(prev => ({ ...prev, loading: false }))
        }
      } catch (error) {
        console.error('Failed to check wallet connection:', error)
        setState(prev => ({ ...prev, loading: false }))
      }
    }

    checkConnection()
  }, [isPetraAvailable])

  return {
    ...state,
    connect,
    disconnect,
    signAndSubmitTransaction,
    signTransaction,
    submitTransaction,
    isPetraAvailable,
  }
}
