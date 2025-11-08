
const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const app = express();

const server = http.createServer(app);

// initialize socket.io
const io = socketIo(server);

// middleware
app.use(express.static('public'));

// store all the users
const users = new Set();

// handler, this handles when a new user joins the chat
io.on("connection", (socket) => {
    console.log("A user connected.");

    // Handles when a user joins with a name
    socket.on('join', (userName) => {
        // Store name on socket for cleanup and add to the set
        socket.userName = userName;
        users.add(userName);

        io.emit('userJoined', userName);
        io.emit('userList', Array.from(users));

        console.log(`User ${userName} joined.`);
    });

    socket.on('userLeft', (user) => {
        add(`${user} has left the chat room}`);
    });

    // Handler for chat messages from the client
    socket.on('chatMessage', (msg) => {
        // Broadcast the message to all connected clients
        io.emit('chatMessage', msg);
    });

    // Handler for when a user disconnects
   socket.on("disconnect", () => {
        const userName = socket.userName;
        if (userName) {
            users.delete(userName); 
            // This emits the event the client is listening for:
            io.emit('userLeft', userName); 
            io.emit('userList', Array.from(users));
        }
    });

});


const PORT = 3000;
server.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});