'use strict';

const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema({
  title: { type: String, required: true },
  comments: [String]
});

const Book = mongoose.model('Book', bookSchema);

module.exports = function (app) {

  app.route('/api/books')

    // GET all books
    .get(async function (req, res) {
      try {
        const books = await Book.find();
        const formatted = books.map(book => ({
          _id: book._id,
          title: book.title,
          commentcount: book.comments.length
        }));
        res.json(formatted);
      } catch (err) {
        res.status(500).json({ error: 'server error' });
      }
    })

    // CREATE new book
    .post(async function (req, res) {
      try {
        const title = req.body.title;
        if (!title) return res.send('missing required field title');

        const newBook = await Book.create({
          title,
          comments: []
        });

        res.json({
          _id: newBook._id,
          title: newBook.title
        });
      } catch (err) {
        res.status(500).json({ error: 'server error' });
      }
    })

    // DELETE all books
    .delete(async function (req, res) {
      try {
        await Book.deleteMany({});
        res.send('complete delete successful');
      } catch (err) {
        res.status(500).json({ error: 'server error' });
      }
    });



  app.route('/api/books/:id')

    // GET single book
    .get(async function (req, res) {
      try {
        const book = await Book.findById(req.params.id);
        if (!book) return res.send('no book exists');

        res.json({
          _id: book._id,
          title: book.title,
          comments: book.comments
        });
      } catch (err) {
        res.send('no book exists');
      }
    })

    // ADD comment
    .post(async function (req, res) {
      try {
        const comment = req.body.comment;
        if (!comment) return res.send('missing required field comment');

        const book = await Book.findById(req.params.id);
        if (!book) return res.send('no book exists');

        book.comments.push(comment);
        await book.save();

        res.json({
          _id: book._id,
          title: book.title,
          comments: book.comments
        });
      } catch (err) {
        res.send('no book exists');
      }
    })

    // DELETE single book
    .delete(async function (req, res) {
      try {
        const book = await Book.findByIdAndDelete(req.params.id);
        if (!book) return res.send('no book exists');

        res.send('delete successful');
      } catch (err) {
        res.send('no book exists');
      }
    });

};
