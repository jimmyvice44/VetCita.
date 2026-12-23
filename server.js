/* server.js - Configura Express: lee JSON, sirve el front-end y monta la API */
'use strict';

const path = require('path');
const express = require('express');
const rutasCitas = require('./rutas/citas');

const app = express();

app.use(express.json({ limit: '10kb' }));                    // lee el cuerpo JSON
app.use(express.static(path.join(__dirname, 'public')));     // archivos estáticos

app.use('/api/citas', rutasCitas);

// Cualquier otra ruta de la API no existe
app.use('/api', function (req, res) {
    res.status(404).json({ error: 'Ruta no encontrada.' });
});

// Errores: JSON mal escrito (400) o fallo inesperado (500)
app.use(function (error, req, res, next) {
    if (error.type === 'entity.parse.failed') {
        return res.status(400).json({ error: 'El cuerpo no es un JSON válido.' });
    }
    console.error(error);
    res.status(error.status || 500).json({ error: 'Error en el servidor.' });
});

// Solo escucha si se ejecuta directamente (las pruebas importan la app)
if (require.main === module) {
    const PUERTO = process.env.PORT || 3000;
    app.listen(PUERTO, function () {
        console.log('VetCita en http://localhost:' + PUERTO);
    });
}

module.exports = app;
