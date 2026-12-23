/* validacion.js - El servidor vuelve a validar todo: no confía en el navegador */
'use strict';

const Vet = require('./public/js/datos.js'); // mismas reglas que usa el front-end

function texto(valor) {
    return typeof valor === 'string' ? valor.trim() : '';
}

// Devuelve { datos } si la cita es válida o { codigo, errores } si no
function validarCita(cuerpo, citas) {
    const c = cuerpo || {};
    const datos = {
        dueno: texto(c.dueno),
        telefono: texto(c.telefono),
        correo: texto(c.correo),
        mascota: texto(c.mascota),
        especie: texto(c.especie),
        servicio: texto(c.servicio),
        fecha: texto(c.fecha),
        hora: texto(c.hora),
        notas: texto(c.notas)
    };
    const errores = [];

    if (datos.dueno.length < 3 || datos.dueno.length > 60 || !/^\p{L}[\p{L} '.-]*$/u.test(datos.dueno)) {
        errores.push('El nombre del dueño debe tener de 3 a 60 letras.');
    }
    if (!/^\d{7,10}$/.test(datos.telefono)) {
        errores.push('El teléfono debe tener de 7 a 10 dígitos.');
    }
    if (datos.correo && (datos.correo.length > 80 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(datos.correo))) {
        errores.push('El correo no es válido.');
    }
    if (datos.mascota.length < 2 || datos.mascota.length > 40) {
        errores.push('El nombre de la mascota debe tener de 2 a 40 caracteres.');
    }
    if (!['Perro', 'Gato', 'Otra'].includes(datos.especie)) {
        errores.push('La especie debe ser Perro, Gato u Otra.');
    }
    if (datos.notas.length > 200) {
        errores.push('Las observaciones admiten hasta 200 caracteres.');
    }

    const servicio = Vet.buscarServicio(datos.servicio);
    if (!servicio) {
        errores.push('El servicio no existe.');
    }
    const problema = Vet.problemaFecha(datos.fecha);
    if (problema) {
        errores.push({
            invalida: 'La fecha debe tener el formato AAAA-MM-DD.',
            pasada: 'La fecha no puede ser anterior a hoy.',
            lejana: 'Solo se puede agendar hasta 90 días antes.',
            cerrado: 'La clínica no atiende ese día.'
        }[problema]);
    }
    if (errores.length > 0) {
        return { codigo: 400, errores };
    }

    // La hora debe ser una de las que ofrece la agenda para ese día
    if (!Vet.horariosLibres(datos.fecha, servicio, []).includes(datos.hora)) {
        return { codigo: 400, errores: ['La hora está fuera del horario de atención.'] };
    }
    if (!Vet.horariosLibres(datos.fecha, servicio, citas).includes(datos.hora)) {
        return { codigo: 409, errores: ['Ese horario ya está ocupado.'] };
    }
    datos.duracion = servicio.duracion; // la decide el servidor
    return { datos };
}

module.exports = { validarCita };
