const chaiHttp = require('chai-http');
const chai = require('chai');
const assert = chai.assert;
const server = require('../server');

chai.use(chaiHttp);

suite('Functional Tests', function() {

  let validId; // store a valid book _id for tests

  // create a book before running tests
  setup(function(done) {
    chai.request(server)
      .post('/api/books')
      .send({ title: 'Test Book for Functional Tests' })
      .end(function(err, res) {
        validId = res.body._id;
        done();
      });
  });

  suite('POST /api/books with title => create book object/expect book object', function() {
    
    test('Test POST /api/books with title', function(done) {
      chai.request(server)
        .post('/api/books')
        .send({ title: 'New Book' })
        .end(function(err, res) {
          assert.equal(res.status, 200);
          assert.property(res.body, 'title');
          assert.property(res.body, '_id');
          assert.equal(res.body.title, 'New Book');
          done();
        });
    });

    test('Test POST /api/books with no title given', function(done) {
      chai.request(server)
        .post('/api/books')
        .send({})
        .end(function(err, res) {
          assert.equal(res.status, 200);
          assert.equal(res.text, 'missing required field title');
          done();
        });
    });

  });

  suite('GET /api/books => array of books', function() {
    
    test('Test GET /api/books', function(done) {
      chai.request(server)
        .get('/api/books')
        .end(function(err, res) {
          assert.equal(res.status, 200);
          assert.isArray(res.body);
          if(res.body.length > 0){
            assert.property(res.body[0], 'title');
            assert.property(res.body[0], '_id');
            assert.property(res.body[0], 'commentcount');
          }
          done();
        });
    });

  });

  suite('GET /api/books/[id] => book object with [id]', function() {

    test('Test GET /api/books/[id] with id not in db', function(done) {
      chai.request(server)
        .get('/api/books/123456789012345678901234')
        .end(function(err, res) {
          assert.equal(res.status, 200);
          assert.equal(res.text, 'no book exists');
          done();
        });
    });

    test('Test GET /api/books/[id] with valid id in db', function(done) {
      chai.request(server)
        .get('/api/books/' + validId)
        .end(function(err, res) {
          assert.equal(res.status, 200);
          assert.equal(res.body._id, validId);
          assert.equal(res.body.title, 'Test Book for Functional Tests');
          assert.isArray(res.body.comments);
          done();
        });
    });

  });

  suite('POST /api/books/[id] => add comment/expect book object with id', function() {

    test('Test POST /api/books/[id] with comment', function(done) {
      chai.request(server)
        .post('/api/books/' + validId)
        .send({ comment: 'Great book!' })
        .end(function(err, res) {
          assert.equal(res.status, 200);
          assert.equal(res.body._id, validId);
          assert.include(res.body.comments, 'Great book!');
          done();
        });
    });

    test('Test POST /api/books/[id] without comment field', function(done) {
      chai.request(server)
        .post('/api/books/' + validId)
        .send({})
        .end(function(err, res) {
          assert.equal(res.status, 200);
          assert.equal(res.text, 'missing required field comment');
          done();
        });
    });

    test('Test POST /api/books/[id] with comment, id not in db', function(done) {
      chai.request(server)
        .post('/api/books/123456789012345678901234')
        .send({ comment: 'Test' })
        .end(function(err, res) {
          assert.equal(res.status, 200);
          assert.equal(res.text, 'no book exists');
          done();
        });
    });

  });

  suite('DELETE /api/books/[id] => delete book object id', function() {

    test('Test DELETE /api/books/[id] with valid id in db', function(done) {
      chai.request(server)
        .delete('/api/books/' + validId)
        .end(function(err, res) {
          assert.equal(res.status, 200);
          assert.equal(res.text, 'delete successful');
          done();
        });
    });

    test('Test DELETE /api/books/[id] with id not in db', function(done) {
      chai.request(server)
        .delete('/api/books/123456789012345678901234')
        .end(function(err, res) {
          assert.equal(res.status, 200);
          assert.equal(res.text, 'no book exists');
          done();
        });
    });

  });

});
