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
    /* ---------- 1 · INICIO: modelo 3D del mando ---------- */
    const visor = document.querySelector('.mando');
    const vuelta = 180;
    const reposoPorSegundo = 3;
    const camara = { giro: 0, reposo: 0 };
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
            giro: vuelta,
            ease: 'none',
            onUpdate: moverCamara,
            scrollTrigger: {
                trigger: '#inicio',
                start: 'top top',
                end: 'bottom top',
                scrub: true,
                markers: verMarcadores
            }
        });
    });

    gsap.to('.inicio-fondo', {
        y: function () {
            return document.querySelector('#inicio').offsetHeight * 0.3;
        },
        ease: 'none',
        scrollTrigger: {
            trigger: '#inicio',
            start: 'top top',
            end: 'bottom top',
            scrub: true,
            invalidateOnRefresh: true,
            markers: verMarcadores
        }
    });


    /* ---------- 2 · ÉPOCAS: scroll horizontal ---------- */
    const epocas = gsap.utils.toArray('.epoca');
    const ultima = epocas.length - 1;
    const conRaton = window.matchMedia('(pointer: fine)').matches;
    const duracion = 0.8;
    const pausa = 0.15;
    const suave = gsap.parseEase('power2.inOut');
    let moviendo = false;
    let pendiente = 0;
    let ultimaRueda = 0;
    let dentroAntes = false;

    const horizontal = gsap.timeline({
        defaults: { ease: 'none', duration: 1 },
        scrollTrigger: {
            trigger: '#epocas',
            start: 'top top',
            end: '+=' + ultima * 100 + '%',
            pin: true,
            scrub: true,
            invalidateOnRefresh: true,
            markers: verMarcadores,
            onEnterBack: function (self) {
                if (conRaton && !moviendo) {
                    deslizar(self.end);
                }
            }
        }
    });

    horizontal.to('.epocas-pista', { xPercent: -100 * ultima, duration: ultima });

    const capas = [
        { selector: '.epoca-fondo', retraso: 0.1, escala: 1 },
        { selector: '.epoca-texto, .epoca-marca', retraso: 0.35, escala: 1 },
        { selector: '.epoca-logo', retraso: 0.8, escala: 1.1 },
        { selector: '.epoca-personaje', retraso: 0.75, escala: 1.13 },
        { selector: '.epoca-delante', retraso: 0.7, escala: 1.16 }
    ];

    epocas.forEach(function (epoca, i) {
        if (!epoca.querySelector('.epoca-escena')) {
            return;
        }
        capas.forEach(function (capa) {
            const elementos = epoca.querySelectorAll(capa.selector);
            if (!elementos.length) {
                return;
            }
            if (i > 0) {
                horizontal.from(elementos, {
                    x: function () {
                        return -epoca.offsetWidth * capa.retraso;
                    },
                    scale: capa.escala
                }, i - 1);
            }
            if (i < ultima) {
                horizontal.to(elementos, {
                    x: function () {
                        return epoca.offsetWidth * capa.retraso;
                    },
                    scale: capa.escala
                }, i);
            }
        });
    });

    function paradas() {
        const tramo = horizontal.scrollTrigger;
        const lista = [0];
        for (let i = 0; i <= ultima; i++) {
            lista.push(tramo.start + (tramo.end - tramo.start) * i / ultima);
        }
        return lista;
    }

    function pasar(abajo) {
        const y = window.scrollY;
        const lista = paradas();
        if (!abajo) {
            lista.reverse();
        }
        const destino = lista.find(function (parada) {
            return abajo ? parada > y + 1 : parada < y - 1;
        });
        if (destino !== undefined) {
            deslizar(destino);
        } else if (abajo) {
            deslizar('#comprar');
        }
    }

    function deslizar(destino) {
        moviendo = true;
        lenis.scrollTo(destino, {
            duration: duracion,
            easing: suave,
            lock: true,
            force: true
        });
        setTimeout(function () {
            moviendo = false;
            if (pendiente !== 0) {
                const abajo = pendiente > 0;
                pendiente = 0;
                pasar(abajo);
            }
        }, (duracion + pausa) * 1000);
    }

    function irA(destino) {
        if (destino === '#epocas') {
            deslizar(paradas()[1]);
        } else {
            deslizar(destino);
        }
    }

    document.querySelectorAll('a[href^="#"]').forEach(function (enlace) {
        enlace.addEventListener('click', function (evento) {
            evento.preventDefault();
            irA(enlace.getAttribute('href'));
        });
    });

    function dentroDeEpocas(abajo) {
        const fin = horizontal.scrollTrigger.end;
        return window.scrollY <= fin + 1 || (!abajo && window.scrollY <= fin + window.innerHeight + 1);
    }

    if (!conRaton) {
        let toqueX = null;
        let toqueY = null;
        let toqueDentro = false;

        window.addEventListener('touchstart', function (evento) {
            toqueX = evento.touches[0].clientX;
            toqueY = evento.touches[0].clientY;
            toqueDentro = false;
        }, { passive: true });

        window.addEventListener('touchmove', function (evento) {
            if (toqueY === null || evento.touches.length > 1) {
                return;
            }
            toqueDentro = dentroDeEpocas(toqueY > evento.touches[0].clientY);
            if (toqueDentro) {
                evento.preventDefault();
            }
        }, { passive: false });

        window.addEventListener('touchend', function (evento) {
            if (toqueY === null || !toqueDentro) {
                toqueY = null;
                return;
            }
            const distanciaX = toqueX - evento.changedTouches[0].clientX;
            const distanciaY = toqueY - evento.changedTouches[0].clientY;
            toqueY = null;
            if (Math.abs(distanciaY) < 40 || Math.abs(distanciaY) < Math.abs(distanciaX)) {
                return;
            }
            const abajo = distanciaY > 0;
            if (moviendo) {
                pendiente = abajo ? 1 : -1;
                return;
            }
            pasar(abajo);
        });

        let esperaScroll;

        window.addEventListener('scroll', function () {
            clearTimeout(esperaScroll);
            esperaScroll = setTimeout(function () {
                const y = window.scrollY;
                const lista = paradas();
                lista.push(horizontal.scrollTrigger.end + window.innerHeight);
                if (toqueY !== null || moviendo || y > lista[lista.length - 1] + 1) {
                    return;
                }
                const cerca = lista.reduce(function (a, b) {
                    return Math.abs(b - y) < Math.abs(a - y) ? b : a;
                });
                if (Math.abs(cerca - y) > 2) {
                    deslizar(cerca);
                }
            }, 150);
        });
    }

    if (conRaton) {
        window.addEventListener('wheel', function (evento) {
            const delta = Math.abs(evento.deltaX) > Math.abs(evento.deltaY) ? evento.deltaX : evento.deltaY;
            if (delta === 0) {
                return;
            }
            const abajo = delta > 0;
            const ahora = Date.now();
            const golpeNuevo = ahora - ultimaRueda > 200;
            ultimaRueda = ahora;

            const fin = horizontal.scrollTrigger.end;
            const dentro = window.scrollY <= fin + 1 || (!abajo && window.scrollY < fin + window.innerHeight);
            const recienEntrado = dentro && !dentroAntes;
            dentroAntes = dentro;
            document.body.toggleAttribute('data-lenis-prevent', dentro);
            if (!dentro) {
                return;
            }
            evento.preventDefault();
            if (!golpeNuevo && !recienEntrado) {
                return;
            }
            if (moviendo) {
                pendiente = abajo ? 1 : -1;
                return;
            }
            pasar(abajo);
        }, { capture: true, passive: false });
    }


    /* ---------- 3 · COMPRAR: pack GTA VI + PS5 ---------- */

}
