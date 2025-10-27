const Book = require('../models/book');

exports.createBook = async (req, res) => {
  try {
    const { title, synopsis, year, author } = req.body;
    if (!title || !synopsis || !year || !author) {
      return res.status(400).json({ error: 'Campos obrigatórios faltando' });
    }
    const book = new Book({ title, synopsis, year, author });
    await book.save();
    return res.status(201).json(book);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Erro no servidor' });
  }
};

exports.listBooks = async (req, res) => {
  try {
    const books = await Book.find().populate('author').sort({ title: 1 });
    return res.json(books);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Erro no servidor' });
  }
};
