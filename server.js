import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import https from 'node:https';
import { createSpeechmaticsJWT } from '@speechmatics/auth';
import { RealtimeClient } from '@speechmatics/real-time-client';

const app = express();
const server = createServer(app);
const io = new Server(server);

const apiKey = '9Ise6o6FRQ1NYQT1aWECofReOb35hB4C';

app.use(express.static('.'));

io.on('connection', (socket) => {
  console.log('User connected');

  let client;

  socket.on('startTranscription', async () => {
    client = new RealtimeClient();

    client.addEventListener('receiveMessage', ({ data }) => {
      if (data.message === 'AddTranscript') {
        for (const result of data.results) {
          socket.emit('transcript', {
            content: result.alternatives?.[0].content,
            type: result.type,
            is_eos: result.is_eos
          });
        }
      } else if (data.message === 'EndOfTranscript') {
        socket.emit('endTranscript');
      } else if (data.message === 'Error') {
        socket.emit('error', data);
      }
    });

    try {
      const jwt = await createSpeechmaticsJWT({
        type: 'rt',
        apiKey,
        ttl: 60,
      });

      await client.start(jwt, {
        transcription_config: {
          language: 'ar', // Arabic
          operating_point: 'enhanced',
          max_delay: 1.0,
          transcript_filtering_config: {
            remove_disfluencies: true,
          },
        },
      });

      socket.emit('started');
    } catch (error) {
      socket.emit('error', { message: error.message });
    }
  });

  socket.on('audioChunk', (chunk) => {
    if (client) {
      client.sendAudio(Buffer.from(chunk));
    }
  });

  socket.on('stopTranscription', () => {
    if (client) {
      client.stopRecognition({ noTimeout: true });
      client = null;
    }
    socket.emit('stopped');
  });

  socket.on('disconnect', () => {
    if (client) {
      client.stopRecognition();
    }
    console.log('User disconnected');
  });
});

server.listen(3000, () => {
  console.log('Server running on http://localhost:3000');
});