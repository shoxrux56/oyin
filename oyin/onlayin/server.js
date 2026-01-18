const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static(path.join(__dirname, 'public')));

io.on('connection', (socket) => {
    console.log('Oyinchi ulandi: ' + socket.id);

    socket.on('move', (data) => {
        socket.broadcast.emit('move', data);
    });

    socket.on('disconnect', () => {
        console.log('Oyinchi chiqib ketdi');
    });
});

const PORT = 3000;
server.listen(PORT, () => {
    console.log(`✅ O'yin serveri http://localhost:${PORT} portida ishga tushdi`);
});