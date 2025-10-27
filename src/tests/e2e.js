const fetch = global.fetch || require('node-fetch');

const base = process.env.BASE || 'http://localhost:3001';
const h = { 'Content-Type': 'application/json' };

const wait = ms => new Promise(r => setTimeout(r, ms));

async function ready() {
  for (let i = 0; i < 15; i++) {
    try {
      const r = await fetch(base + '/authors');
      if (r.status < 500) return true;
    } catch (e) { }
    await wait(500);
  }
  throw new Error('Server não respondeu');
}

(async () => {
  try {
    await ready();
    const authorBody = { name: 'Autor Teste ' + Date.now(), birthDate: '1980-01-01', sex: 'M', writingGenre: 'Fiction' };
    let r = await fetch(base + '/authors', { method: 'POST', headers: h, body: JSON.stringify(authorBody) });
    console.log('POST /authors', r.status);
    const author = await r.json();
    console.log(author);

    const userBody = { name: 'Usuario Teste ' + Date.now(), birthDate: '1990-01-01', sex: 'F', address: 'Rua X' };
    r = await fetch(base + '/users', { method: 'POST', headers: h, body: JSON.stringify(userBody) });
    console.log('POST /users', r.status);
    const user = await r.json();
    console.log(user);

    const bookBody = { title: 'Livro Teste ' + Date.now(), synopsis: 'Sinopse', year: 2020, author: author._id };
    r = await fetch(base + '/books', { method: 'POST', headers: h, body: JSON.stringify(bookBody) });
    console.log('POST /books', r.status);
    const book = await r.json();
    console.log(book);

    r = await fetch(base + '/loans', { method: 'POST', headers: h, body: JSON.stringify({ userName: user.name, bookTitle: book.title }) });
    console.log('POST /loans', r.status);
    const loanResp = await r.json();
    console.log(loanResp);

    // find last loan id
    if (loanResp && loanResp.loan && loanResp.loan._id) {
      const id = loanResp.loan._id;
      r = await fetch(base + '/loans/' + id + '/return', { method: 'POST' });
      console.log('POST /loans/' + id + '/return', r.status);
      console.log(await r.json());
    } else {
      console.log('Não obteve loan id, listando loans...');
      r = await fetch(base + '/loans');
      console.log('GET /loans', r.status);
      console.log(await r.json());
    }
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
})();
