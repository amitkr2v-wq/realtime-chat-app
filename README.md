# Real-Time Chat App

A room-based chat app with React, Express, Socket.IO and MongoDB.

## Features
- Join a room with a display name
- Real-time messages and recent message history
- Online user list and typing indicator
- MongoDB message persistence

## Requirements
Node.js 18+, npm, MongoDB running locally or a MongoDB connection string.

## Run
Terminal 1:
```bash
cd server
cp .env.example .env
npm install
npm run dev
```
Terminal 2:
```bash
cd client
cp .env.example .env
npm install
npm run dev
```
Open the Vite URL (usually http://localhost:5173).

## Notes
This is a learning MVP. It does not include account authentication, end-to-end encryption, moderation, rate limiting or production deployment hardening. Do not use it for sensitive conversations as-is.
