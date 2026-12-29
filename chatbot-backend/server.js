import express from 'express';
import cors from 'cors';
import axios from 'axios';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import User from './models/User.js';
import History from './models/History.js';

dotenv.config({ quiet: true });

// === Environment validation ===
const REQUIRED_ENV = ['MONGO_URI', 'GEMINI_API_KEY', 'WEATHER_API_KEY'];
const missingEnv = REQUIRED_ENV.filter((key) => !process.env[key]);
if (missingEnv.length > 0) {
  console.error(`❌ Missing required environment variables: ${missingEnv.join(', ')}`);
  console.error('   Copy .env.example to .env and fill in the values.');
  process.exit(1);
}

const app = express();
const port = process.env.PORT || 3001;
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-3.8-flash';

// === MongoDB Connection ===
mongoose
  .connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 10000 })
  .then(() => console.log('✅ Connected to MongoDB'))
  .catch((err) => console.error('❌ MongoDB connection error:', err.message));

// === Middleware ===
const allowedOrigins = process.env.CLIENT_ORIGIN
  ? process.env.CLIENT_ORIGIN.split(',').map((origin) => origin.trim()).filter(Boolean)
  : null;

app.use(
  cors({
    origin: allowedOrigins ?? true
  })
);
app.use(express.json({ limit: '1mb' }));

// === Gemini Chat Route ===
const genAI = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

app.post('/api/chat', async (req, res) => {
  const prompt = typeof req.body?.prompt === 'string' ? req.body.prompt.trim() : '';
  if (!prompt) {
    return res.status(400).json({ error: 'Prompt is required.' });
  }
  if (prompt.length > 8000) {
    return res.status(400).json({ error: 'Prompt is too long (max 8000 characters).' });
  }

  try {
    const result = await genAI.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt
    });
    const text = result.text?.trim();
    if (!text) {
      return res.status(502).json({ error: 'Gemini returned an empty response.' });
    }
    res.json({ response: text });
  } catch (error) {
    const message = error?.message || String(error);
    console.error('❌ Gemini error:', message);

    if (/leaked|API key|API_KEY_INVALID|PERMISSION_DENIED|UNAUTHENTICATED/i.test(message)) {
      return res.status(500).json({
        error:
          'Gemini API key is invalid or was reported as leaked. Create a new key at https://aistudio.google.com/apikey and update GEMINI_API_KEY in chatbot-backend/.env.'
      });
    }
    if (/not found|NOT_FOUND|no longer available/i.test(message)) {
      return res.status(500).json({
        error: `Gemini model "${GEMINI_MODEL}" is not available for this API key. Update GEMINI_MODEL in chatbot-backend/.env to a current model such as gemini-3.8-flash.`
      });
    }

    res.status(502).json({ error: 'Gemini AI failed to respond. Please try again.' });
  }
});

// === Weather Route ===
app.get('/api/weather', async (req, res) => {
  const city = typeof req.query.city === 'string' ? req.query.city.trim() : '';
  if (!city) {
    return res.status(400).json({ error: 'City name is required.' });
  }

  try {
    const { data } = await axios.get('https://api.openweathermap.org/data/2.5/weather', {
      params: {
        q: city,
        appid: process.env.WEATHER_API_KEY,
        units: 'metric'
      },
      timeout: 10000
    });

    res.json({
      city: data.name,
      country: data.sys?.country ?? '',
      temperature: data.main.temp,
      feelsLike: data.main.feels_like,
      humidity: data.main.humidity,
      windSpeed: data.wind?.speed ?? null,
      weather: data.weather?.[0]?.description ?? '',
      icon: data.weather?.[0]?.icon ?? ''
    });
  } catch (error) {
    const status = error.response?.status;
    if (status === 404) {
      return res.status(404).json({ error: `City "${city}" not found.` });
    }
    console.error('❌ Weather API error:', status || error?.message || error);
    res.status(502).json({ error: 'Failed to fetch weather data. Please try again.' });
  }
});

// === User Routes ===
app.post('/api/users', async (req, res) => {
  try {
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';

    if (!name || !email) {
      return res.status(400).json({ error: 'Name and email are required.' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }

    // Demo sign-in: create the profile on first visit, otherwise return the existing one.
    const user = await User.findOneAndUpdate(
      { email },
      { $setOnInsert: { name, email } },
      { upsert: true, returnDocument: 'after', runValidators: true, setDefaultsOnInsert: true }
    );

    res.json({ message: 'User signed in successfully', user });
  } catch (err) {
    console.error('❌ User error:', err.message);
    res.status(500).json({ error: 'Could not save user.' });
  }
});

app.get('/api/users', async (req, res) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: 'Could not load users.' });
  }
});

// === History Routes ===
app.post('/api/history', async (req, res) => {
  try {
    const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
    if (!message) {
      return res.status(400).json({ error: 'Message is required.' });
    }
    const newHistory = new History({ message });
    await newHistory.save();
    res.status(201).json({ message: 'History saved', history: newHistory });
  } catch (err) {
    console.error('❌ History save error:', err.message);
    res.status(500).json({ error: 'Could not save history.' });
  }
});

app.get('/api/history', async (req, res) => {
  try {
    const history = await History.find().sort({ createdAt: -1 }).limit(100);
    res.json(history);
  } catch (err) {
    console.error('❌ History load error:', err.message);
    res.status(500).json({ error: 'Could not load history.' });
  }
});

app.delete('/api/history/:id', async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ error: 'Invalid history id.' });
    }
    const deleted = await History.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ error: 'History item not found.' });
    }
    res.json({ message: 'History item deleted' });
  } catch (err) {
    console.error('❌ History delete error:', err.message);
    res.status(500).json({ error: 'Could not delete history item.' });
  }
});

app.delete('/api/history', async (req, res) => {
  try {
    await History.deleteMany({});
    res.json({ message: 'History cleared' });
  } catch (err) {
    console.error('❌ History clear error:', err.message);
    res.status(500).json({ error: 'Could not clear history.' });
  }
});

// === Misc Routes ===
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    db: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected'
  });
});

app.get('/', (req, res) => {
  res.send('Backend API is running');
});

// === 404 + Error Handlers ===
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found.' });
});

app.use((err, req, res, next) => {
  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid JSON body.' });
  }
  console.error('❌ Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error.' });
});

// === Start Server ===
app.listen(port, () => {
  console.log(`🚀 Server running at http://localhost:${port}`);
});
