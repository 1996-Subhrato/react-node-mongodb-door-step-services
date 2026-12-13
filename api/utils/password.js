const bcrypt = require('bcryptjs');

const SALT_ROUNDS = 10;

const hashPassword = async (plainPassword) => {
    if (!plainPassword || typeof plainPassword !== 'string') {
        throw new Error('Password must be a valid string');
    }
    return await bcrypt.hash(plainPassword, SALT_ROUNDS);
};

const comparePassword = async (plainPassword, storedPassword) => {
    if (!plainPassword || !storedPassword) {
        return false;
    }
    // Check if storedPassword is a bcrypt hash ($2a$, $2b$, or $2y$)
    if (storedPassword.startsWith('$2a$') || storedPassword.startsWith('$2b$') || storedPassword.startsWith('$2y$')) {
        return await bcrypt.compare(plainPassword, storedPassword);
    }
    // Fallback for legacy plain-text passwords
    return plainPassword === storedPassword;
};

module.exports = {
    hashPassword,
    comparePassword
};
