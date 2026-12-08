const express = require('express');
const redis = require('redis');
const app = express();
const port = 8080;
const os = require('os');

// Configuración de conexión a Redis
// Asegúrate de reemplazar '127.0.0.1' y 6379 con la IP y puerto de tu servidor
const redisClient = redis.createClient({
    socket: {
        host: 'cache-redis-container', // O la IP de tu servidor Redis
        port: 6379           // O el puerto de tu servidor Redis
    }
});

redisClient.on('connect', () => {
    console.log('Conectado a Redis!');
});

redisClient.on('error', (err) => {
    console.error('Error de conexión a Redis:', err);
});

// Conectar al cliente Redis
(async () => {
    try {
      await redisClient.connect();
      console.log('conexión establecida correctamente');
    } catch (error) {
      console.log('No se pudo conecta a Redis:', error);
      process.exit(1);
    }
})();

const hostname = os.hostname();
console.log("*******************************")
console.log(hostname)
console.log("*******************************")
app.get('/', async (req, res) => {
    let connectionStatus = 'Desconectado';
    let redisVersion = '';

    try {
        if (redisClient.isReady) {
            connectionStatus = 'Conectado';
            const info = await redisClient.info('server');
            const versionMatch = info.match(/redis_version:([0-9.]+)/);
            if (versionMatch && versionMatch[1]) {
                redisVersion = versionMatch[1];
            }
        } else {
            connectionStatus = 'Intentando conectar...';
        }
    } catch (error) {
        console.error('Error al obtener la información de Redis:', error);
        redisVersion = `Error: ${error.message}`;
    }

    res.send(`
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Versión de Redis</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            display: flex;
            justify-content: center;
            align-items: center;
            min-height: 100vh;
            margin: 0;
            background-color: #f4f4f4;
        }
        .container {
            background-color: #fff;
            padding: 30px;
            border-radius: 8px;
            box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);
            text-align: center;
        }
        h1 {
            color: #333;
        }
        p {
            font-size: 0.9em;
            color: #888;
            margin-top: 10px;
        }
        .connected {
            color: green;
        }
        .disconnected {
            color: red;
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>Versión del Servicio Redis en ${hostname}</h1>
        <p>La versión de Redis es: <strong>${redisVersion}</strong></p>
        <p class="status">Estado de la conexión: <span class="${connectionStatus === 'Conectado' ? 'connected' : 'disconnected'}">${connectionStatus}</span></p>
    </div>
</body>
</html>
    `);
});

// Iniciar el servidor
app.listen(port, () => {
    console.log(`Servidor escuchando en el puerto ${port}`);
});
