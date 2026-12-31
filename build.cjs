const fs=require('fs')
fs.writeFileSync('index.html',fs.readFileSync('layout.txt','utf8').replace('/*ENGINE*/',()=>fs.readFileSync('engine.js','utf8')).replace('/*DATA*/',()=>JSON.stringify(fs.readFileSync('sample.csv','utf8'))))
