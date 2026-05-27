import express from 'express';
import cors from 'cors';
import fetch from 'node-fetch';
import rateLimit from 'express-rate-limit';

const app = express(); // CREATE APP FIRST

// THEN set up rate limiter
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // limit each IP to 100 requests per windowMs
    message: 'Too many requests, please try again later.'
});

// THEN apply middleware
app.use(cors());
app.use(express.json());
app.use(express.static('.'));
app.use('/api/', limiter); // Apply rate limiter to API routes

// THEN define routes
app.post('/api/chat', async (req, res) => {
    try {
        const { apiKey, messages } = req.body;
        
        console.log('Sending to Groq:', messages);
        
        const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${apiKey}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                model: 'llama-3.1-8b-instant',
                messages: messages,
                max_tokens: 1000,
                temperature: 0.7
            })
        });
        
        const data = await response.json();
        console.log('Groq response:', JSON.stringify(data, null, 2));
        
        res.json(data);
    } catch (error) {
        console.error('Server error:', error);
        res.status(500).json({ error: error.message });
    }
});

// FINALLY start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
});