const http = require('http');
const fs = require('fs');
const path = require('path');
const axios = require('axios');
require('dotenv').config();

const apiKey = process.env.API_KEY;

// Function to fetch weather data
async function fetchWeatherData(city) {
    const apiUrl = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}`;

    try {
        const response = await axios.get(apiUrl);
        const data = response.data;

        return {
            city: data.name,
            temperature: (data.main.temp - 273.15).toFixed(2) + ' °C',
            description: data.weather[0].description
        };
    } catch (error) {
        return null;
    }
}

const url = require('url');

const server = http.createServer(async (req, res) => {
    const parsedUrl = url.parse(req.url, true);

    if (req.method === 'GET' && parsedUrl.pathname === '/') {
        const filePath = path.join(__dirname, 'index.html');
        fs.readFile(filePath, 'utf8', (err, data) => {
            if (err) {
                res.writeHead(500);
                res.end("Internal Server Error");
            } else {
                res.writeHead(200, { 'Content-Type': 'text/html' });
                res.end(data);
            }
        });
    }

    else if (req.method === 'GET' && parsedUrl.pathname === '/weather') {
        const location = parsedUrl.query.location;

        if (!location) {
            res.writeHead(400);
            return res.end(JSON.stringify({ error: "Location missing" }));
        }

        const weather = await fetchWeatherData(location);

        if (!weather) {
            res.writeHead(404);
            return res.end(JSON.stringify({ error: "City not found" }));
        }

        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(weather));
    }

    else {
        res.writeHead(404);
        res.end("Not Found");
    }
});

const PORT = 3000;
server.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
