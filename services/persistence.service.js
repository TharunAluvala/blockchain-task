const fs = require('fs');
const path = require('path');

const logger = require('../utils/logger');

const FILE_PATH = path.join(process.cwd(), 'blockchain.json');

/**
 * Blockchain persistence file structure
 *
 * {
 *   "chain": [
 *     {
 *       "timestamp": 123456789,
 *       "transactions": [],
 *       "previousHash": "0000",
 *       "hash": "abcd",
 *       "nonce": 0
 *     }
 *   ],
 *   "pendingTransactions": [],
 *   "difficulty": 2,
 *   "miningReward": 100
 * }
 */

/**
 * Save blockchain state to disk
 */
function save(blockchain) {
  try {
    const data = {
      chain: blockchain.chain,
      pendingTransactions: blockchain.pendingTransactions,
      difficulty: blockchain.difficulty,
      miningReward: blockchain.miningReward,
    };

    fs.writeFileSync(FILE_PATH, JSON.stringify(data, null, 2));

    logger.info('Blockchain state saved');
  } catch (error) {
    logger.error(
      `Failed to save blockchain state: ${error.message}`
    );
  }
}

/**
 * Load blockchain state from disk
 */
function load() {
  try {
    if (!fs.existsSync(FILE_PATH)) {
      logger.warn('No blockchain persistence file found');
      return null;
    }

    const raw = fs.readFileSync(FILE_PATH, 'utf8');

    const parsed = JSON.parse(raw);

    logger.info('Blockchain state loaded');

    return parsed;
  } catch (error) {
    logger.warn(
      `Failed to load blockchain state: ${error.message}`
    );

    return null;
  }
}

/**
 * Delete persistence file
 */
function clear() {
  try {
    if (fs.existsSync(FILE_PATH)) {
      fs.unlinkSync(FILE_PATH);

      logger.info('Blockchain persistence cleared');
    }
  } catch (error) {
    logger.error(
      `Failed to clear blockchain persistence: ${error.message}`
    );
  }
}

module.exports = {
  save,
  load,
  clear,
};