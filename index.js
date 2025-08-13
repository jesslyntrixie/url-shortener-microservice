require('dotenv').config();
const express = require('express');
const cors = require('cors');
const app = express();

// Basic Configuration
const port = process.env.PORT || 3000;

app.use(cors());

app.use('/public', express.static(`${process.cwd()}/public`));

app.get('/', function(req, res) {
  res.sendFile(process.cwd() + '/views/index.html');
});

// Your first API endpoint
app.get('/api/hello', function(req, res) {
  res.json({ greeting: 'hello API' });
});


const bodyParser = require("body-parser");
const dns = require("dns");

let urlDatabase = [];
let shortUrlCounter = 1;


app.use(bodyParser.urlencoded({extended: false}));


app.post("/api/shorturl", function(req, res){
  // Cek validitas URL di sini sebelum memanggil dns.lookup
  try {
    // Mencoba membuat objek URL
    let urlObj = new URL(req.body.url);

    // Jika berhasil, panggil dns.lookup
    dns.lookup(urlObj.hostname, function(err, address){
      if (err) {
        // Jika hostname tidak valid
        return res.json({error: "invalid url"});
      } else {
        // Jika valid, simpan ke database dan kirim respons
        let obj = {original_url: req.body.url, short_url: shortUrlCounter};
        urlDatabase.push(obj);
        shortUrlCounter++;
        res.json(obj);
      }
    });

  } catch (err) {
    return res.json({error: "invalid url"});
  }
});


app.get("/api/shorturl/:short_url", function(req, res){
  let id = parseInt(req.params.short_url);
  const urlEntry = urlDatabase.find(x => x.short_url === id);

  if (urlEntry){
    res.redirect(urlEntry.original_url);
  }
  else {
    res.json({error: "No short URL found for the given input"});
  }

});


app.listen(port, function() {
  console.log(`Listening on port ${port}`);
});
