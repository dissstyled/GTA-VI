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


    /* ---------- 3 · COMPRAR: pack GTA VI + PS5 ---------- */

}
