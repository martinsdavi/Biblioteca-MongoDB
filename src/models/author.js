const mongoose = require('mongoose');

const genres = ['Novel', 'Poetry', 'Fantasy', 'Fiction', 'Mystery', 'Suspense'];

const AuthorSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true, trim: true },
  birthDate: { type: Date, required: true },
  sex: { type: String, required: true },
  writingGenre: { type: String, enum: genres, required: true }
}, { timestamps: true });


module.exports = mongoose.model('Author', AuthorSchema);
