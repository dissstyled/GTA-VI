/* =========================================================
   main.js · GTA y PlayStation
   GSAP + ScrollTrigger + Lenis + model-viewer
   Docs: https://gsap.com/docs/v3/Plugins/ScrollTrigger/
   ========================================================= */

// Abre index.html?marcadores para ver el inicio y el fin de cada ScrollTrigger
const verMarcadores = window.location.search.includes('marcadores');

// ¿El sistema pide "reducir movimiento"?
const reducirMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;


/* ---------- 0 · PREPARAR: plugin y Lenis sincronizado con ScrollTrigger ---------- */
gsap.registerPlugin(ScrollTrigger);

const lenis = new Lenis({ anchors: true });   // sin autoRaf: lo mueve el reloj de GSAP
lenis.on('scroll', ScrollTrigger.update);     // cada vez que Lenis mueve la página, ScrollTrigger se entera
gsap.ticker.add(function (tiempo) {
    lenis.raf(tiempo * 1000);                 // GSAP cuenta en segundos y Lenis en milisegundos
});
gsap.ticker.lagSmoothing(0);


if (reducirMovimiento) {
    document.documentElement.classList.remove('js');   // sin animaciones: la web se ve "normal"
} else {
    animarPagina();
}


// Cada sección, su bloque numerado (mismo número que en index.html)
function animarPagina() {
    /* ---------- 1 · INICIO: modelo 3D del mando ---------- */


    /* ---------- 2 · ÉPOCAS: scroll horizontal ---------- */
    // Con ratón, cada golpe de rueda da un paso: Inicio → PS1 → … → PS5 → Comprar
    const ultima = gsap.utils.toArray('.epoca').length - 1;           // índice de la última diapositiva (PS5)
    const conRaton = window.matchMedia('(pointer: fine)').matches;   // ratón o trackpad (no pantalla táctil)
    const duracion = 0.8;                                 // segundos que tarda cada paso
    const suave = gsap.parseEase('power2.inOut');         // arranca y frena suave, sin cola larga
    let moviendo = false;    // true mientras dura un paso
    let pendiente = 0;       // golpe que llegó a medio paso: 1 abajo, -1 arriba, 0 ninguno
    let ultimaRueda = 0;     // cuándo se movió la rueda por última vez (ms)
    let dentroAntes = false; // ¿el golpe anterior ya estaba en la zona de pasos?

    // La sección se queda fija y la pista avanza en horizontal: una pantalla de scroll por diapositiva
    const horizontal = gsap.to('.epocas-pista', {
        xPercent: -100 * ultima,
        ease: 'none',
        scrollTrigger: {
            trigger: '#epocas',
            start: 'top top',
            end: '+=' + ultima * 100 + '%',
            pin: true,
            scrub: true,
            invalidateOnRefresh: true,
            markers: verMarcadores,
            // En táctil se desliza con el dedo y, al soltar, se coloca en la diapositiva más cercana
            snap: conRaton ? false : { snapTo: 1 / ultima, duration: { min: 0.3, max: 0.8 }, ease: 'power2.inOut' },
            // Si Lenis entra lanzado desde abajo sin pasar por la rueda, se coloca en la PS5
            onEnterBack: function (self) {
                if (conRaton && !moviendo) {
                    deslizar(self.end);
                }
            }
        }
    });

    // En táctil, Inicio también se coloca solo: arriba del todo o en la PS1
    if (!conRaton) {
        ScrollTrigger.create({
            trigger: '#inicio',
            start: 'top top',
            end: 'bottom top',
            snap: { snapTo: 1, duration: { min: 0.3, max: 0.8 }, ease: 'power2.inOut' }
        });
    }

    // Paradas de la rueda: Inicio (arriba del todo) y una por diapositiva (PS1 al empezar el tramo fijado, PS5 al acabarlo)
    function paradas() {
        const st = horizontal.scrollTrigger;
        const lista = [0];
        for (let i = 0; i <= ultima; i++) {
            lista.push(st.start + (st.end - st.start) * i / ultima);
        }
        return lista;
    }

    // Un paso hacia abajo o hacia arriba; después de la PS5 sigue hasta Comprar
    function pasar(abajo) {
        const y = window.scrollY;
        const lista = paradas();
        if (!abajo) {
            lista.reverse();
        }
        const destino = lista.find(function (parada) {
            return abajo ? parada > y + 1 : parada < y - 1;   // la primera parada en esa dirección
        });
        if (destino !== undefined) {
            deslizar(destino);
        } else if (abajo) {
            deslizar('#comprar');
        }
    }

    // Desliza con Lenis; al acabar, da el golpe que quedó pendiente (si lo hay)
    function deslizar(destino) {
        moviendo = true;
        lenis.scrollTo(destino, {
            duration: duracion,
            easing: suave,
            lock: true,      // Lenis no suma la rueda que llegue mientras tanto
            force: true      // aunque Lenis estuviera a medio movimiento
        });
        // Con el reloj y no con onComplete de Lenis: igual en un ordenador rápido que en uno lento
        setTimeout(function () {
            moviendo = false;
            if (pendiente !== 0) {
                const abajo = pendiente > 0;
                pendiente = 0;
                pasar(abajo);
            }
        }, duracion * 1000);
    }

    if (conRaton) {
        // capture: true → se ejecuta antes que Lenis, así decidimos si Lenis puede mover la página
        window.addEventListener('wheel', function (evento) {
            // Vale la rueda vertical y el gesto horizontal del trackpad
            const delta = Math.abs(evento.deltaX) > Math.abs(evento.deltaY) ? evento.deltaX : evento.deltaY;
            if (delta === 0) {
                return;
            }
            const abajo = delta > 0;
            const ahora = Date.now();
            const golpeNuevo = ahora - ultimaRueda > 200;   // la rueda llevaba 0,2 s quieta: es otro golpe
            ultimaRueda = ahora;

            // Zona de pasos: Inicio y Épocas; subiendo, también la pantalla de debajo (así entra sin rebote)
            const fin = horizontal.scrollTrigger.end;
            const dentro = window.scrollY <= fin + 1 || (!abajo && window.scrollY < fin + window.innerHeight);
            const recienEntrado = dentro && !dentroAntes;
            dentroAntes = dentro;
            document.body.toggleAttribute('data-lenis-prevent', dentro);   // dentro, Lenis no hace caso a la rueda
            if (!dentro) {
                return;                                     // fuera: scroll normal con Lenis
            }
            evento.preventDefault();                        // dentro, la rueda solo da pasos
            if (!golpeNuevo && !recienEntrado) {
                return;                                     // mismo golpe: no se acumula
            }
            if (moviendo) {
                pendiente = abajo ? 1 : -1;                 // se da al acabar este paso (como mucho uno)
                return;
            }
            pasar(abajo);
        }, { capture: true, passive: false });
    }


    /* ---------- 3 · COMPRAR: pack GTA VI + PS5 ---------- */

}
