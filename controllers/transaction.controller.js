const { blockchain, Transaction } = require('../models');
const { sendSuccess, sendCreated, sendError } = require('../utils/response');
const { isValidAddress, isValidAmount, sanitizeAddress, sanitizeAmount } = require('../utils/validator');

const addTransaction = (req, res, next) => {
  try {
    const { fromAddress, toAddress, amount, privateKey } = req.body;

    console.log('Received transaction request:', { fromAddress, toAddress, amount, privateKey });

    if (!isValidAddress(fromAddress) || !isValidAddress(toAddress)) {
      return sendError(res, 'Invalid wallet address format', 400);
    }

    if (!isValidAmount(amount)) {
      return sendError(res, 'Amount must be a positive number', 400);
    }

    if (typeof privateKey !== 'string' || privateKey.trim().length === 0) {
      return sendError(res, 'Private key is required', 400);
    }

    const transaction = new Transaction(
      sanitizeAddress(fromAddress),
      sanitizeAddress(toAddress),
      sanitizeAmount(amount)
    );

    try {
      transaction.signTransaction(privateKey);
    } catch (error) {
      console.error('Transaction signing failed:', error.message);
      const message =
        error.message === 'You cannot sign transactions for other wallets!'
          ? error.message
          : 'Invalid private key for the provided sender address';
      return sendError(res, message, 400);
    }

    try {
      blockchain.addTransaction(transaction);
    } catch (error) {
      return sendError(res, error.message, 400);
    }

    sendCreated(res, {
      message: 'Transaction added to pending pool',
      transaction,
    });
  } catch (err) {
    next(err);
  }
};

const getPendingTransactions = (req, res) => {
  sendSuccess(res, {
    pendingTransactions: blockchain.pendingTransactions,
    count: blockchain.pendingTransactions.length,
  });
};

const getAllTransactions = (req, res) => {
  const transactions = blockchain.getAllTransactions();
  sendSuccess(res, { transactions, count: transactions.length });
};

module.exports = { addTransaction, getPendingTransactions, getAllTransactions };
