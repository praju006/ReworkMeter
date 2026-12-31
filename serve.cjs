const http=require('http'),fs=require('fs')
http.createServer((req,res)=>{res.setHeader('Content-Type','text/html; charset=utf-8');res.end(fs.readFileSync('index.html'))}).listen(4570,'127.0.0.1')
