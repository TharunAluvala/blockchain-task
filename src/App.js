import React, { useEffect, useState } from 'react';
import './App.css';

import BlockchainViewer from './components/BlockchainViewer';
import TransactionForm from './components/TransactionForm';
import StatsPanel from './components/StatsPanel';
import Header from './components/Header';
import Wallet from './components/Wallet';

import useBlockchain from './hooks/useBlockchain';
import { fetchBalance, generateWallet, mineBlock } from './api/blockchain.api';
import { formatAmount } from './utils/formatters';

function App() {
  const { chain, stats, loading, error, refresh } = useBlockchain();
  const [wallet, setWallet] = useState(null);
  const [balance, setBalance] = useState(null);
  const [walletError, setWalletError] = useState('');
  const [walletLoading, setWalletLoading] = useState(false);
  const [balanceLoading, setBalanceLoading] = useState(false);

  const handleMine = async () => {
    try {
      await mineBlock();
      await refresh();
    } catch (err) {
      console.error('Mining failed:', err.message);
    }
  };

  const handleGenerateWallet = async () => {
    setWalletLoading(true);
    setWalletError('');

    try {
      const response = await generateWallet();
      const walletData = response?.wallet || response;
      sessionStorage.setItem('privateKey', walletData.privateKey);
      setWallet(walletData);
    } catch (err) {
      setWalletError(err.message || 'Failed to generate wallet.');
    } finally {
      setWalletLoading(false);
    }
  };

  useEffect(() => {
    const loadBalance = async () => {
      if (!wallet?.publicKey) {
        setBalance(null);
        return;
      }

      setBalanceLoading(true);
      setWalletError('');

      try {
        const response = await fetchBalance(wallet.publicKey);
        const nextBalance = formatAmount(response?.balance ?? 0);
        setBalance(nextBalance);
      } catch (err) {
        setBalance(null);
        setWalletError(err.message || 'Failed to fetch wallet balance.');
      } finally {
        setBalanceLoading(false);
      }
    };

    loadBalance();
  }, [wallet?.publicKey, stats?.chainLength, stats?.pendingTransactions]);

  const bannerMessage = [error, walletError].filter(Boolean).join(' | ');
  const balanceDisplay = balanceLoading ? '...' : balance ?? '0.00';

  if (loading) {
    return (
      <div className="app-loading">
        <div className="spinner"></div>
        <p>Loading Blockchain...</p>
      </div>
    );
  }

  return (
    <div className="App">
      <Header />
      <div className="app-container">
        {bannerMessage && (
          <div className="error-banner">
            <p>{bannerMessage}</p>
          </div>
        )}

        <div className="main-content">
          <div className="left-panel">
            <Wallet
              wallet={wallet}
              balance={balanceDisplay}
              onGenerate={walletLoading ? undefined : handleGenerateWallet}
            />
            <StatsPanel stats={stats} onMine={handleMine} />
            <TransactionForm wallet={wallet} onTransactionAdded={refresh} />
          </div>

          <div className="right-panel">
            <BlockchainViewer blockchain={chain} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
