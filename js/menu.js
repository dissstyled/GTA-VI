const botonMenu = document.querySelector('#boton-menu');
const menu = document.querySelector('#menu');

function cerrarMenu() {
    menu.classList.add('hidden');
    botonMenu.classList.remove('abierto');
    botonMenu.setAttribute('aria-expanded', 'false');
    botonMenu.setAttribute('aria-label', 'Abrir menú');
}

botonMenu.addEventListener('click', function () {
    if (menu.classList.contains('hidden')) {
        menu.classList.remove('hidden');
        botonMenu.classList.add('abierto');
        botonMenu.setAttribute('aria-expanded', 'true');
        botonMenu.setAttribute('aria-label', 'Cerrar menú');
    } else {
        cerrarMenu();
    }
});

menu.querySelectorAll('a').forEach(function (enlace) {
    enlace.addEventListener('click', cerrarMenu);
});

document.addEventListener('keydown', function (evento) {
    if (evento.key === 'Escape') {
        cerrarMenu();
    }
});

const raiz = document.documentElement;
const botonModo = document.querySelector('#cambiar-modo');

function actualizarModo() {
    const oscuro = raiz.classList.contains('oscuro');
    const nombre = oscuro ? 'Activar modo claro' : 'Activar modo oscuro';
    botonModo.setAttribute('aria-pressed', oscuro ? 'true' : 'false');
    botonModo.setAttribute('aria-label', nombre);
    botonModo.setAttribute('title', nombre);
    botonModo.querySelector('span').textContent = oscuro ? 'Modo claro' : 'Modo oscuro';
}

if (localStorage.getItem('modo') === 'oscuro') {
    raiz.classList.add('oscuro');
}
actualizarModo();

botonModo.addEventListener('click', function () {
    raiz.classList.toggle('oscuro');
    localStorage.setItem('modo', raiz.classList.contains('oscuro') ? 'oscuro' : 'claro');
    actualizarModo();
});
