const bcrypt = require('bcrypt');

const generateHash = async (password) => {
    const saltRounds = 10; // Higher value = more secure but slower
    const hashedPassword = await bcrypt.hash(password, saltRounds);
    console.log('Hashed Password:', hashedPassword);
};

generateHash('$2b$10$iBkkTRPXwhLuKYjuBYYou.IGf2XKgfMjeLeBMHrxkQ5OfVzDgTg8C'); // Replace 'yourpassword' with your actual password
