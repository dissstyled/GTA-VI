const pantallaCarga = document.querySelector('.pantalla-carga');
const rellenoCarga = pantallaCarga.querySelector('.pantalla-carga-relleno');
const imagenesCarga = document.querySelectorAll('img:not([loading="lazy"])');
const modelosCarga = document.querySelectorAll('model-viewer');
const pasosCarga = imagenesCarga.length + modelosCarga.length + 1;
let pasosHechos = 0;

function ocultarCarga() {
    rellenoCarga.style.width = '100%';
    pantallaCarga.classList.add('oculta');
}

function avanzarCarga() {
    pasosHechos++;
    rellenoCarga.style.width = (pasosHechos / pasosCarga * 100) + '%';
    if (pasosHechos === pasosCarga) {
        ocultarCarga();
    }
}

imagenesCarga.forEach(function (imagen) {
    if (imagen.complete) {
        avanzarCarga();
    } else {
        imagen.addEventListener('load', avanzarCarga);
        imagen.addEventListener('error', avanzarCarga);
    }
});

modelosCarga.forEach(function (modelo) {
    modelo.addEventListener('load', avanzarCarga);
    modelo.addEventListener('error', avanzarCarga);
});

window.addEventListener('load', avanzarCarga);
setTimeout(ocultarCarga, 10000);
