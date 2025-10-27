const mongoose = require('mongoose');
const Loan = require('../models/loan');
const Book = require('../models/book');
const User = require('../models/users');

function addDays(date, days) {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

exports.listLoans = async (req, res) => {
  const loans = await Loan.find().sort({ loanDate: -1 });
  res.json(loans);
};

exports.createLoan = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const { userName, bookTitle } = req.body;
    if (!userName || !bookTitle) {
      await session.abortTransaction();
      session.endSession();
      return res.status(400).json({ error: 'userName e bookTitle são obrigatórios' });
    }

    // verifica se usuário existe
    const user = await User.findOne({ name: userName }).session(session);
    if (!user) {
      await session.abortTransaction();
      session.endSession();
      return res.status(404).json({ error: 'Usuário não encontrado' });
    }

    // procura o livro (por título)
    const book = await Book.findOne({ title: bookTitle }).session(session);
    if (!book) {
      await session.abortTransaction();
      session.endSession();
      return res.status(404).json({ error: 'Livro não encontrado' });
    }

    const now = new Date();

    // Regra 1 e 2:
    // se isAvailable true -> pode emprestar
    // se isAvailable false -> só pode emprestar se expectedReturnDate < hoje (ou seja, já atrasado)
    let canLoan = false;
    if (book.isAvailable) {
      canLoan = true;
    } else if (book.expectedReturnDate && book.expectedReturnDate < now) {
      // livro "disponível" por data ter passado
      canLoan = true;
    }

    if (!canLoan) {
      await session.abortTransaction();
      session.endSession();
      return res.status(400).json({ error: 'Livro não disponível para empréstimo' });
    }

    // cria o empréstimo
    const expectedReturn = addDays(now, 3); // 3 dias a partir de hoje
    const loan = new Loan({
      user: user.name,
      book: book.title,
      loanDate: now,
      returnDate: null
    });
    await loan.save({ session });

    // atualiza o livro
    book.isAvailable = false;
    book.expectedReturnDate = expectedReturn;
    await book.save({ session });

    await session.commitTransaction();
    session.endSession();

    return res.status(201).json({ message: 'Empréstimo realizado', loan });
  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    console.error(err);
    return res.status(500).json({ error: 'Erro no servidor' });
  }
};

exports.returnLoan = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const loanId = req.params.id;
    const loan = await Loan.findById(loanId).session(session);
    if (!loan) {
      await session.abortTransaction();
      session.endSession();
      return res.status(404).json({ error: 'Empréstimo não encontrado' });
    }
    if (loan.returnDate) {
      await session.abortTransaction();
      session.endSession();
      return res.status(400).json({ error: 'Empréstimo já foi devolvido' });
    }

    // atualiza loan
    loan.returnDate = new Date();
    await loan.save({ session });

    // atualiza o livro: isAvailable true, expectedReturnDate null
    const book = await Book.findOne({ title: loan.book }).session(session);
    if (book) {
      book.isAvailable = true;
      book.expectedReturnDate = null;
      await book.save({ session });
    }

    await session.commitTransaction();
    session.endSession();

    return res.json({ message: 'Devolução registrada', loan });
  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    console.error(err);
    return res.status(500).json({ error: 'Erro no servidor' });
  }
};
