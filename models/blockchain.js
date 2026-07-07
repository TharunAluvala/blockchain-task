const crypto = require('crypto');
const persistenceService = require('../services/persistence.service');
const {formatPEM} = require('../utils/initialWallet')

const normalizePemKey = (key) => String(key || '').replace(/\r\n/g, '\n').trim();

class Block {
  constructor(timestamp, transactions, previousHash = '') {
    this.timestamp = timestamp;
    this.transactions = transactions;
    this.previousHash = previousHash;
    this.nonce = 0;
    this.hash = this.calculateHash();
  }

  calculateHash() {
    return crypto
      .createHash('sha256')
      .update(
        this.previousHash +
          this.timestamp +
          JSON.stringify(this.transactions) +
          this.nonce
      )
      .digest('hex');
  }

  mineBlock(difficulty) {
    const target = Array(difficulty + 1).join('0');

    while (this.hash.substring(0, difficulty) !== target) {
      this.nonce++;
      this.hash = this.calculateHash();
    }
  }

  hasValidTransactions() {
    for (const tx of this.transactions) {
      if (!tx.isValid()) {
        return false;
      }
    }
    return true;
  }
}

class Transaction {
  constructor(fromAddress, toAddress, amount) {
    this.fromAddress = fromAddress;
    this.toAddress = toAddress;
    this.amount = amount;
    this.timestamp = Date.now();
    this.signature = '';
  }

  calculateHash() {
    return crypto
      .createHash('sha256')
      .update(this.fromAddress + this.toAddress + this.amount + this.timestamp)
      .digest('hex');
  }

  signTransaction(signingKey) {
    if (!signingKey) {
      throw new Error('Private key is required to sign the transaction');
    }

    if (!this.fromAddress) {
      throw new Error('Cannot sign mining reward transactions');
    }
    console.log('Signing transaction:', { fromAddress: this.fromAddress, toAddress: this.toAddress, amount: this.amount });
    
    console.log('Signing transaction with private key:', signingKey);

    const hashTx = this.calculateHash();
    const signature = crypto.sign('sha256', Buffer.from(hashTx), formatPEM(signingKey));
    this.signature = signature.toString('hex');
  }

  isValid() {
    if (this.fromAddress === null) {
      return true;
    }

    // Reject unsigned transaction
    if (!this.signature || this.signature.length === 0) {
      throw new Error('No signature in this transaction');
    }

    try {
      return crypto.verify(
        'sha256',
        Buffer.from(this.calculateHash()),
        normalizePemKey(this.fromAddress), // public key PEM
        Buffer.from(this.signature, 'hex')
      );
    } catch {
      return false;
    }
  }
}

class Blockchain {
  constructor(difficulty, miningReward) {
    this.chain = [this.createGenesisBlock()];
    this.difficulty = difficulty || 2;
    this.pendingTransactions = [];
    this.miningReward = miningReward || 100;
  }

  createGenesisBlock() {
    return new Block(Date.now(), [], '0');
  }

  getLatestBlock() {
    return this.chain[this.chain.length - 1];
  }

  minePendingTransactions(miningRewardAddress) {
    const rewardTx = new Transaction(null, miningRewardAddress, this.miningReward);
    this.pendingTransactions.push(rewardTx);

    const block = new Block(
      Date.now(),
      this.pendingTransactions,
      this.getLatestBlock().hash
    );
    block.mineBlock(this.difficulty);

    this.chain.push(block);
    this.pendingTransactions = [];
    persistenceService.save(this);
  }

  // Fix to prevent adding invalid transactions to pendingTransactions
  addTransaction(transaction) {
    if (!transaction.fromAddress || !transaction.toAddress) {
      console.log('Transaction must include from and to address:', transaction);
      throw new Error('Transaction must include from and to address');
    }

    // Reject invalid or unsigned tx
    if (!transaction.isValid()) {
      console.log('Invalid transaction:', transaction);
      throw new Error('Cannot add invalid transaction');
    }

    if (transaction.amount <= 0) {
      console.log('Transaction amount should be higher than 0:', transaction);
      throw new Error('Transaction amount should be higher than 0');
    }

    console.log('Adding transaction to pending transactions:', transaction);

    this.pendingTransactions.push(transaction);
    persistenceService.save(this);
  }

  getBalanceOfAddress(address) {
    let balance = 0;

    for (const block of this.chain) {
      for (const trans of block.transactions) {
        if (trans.fromAddress === address) balance -= trans.amount;
        if (trans.toAddress === address) balance += trans.amount;
      }
    }

    return balance;
  }

  isChainValid() {
    for (let i = 1; i < this.chain.length; i++) {
      const current = this.chain[i];
      const previous = this.chain[i - 1];

      if (!current.hasValidTransactions()) return false;
      if (current.hash !== current.calculateHash()) return false;
      if (current.previousHash !== previous.hash) return false;
    }

    return true;
  }

  getAllTransactions() {
    return this.chain.flatMap((block) => block.transactions);
  }
}

module.exports = { Blockchain, Block, Transaction };
