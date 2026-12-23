/* repositorio.js - Guarda las citas en un archivo JSON */
'use strict';

const fs = require('fs');
const path = require('path');

const ARCHIVO = process.env.ARCHIVO_DATOS || path.join(__dirname, 'data', 'citas.json');

function leer() {
    try {
        return JSON.parse(fs.readFileSync(ARCHIVO, 'utf8'));
    } catch (error) {
        if (error.code === 'ENOENT') { return []; } // todavía no hay citas
        throw error;
    }
}

function guardar(citas) {
    fs.mkdirSync(path.dirname(ARCHIVO), { recursive: true });
    fs.writeFileSync(ARCHIVO, JSON.stringify(citas, null, 2));
}

module.exports = { leer, guardar };
