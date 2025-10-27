require('dotenv').config();
const express = require('express');
const connectDB = require('./config/db');

const authorsRoutes = require('./routes/authors');
const usersRoutes = require('./routes/users');
const booksRoutes = require('./routes/books');
const loansRoutes = require('./routes/loans');

const app = express();
app.use(express.json());

app.use('/authors', authorsRoutes);
app.use('/users', usersRoutes);
app.use('/books', booksRoutes);
app.use('/loans', loansRoutes);

const PORT = process.env.PORT || 3000;

connectDB(process.env.MONGO_URI)
  .then(() => {
    app.listen(PORT, () => console.log(`Server rodando na porta ${PORT}`));
  })
  .catch(err => console.error(err));
