const User = require('../models/users');

exports.createUser = async (req, res) => {
  try {
    const { name, birthDate, sex, address } = req.body;
    if (!name || !birthDate || !sex || !address) {
      return res.status(400).json({ error: 'Campos obrigatórios faltando' });
    }
    const user = new User({ name, birthDate, sex, address });
    await user.save();
    return res.status(201).json(user);
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ error: 'Usuário já existe' });
    console.error(err);
    return res.status(500).json({ error: 'Erro no servidor' });
  }
};

exports.listUsers = async (req, res) => {
  try {
    const users = await User.find().sort({ name: 1 });
    return res.json(users);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Erro no servidor' });
  }
};
