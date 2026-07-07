const crypto = require('crypto');

const generateWallet = () => {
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
    
    return { privateKey, publicKey };
};


wallets={
  wallet1: generateWallet(),
  wallet2: generateWallet(), 
}

console.log('Generated wallets:', {
    wallet1: {
        privateKey: wallets.wallet1.privateKey,
        publicKey: wallets.wallet1.publicKey
    },
    wallet2: {
        privateKey: wallets.wallet2.privateKey,
        publicKey: wallets.wallet2.publicKey
    }
});

const formatPEM = (key, type = 'PRIVATE') => {
  // remove header/footer + spaces/newlines
  const clean = key
    .replace(/-----BEGIN [A-Z ]+-----/, '')
    .replace(/-----END [A-Z ]+-----/, '')
    .replace(/\s+/g, '');

  // split into 64-char lines
  const lines = clean.match(/.{1,64}/g).join('\n');

  return `-----BEGIN ${type} KEY-----\n${lines}\n-----END ${type} KEY-----`;
};

module.exports = { generateWallet, wallets, formatPEM };