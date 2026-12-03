# Text-to-Speech (TTS) Full-Stack Web Application

A full-stack web application built with **React.js + Tailwind CSS** and **Python FastAPI** that converts written text and uploaded documents into natural-sounding neural speech across **19 languages and 39 voices**.

## Features
- **Level 1 (Core):** Live character/word counter, 19 languages (39 neural voices), in-browser audio playback (play, pause, seek, volume), and MP3 download.
- **Level 2 (Persistence & Tuning):** Speaking speed (`-25%` to `+50%`) and pitch (`-10Hz` to `+10Hz`) controls, SQLite speech history, favorites filter, per-IP rate limiting (`HTTP 429`), and 24-hour temporary audio cleanup.
- **Level 3 (Platform):** PBKDF2-SHA256 + HS256 JWT authentication, daily user generation quotas, `.txt`/`.pdf`/`.docx` document text extraction, AI text enhancement (`grammar`, `summarize`, `conversational`), and usage analytics.

## Database Schema (SQLite - `backend/tts_app.db`)
- **`users`**: `id`, `username` (UNIQUE), `password_hash`, `role` (`admin`/`user`), `daily_limit`, `created_at`
- **`speech_history`**: `id`, `user_id` (FK -> `users.id`), `text`, `language`, `language_name`, `voice`, `voice_name`, `rate`, `pitch`, `audio_url`, `is_favorite`, `created_at`

## Local Setup
1. **Backend:** `python -m venv venv`, activate it, run `pip install -r requirements.txt`, copy `.env.example` to `.env`, then run `cd backend && uvicorn main:app --reload --port 8000` (Swagger docs at `http://localhost:8000/docs`).
2. **Frontend:** `cd frontend && npm install && npm run dev` (opens at `http://localhost:5173`).
