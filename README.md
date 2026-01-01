# Speech Transcription Test

This project demonstrates real-time speech transcription using the Speechmatics API. It streams audio from a live radio URL and transcribes it in real-time, printing the transcript to the console.

## Features
- Real-time transcription from a live audio stream.
- Configurable transcription settings (language, operating point, etc.).
- Handles disfluencies removal and end-of-sentence detection.
- Secure API key management via environment variables.

## Prerequisites
- Node.js (version 14 or higher)
- npm or yarn
- A Speechmatics API key (obtain from [Speechmatics](https://speechmatics.com/))

## Installation
1. Clone or download this repository.
2. Navigate to the project directory: `cd c:\Users\Ahmed\Desktop\speech`
3. Install dependencies: `npm install`
4. Install dotenv for environment variable management: `npm install dotenv`

## Setup
1. Create a `.env` file in the root directory and add your API key:
   ```
   API_KEY=your_speechmatics_api_key_here
   ```
2. Ensure `.env` is added to `.gitignore` to avoid committing sensitive data.

## Usage
Run the script to start transcription:
```
node speech_test.js
```
The script will:
- Connect to the live audio stream from `https://media-ice.musicradio.com/LBCUKMP3`.
- Transcribe the audio in real-time and print the transcript to the console.
- Exit on end of transcript or errors.

## Configuration
Modify the `transcription_config` in `speech_test.js` to adjust settings like language or operating point.

## Security Notes
- Never commit API keys or sensitive data to version control.
- Use environment variables for secrets.
- The `.gitignore` file excludes `.env` and other common files.

## Dependencies
- `@speechmatics/auth`
- `@speechmatics/real-time-client`
- `dotenv`

## License
This project is for educational purposes. Ensure compliance with Speechmatics terms of service.
