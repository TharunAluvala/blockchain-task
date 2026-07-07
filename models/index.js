const crypto = require('crypto');

const config = require('../config');
const logger = require('../utils/logger');

const persistenceService = require('../services/persistence.service');
const walletUtils = require('../utils/initialWallet');

const { Blockchain, Block, Transaction } = require('./blockchain');

const blockchain = new Blockchain(
  config.blockchain.difficulty,
  config.blockchain.miningReward
);

/**
 * Restore blockchain from persistence
 */
const restoreBlockchain = () => {
  const savedState = persistenceService.load();

  if (!savedState) {
    logger.info('No saved blockchain found');

    return false;
  }

  try {
    /**
     * Restore chain blocks + transaction instances
     */
    blockchain.chain = savedState.chain.map((blockData) => {
      // Rebuild transaction instances
      const transactions = blockData.transactions.map(
        (txData) => {
          const tx = new Transaction(
            txData.fromAddress,
            txData.toAddress,
            txData.amount
          );

          tx.timestamp = txData.timestamp;
          tx.signature = txData.signature;

          return tx;
        }
      );

      // Rebuild block instance
      const block = new Block(
        blockData.timestamp,
        transactions,
        blockData.previousHash
      );

      block.hash = blockData.hash;
      block.nonce = blockData.nonce;

      return block;
    });

    /**
     * Restore pending transactions
     */
    blockchain.pendingTransactions =
      savedState.pendingTransactions.map((txData) => {
        const tx = new Transaction(
          txData.fromAddress,
          txData.toAddress,
          txData.amount
        );

        tx.timestamp = txData.timestamp;
        tx.signature = txData.signature;

        return tx;
      });

    /**
     * Restore blockchain settings
     */
    blockchain.difficulty =
      savedState.difficulty ??
      config.blockchain.difficulty;

    blockchain.miningReward =
      savedState.miningReward ??
      config.blockchain.miningReward;

    /**
     * Validate restored chain
     */
    if (!blockchain.isChainValid()) {
      logger.warn(
        'Loaded blockchain failed validation. Starting fresh.'
      );

      return false;
    }

    logger.info('Blockchain restored from disk');

    return true;
  } catch (error) {
    logger.warn(
      `Failed to restore blockchain: ${error.message}`
    );

    return false;
  }
};


/**
 * Seed demo data
 */
const seedDemoData = () => {
  if (!config.demoData.enabled) {
    return;
  }

  const transaction1 = new Transaction(
    walletUtils.wallets.wallet1.publicKey,
    walletUtils.wallets.wallet2.publicKey,
    100
  );
  transaction1.signTransaction(walletUtils.wallets.wallet1.privateKey);

  const transaction2 = new Transaction(
    walletUtils.wallets.wallet2.publicKey,
    walletUtils.wallets.wallet1.publicKey,
    50
  );
  transaction2.signTransaction(walletUtils.wallets.wallet2.privateKey);

  blockchain.addTransaction(transaction1);
  blockchain.addTransaction(transaction2);

  logger.info('Added demo transactions to pending transactions')

  if (blockchain.pendingTransactions.length > 0) {
    blockchain.minePendingTransactions(config.blockchain.initialMinerAddress);

    logger.info('Seeded demo blockchain data');
  }
};

/**
 * Startup flow
 */
const restored = restoreBlockchain();

if (!restored) {
  seedDemoData();
}

module.exports = {
  blockchain,
  Blockchain,
  Block,
  Transaction,
};