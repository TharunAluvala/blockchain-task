import React, { useState } from 'react';
import './Wallet.css';

const Wallet = ({ wallet = null, balance = null, onGenerate, onCopyAddress }) => {
	const [showPrivate, setShowPrivate] = useState(false);

	const publicKey = wallet?.publicKey || '';
	const privateKey = wallet?.privateKey || '';
	const hasWallet = Boolean(publicKey || privateKey);
	const displayBalance = balance ?? '0.00';

	const handleGenerate = () => {
		if (onGenerate) {
			onGenerate();
		}
	};

	const handleCopy = async () => {
		if (!publicKey) return;
		if (onCopyAddress) {
			onCopyAddress(publicKey);
			return;
		}
		if (navigator?.clipboard?.writeText) {
			try {
				await navigator.clipboard.writeText(publicKey);
			} catch (error) {
				// Intentionally silent to keep the UI lightweight.
			}
		}
	};

	return (
		<section className="wallet">
			<header className="wallet-header">
				<div>
					<h2 className="panel-title wallet-title">Wallet</h2>
					<p className="wallet-subtitle">Generate keys and track balances</p>
				</div>
				<button
					type="button"
					className="wallet-btn"
					onClick={handleGenerate}
					disabled={!onGenerate}
				>
					Generate Wallet
				</button>
			</header>

			{!hasWallet && (
				<div className="wallet-empty">
					No wallet yet. Create a key pair to start sending and receiving transactions.
				</div>
			)}

			<div className="wallet-grid">
				<div className="wallet-card">
					<div className="wallet-label">Current Balance</div>
					<div className="wallet-balance">
						<span className="wallet-balance-value">{displayBalance}</span>
						<span className="wallet-unit">TOKEN</span>
					</div>
					<div className="wallet-meta">Synced with chain</div>
				</div>

				<div className="wallet-card">
					<div className="wallet-label">Public Address</div>
					<div className="wallet-address-row">
						<span className={`wallet-address ${publicKey ? '' : 'is-empty'}`}>
							{publicKey || 'Generate a wallet to get an address'}
						</span>
						<button
							type="button"
							className="wallet-btn wallet-btn--ghost"
							onClick={handleCopy}
							disabled={!publicKey}
						>
							Copy
						</button>
					</div>
					<div className="wallet-hint">
						Use this address to receive mining rewards.
					</div>
				</div>
			</div>

			<div className="wallet-keys">
				<div className="wallet-key">
					<div className="wallet-label">Public Key</div>
					<div className={`wallet-key-value ${publicKey ? '' : 'is-empty'}`}>
						{publicKey || 'Not generated'}
					</div>
				</div>

				<div className="wallet-key">
					<div className="wallet-label">Private Key</div>
					<div
						className={`wallet-key-value ${showPrivate ? '' : 'is-blurred'} ${
							privateKey ? '' : 'is-empty'
						}`}
					>
						{privateKey || 'Not generated'}
					</div>
					<button
						type="button"
						className="wallet-btn wallet-btn--ghost"
						onClick={() => setShowPrivate((prev) => !prev)}
						disabled={!privateKey}
					>
						{showPrivate ? 'Hide Key' : 'Reveal Key'}
					</button>
				</div>
			</div>

			<div className="wallet-note">
				Keep your private key secret. Never share it.
			</div>
		</section>
	);
};

export default Wallet;
