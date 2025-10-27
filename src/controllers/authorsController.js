const Author = require('../models/author');

exports.createAuthor = async (req, res) => {
  try {
    const { name, birthDate, sex, writingGenre } = req.body;
    if (!name || !birthDate || !sex || !writingGenre) {
      return res.status(400).json({ error: 'Campos obrigatórios faltando' });
    }
    const author = new Author({ name, birthDate, sex, writingGenre });
    await author.save();
    return res.status(201).json(author);
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ error: 'Autor já existe' });
    console.error(err);
    return res.status(500).json({ error: 'Erro no servidor' });
  }
};

exports.listAuthors = async (req, res) => {
  try {
    const authors = await Author.find().sort({ name: 1 });
    return res.json(authors);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Erro no servidor' });
  }
};
