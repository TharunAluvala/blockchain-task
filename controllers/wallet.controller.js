const crypto = require('crypto');
const { sendSuccess, sendError } = require('../utils/response');

const generateWallet = (req, res,next) => {
    try {
        const {privateKey, publicKey} = crypto.generateKeyPairSync('ec', {
            namedCurve: 'secp256k1',
            publicKeyEncoding: {
                type: 'spki',
                format: 'pem'
            },
            privateKeyEncoding: {
                type: 'pkcs8',
                format: 'pem'
            }
        }); 
        
        sendSuccess(res, {success: true, wallet: {privateKey, publicKey}},201);
    } catch (error) {
        sendError(res, 'Failed to generate wallet', 500);
    }
};

module.exports = { generateWallet };