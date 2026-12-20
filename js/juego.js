const verMarcadores = window.location.search.includes('marcadores');

const reducirMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;


/* ---------- 0 · PREPARAR: plugin y Lenis sincronizado con ScrollTrigger ---------- */
gsap.registerPlugin(ScrollTrigger);

const lenis = new Lenis({ anchors: true });
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add(function (tiempo) {
    lenis.raf(tiempo * 1000);
});
gsap.ticker.lagSmoothing(0);
ScrollTrigger.addEventListener('refresh', function () {
    lenis.resize();
});

document.querySelectorAll('model-viewer').forEach(function (visor) {
    const carga = visor.querySelector('.carga');
    const relleno = visor.querySelector('.carga-relleno');
    const porcentaje = visor.querySelector('.carga-porcentaje');

    visor.addEventListener('progress', function (evento) {
        const progreso = evento.detail.totalProgress;
        relleno.style.width = (progreso * 100) + '%';
        porcentaje.textContent = Math.round(progreso * 100);
    });

    visor.addEventListener('load', function () {
        carga.classList.add('oculta');
        ScrollTrigger.refresh();
    });

    visor.addEventListener('error', function () {
        carga.classList.add('error');
        carga.querySelector('.carga-texto').textContent = 'No se ha podido cargar el modelo 3D';
    });
});


if (reducirMovimiento) {
    document.documentElement.classList.remove('js');
} else {
    animarPagina();
}


function animarPagina() {
    /* ---------- 1 · PORTADA: capas de la diapositiva ---------- */
    const portada = document.querySelector('.portada-juego');

    const capas = [
        { selector: '.epoca-fondo', retraso: 0.1, escala: 1 },
        { selector: '.epoca-logo', retraso: 0.8, escala: 1.1 },
        { selector: '.epoca-personaje', retraso: 0.75, escala: 1.13 },
        { selector: '.epoca-delante', retraso: 0.7, escala: 1.16 }
    ];

    const salida = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
            trigger: portada,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
            invalidateOnRefresh: true,
            markers: verMarcadores
        }
    });

    capas.forEach(function (capa) {
        const elementos = portada.querySelectorAll(capa.selector);
        if (!elementos.length) {
            return;
        }
        salida.to(elementos, {
            y: function () {
                return portada.offsetHeight * capa.retraso;
            },
            scale: capa.escala
        }, 0);
    });


    /* ---------- 2 · MODELO 3D: giro con el scroll, en reposo y con el ratón ---------- */
    const visor = document.querySelector('.juego-modelo');
    const vuelta = 180;
    const reposoPorSegundo = 3;
    const camara = { giro: -vuelta / 2, reposo: 0 };
    let partida;
    let tocando = false;
    let ultimoToque = 0;

    function soltar() {
        tocando = false;
        ultimoToque = Date.now();
    }

    visor.addEventListener('pointerdown', function () {
        tocando = true;
    });
    window.addEventListener('pointerup', soltar);
    window.addEventListener('pointercancel', soltar);

    function moverCamara() {
        const giro = partida.theta + (camara.giro + camara.reposo) * Math.PI / 180;
        visor.cameraOrbit = giro + 'rad ' + partida.phi + 'rad ' + partida.radius + 'm';
    }

    visor.addEventListener('load', function () {
        partida = visor.getCameraOrbit();

        visor.addEventListener('camera-change', function (evento) {
            if (evento.detail.source === 'user-interaction') {
                partida = visor.getCameraOrbit();
                partida.theta -= (camara.giro + camara.reposo) * Math.PI / 180;
                ultimoToque = Date.now();
            }
        });

        gsap.ticker.add(function (tiempo, delta) {
            if (tocando || ScrollTrigger.isScrolling() || Date.now() - ultimoToque < 500) {
                return;
            }
            camara.reposo += reposoPorSegundo * delta / 1000;
            moverCamara();
        });

        gsap.to(camara, {
            giro: vuelta / 2,
            ease: 'none',
            onUpdate: moverCamara,
            scrollTrigger: {
                trigger: visor,
                start: 'top bottom',
                end: 'bottom top',
                scrub: true,
                markers: verMarcadores
            }
        });
    });


    /* ---------- 3 · ENTRADAS: textos, modelo y mapa ---------- */
    gsap.utils.toArray('.entrar').forEach(function (elemento) {
        gsap.from(elemento, {
            y: 60,
            autoAlpha: 0,
            duration: 1,
            ease: 'power3.out',
            scrollTrigger: {
                trigger: elemento,
                start: 'top 80%',
                toggleActions: 'play none none reverse',
                markers: verMarcadores
            }
        });
    });


    /* ---------- 4 · HISTORIA: la saga en horizontal con la rueda ---------- */
    ScrollTrigger.create({
        trigger: '#historia',
        start: function () {
            return 'top ' + document.querySelector('.cabecera').offsetHeight;
        },
        end: '+=40%',
        pin: true,
        invalidateOnRefresh: true,
        markers: verMarcadores
    });

    const pista = document.querySelector('.historia-pista');
    let destino = 0;
    let ultimaRueda = 0;

    pista.addEventListener('wheel', function (evento) {
        const delta = Math.abs(evento.deltaX) > Math.abs(evento.deltaY) ? evento.deltaX : evento.deltaY;
        const maximo = pista.scrollWidth - pista.clientWidth;
        if (Date.now() - ultimaRueda > 600) {
            destino = pista.scrollLeft;
        }
        if ((delta < 0 && destino <= 0) || (delta > 0 && destino >= maximo)) {
            return;
        }
        evento.preventDefault();
        evento.stopPropagation();
        ultimaRueda = Date.now();
        destino = Math.min(maximo, Math.max(0, destino + delta));
        gsap.to(pista, { scrollLeft: destino, duration: 0.6, ease: 'power2.out', overwrite: true });
    }, { passive: false });
}
