/* 
   ----------------------------------------------------
   CONFIGURACIÓN INICIAL Y VARIABLES GLOBALES
   ----------------------------------------------------
*/

// 1. Variable para permitir que la animación inicie visualmente
let isAudioEnabled = true; 

// 2. Variables de control del efecto de escritura
let phraseIndex = 0; 
let charIndex = 0;   
let isDeleting = false; 
let typingTimeout = null; 

let currentVideoId = null;

/* 
   BASE DE DATOS DE CONTENIDO
*/
const contentDB = [
    // --- ANIVERSARIOS ---
{
     id: 1,
        title: "Since the first 'yes'",
        titleImg: "assets/img/dps_logo.png",
        type: 'year',
        img: "assets/img/dps_portada.png",
        videoSrc: "assets/video/dps_movie.mp4",
        desc: "From that first nervous date to their first Christmas together. Two people, one destiny, and 365 days of adventures that changed their lives forever.",
        year: "2025",
        match: "100%",
        duration: "12 Months",
        locked: false,
        playable: true
},
{
    id: 2,
    title: "Año 2: Próximamente",
    type: 'coming',
    img: "assets/img/year2.jpg",
    desc: "Esta historia aún no se ha escrito...",
    year: "2026",
    match: "???",
    duration: "Próximamente",
    locked: true,
    playable: false
},
{
    id: 3,
    title: "Año 3: Próximamente",
    type: 'coming',
    img: "assets/img/year3.jpg",
    desc: "Esta historia aún no se ha escrito...",
    year: "2027",
    match: "???",
    duration: "Próximamente",
    locked: true,
    playable: false
},
{
    id: 4,
    title: "Año 4: Próximamente",
    type: 'coming',
    img: "assets/img/year4.jpg",
    desc: "Esta historia aún no se ha escrito...",
    year: "2028",
    match: "???",
    duration: "Próximamente",
    locked: true,
    playable: false
},
];

// REFERENCIAS DOM
const mysteryLanding = document.getElementById('mystery-landing');
const typingElement = document.getElementById('typing-text');
const startBtn = document.getElementById('start-btn');
const videoContainer = document.getElementById('video-intro-container');
const videoPlayer = document.getElementById('netflix-video');
const profileGate = document.getElementById('profile-gate');
const homeInterface = document.getElementById('netflix-home');
const modal = document.getElementById('movie-modal');

// FRASES A ESCRIBIR
const phrases = [
    "My Love",
    "This gift is to celebrate our love",
    "Make yourself comfortable and enjoy this journey",
    "Happy anniversary, my love!" 
];

function playYear1() {
    const firstYear = contentDB.find(item => item.id === 1);
    openModal(firstYear);
}
/* 
   ----------------------------------------------------
   FUNCIONES AUXILIARES (Para evitar errores)
   ----------------------------------------------------
*/

// Función placeholder por si no tienes lógica de audio aún
function playTypingASMR(char) {
    // Si tienes un archivo de audio real, descomenta la lógica aquí.
    // Por ahora está vacía para que no de error en consola.
    // console.log("Reproduciendo sonido para: " + char);
}

// Función de inicio
function initOverlay() {
    // Iniciamos el efecto de escritura
    typeEffect();
}

/* 
   ----------------------------------------------------
   LÓGICA DE ESCRITURA (TYPEWRITER EFFECT)
   ----------------------------------------------------
*/

function typeEffect() {
    
    
    const currentPhrase = phrases[phraseIndex];
    let typeSpeed = 50; 

    if (isDeleting) {
        typingElement.innerText = currentPhrase.substring(0, charIndex - 1);
        charIndex--;
        typeSpeed = 30; // Borrado un poco más rápido
    } else {
        typingElement.innerText = currentPhrase.substring(0, charIndex + 1);
        charIndex++;
        
        // Reproducir sonido solo si estamos avanzando y la función existe
        if (charIndex <= currentPhrase.length) {
             let charToSound = currentPhrase.charAt(charIndex - 1);
             playTypingASMR(charToSound);
        }

        const randomVariation = Math.floor(Math.random() * 80); 
        typeSpeed += randomVariation; 
        
        // Pausa natural en comas y puntos
        const lastChar = currentPhrase.charAt(charIndex - 1);
        if (lastChar === ',' || lastChar === '.') typeSpeed += 200;
    }

    // CONTROL DE FLUJO
    if (!isDeleting && charIndex === currentPhrase.length) {
        // ¿Es la última frase?
        if (phraseIndex === phrases.length - 1) {
            // Fin de todas las frases -> Mostrar botón
            if(startBtn) {
                startBtn.classList.add('fade-in'); // Asegúrate de tener CSS para esta clase
                startBtn.style.opacity = "1";
                startBtn.style.cursor = "pointer";
                startBtn.style.pointerEvents = "auto"; // Habilitar clics
            }
            return; // Detener la recursión
        }
        
        // Si no es la última, esperar y borrar
        typeSpeed = 2000; 
        isDeleting = true;
        
    } else if (isDeleting && charIndex === 0) {
        isDeleting = false;
        phraseIndex++; 
        typeSpeed = 1000; 
    }

    // Loop recursivo con Timeout
    typingTimeout = setTimeout(typeEffect, typeSpeed);
}

// INICIAR AL CARGAR LA PÁGINA
window.onload = function() {

    const session = localStorage.getItem("anniversarySession");

    // Siempre ocultamos todo primero
    mysteryLanding.classList.add("hidden");
    videoContainer.classList.add("video-hidden");
    homeInterface.classList.add("hidden");
    profileGate.classList.add("hidden");

    if (session === "active") {
        // Si hay sesión → ir directo al HOME
        homeInterface.classList.remove("hidden");
        renderContent();
    } else {
        // Si NO hay sesión → mostrar selector de perfil
        profileGate.classList.remove("hidden");
        startBackgroundSlideshow();
    }
};

/* 
   ----------------------------------------------------
   CONTROL DE EVENTOS E INTERFAZ NETFLIX
   ----------------------------------------------------
*/

if(startBtn) {
    startBtn.addEventListener('click', () => {
        // DETENER TODO EL SONIDO Y LA ESCRITURA AL CLICK
        isAudioEnabled = false; 
        if(typingTimeout) clearTimeout(typingTimeout); 
        
        // Ocultar landing y mostrar video
        if(mysteryLanding) mysteryLanding.classList.add('hidden'); 
        if(videoContainer) videoContainer.classList.remove('video-hidden'); 
        
        // Reproducir video si existe
        if(videoPlayer) {
            videoPlayer.volume = 1.0; 
            videoPlayer.play().catch(e => console.log("Error reproduciendo video:", e));
        }
    });
}

if(videoPlayer) {
    videoPlayer.addEventListener('ended', () => {
        if(videoContainer) videoContainer.classList.add('video-hidden');
        if(profileGate) {
            profileGate.classList.remove('hidden'); 
            startBackgroundSlideshow(); // <--- INICIA EL CARRUSEL AQUÍ
        } 
    });
}

// Función global para llamar desde el HTML (ej: onclick="enterNetflixHome()")
window.enterNetflixHome = function() {
    // Reproducir el sonido clásico "Tudum"
    const sound = document.getElementById('netflix-sound');
    if(sound) sound.play();

    // Guardar sesión
    localStorage.setItem("anniversarySession", "active");

    profileGate.classList.add('hidden');
    homeInterface.classList.remove('hidden');
    stopBackgroundSlideshow();
    renderContent();
}
function logout() {

    // Borrar sesión
    localStorage.removeItem("anniversarySession");

    // Ocultar Home
    homeInterface.classList.add("hidden");

    // Mostrar selector de perfil
    profileGate.classList.remove("hidden");

    // Reiniciar fondo dinámico
    startBackgroundSlideshow();
}
/* 
   ----------------------------------------------------
   RENDERIZADO DE CONTENIDO Y MODAL
   ----------------------------------------------------
*/

function renderContent() {
    const continueContainer = document.getElementById('row-continue');
    const continueTitle = document.getElementById('title-continue');
    const yearsContainer = document.getElementById('row-years');
    const comingContainer = document.getElementById('row-coming');

    if(yearsContainer) yearsContainer.innerHTML = '';
    if(comingContainer) comingContainer.innerHTML = '';
    if(continueContainer) continueContainer.innerHTML = '';

    let hasContinueWatching = false;

    contentDB.forEach(item => {
        const card = document.createElement('div');
        card.classList.add('net-card');
        
        let progressHtml = '';
        let progressPct = 0;
        
        // Comprobar si hay progreso guardado de la película
        if (item.playable) {
            let savedProgress = localStorage.getItem(`progress_${item.id}`);
            let savedDuration = localStorage.getItem(`duration_${item.id}`);
            
            if (savedProgress && savedDuration) {
                progressPct = (parseFloat(savedProgress) / parseFloat(savedDuration)) * 100;
                
                // Si ha visto entre 1% y 98%, mostrar en Continuar Viendo
                if (progressPct > 1 && progressPct < 98) {
                    progressHtml = `
                        <div class="progress-container">
                            <div class="progress-bar" style="width: ${progressPct}%"></div>
                        </div>
                    `;
                    hasContinueWatching = true;
                    
                    // Clonar para la sección de Continuar Viendo
                    const continueCard = document.createElement('div');
                    continueCard.classList.add('net-card');
                    continueCard.innerHTML = generarHTMLTarjeta(item, progressHtml);
                    continueCard.onclick = () => openModal(item);
                    if(continueContainer) continueContainer.appendChild(continueCard);
                }
            }
        }

        // Diseño para Próximamente o Tarjeta Normal
        if (item.locked) {
            card.classList.add('locked');
            card.innerHTML = `
                <img src="${item.img}" alt="${item.title}">
                <div class="lock-icon">🔒</div>
                <div class="card-info" style="border-radius:0;">
                    <h4 class="card-title-hover">${item.title}</h4>
                </div>
            `;
        } else {
            card.innerHTML = generarHTMLTarjeta(item, progressHtml);
            card.onclick = () => openModal(item);
        }

        // Agregar fila principal
        if (item.type === 'year' && yearsContainer) yearsContainer.appendChild(card);
        else if (item.type === 'coming' && comingContainer) comingContainer.appendChild(card);
    });

    // Mostrar u ocultar la fila "Continuar Viendo" mágicamente
    if (hasContinueWatching && continueContainer && continueTitle) {
        continueContainer.style.display = 'flex';
        continueTitle.style.display = 'block';
    } else if (continueContainer && continueTitle) {
        continueContainer.style.display = 'none';
        continueTitle.style.display = 'none';
    }
}

// Sub-función que crea el HTML estilo Netflix
function generarHTMLTarjeta(item, progressHtml) {
    return `
        <img src="${item.img}" alt="${item.title}">
        ${progressHtml}
        <div class="card-info">
            <div class="card-actions">
                <button class="card-btn play" onclick="event.stopPropagation(); openVideoPlayer(${item.id})"><i class="fas fa-play"></i></button>
                <button class="card-btn" onclick="event.stopPropagation()"><i class="fas fa-plus"></i></button>
                <button class="card-btn" onclick="event.stopPropagation()"><i class="far fa-thumbs-up"></i></button>
                <button class="card-btn" style="margin-left:auto" onclick="event.stopPropagation(); openModal(${item.id})"><i class="fas fa-chevron-down"></i></button>
            </div>
            <h4 class="card-title-hover">${item.title}</h4>
            <div class="card-metadata">
                <span class="card-match">${item.match}</span>
                <span>${item.year}</span>
                <span class="badge-hd" style="border: 1px solid #bcbcbc; padding: 0 4px; border-radius: 2px;">HD</span>
            </div>
        </div>
    `;
}

function openModal(itemOrId) {
    if (!modal) return;

    // ESTO ES LO NUEVO: Detecta si recibe un número (ID) y busca la película en la Base de Datos
    let item = typeof itemOrId === 'object' ? itemOrId : contentDB.find(i => i.id === itemOrId);
    
    // Si por algún motivo no existe, se detiene
    if (!item) return;

    // Conectar elementos HTML
    const imgEl = document.getElementById('modal-img');
    const titleTextEl = document.getElementById('modal-title-overlay');
    const titleImgEl = document.getElementById('modal-title-img'); 
    const descEl = document.getElementById('modal-desc');
    const yearEl = document.getElementById('modal-year');
    const scoreEl = document.getElementById('modal-match');
    const durationEl = document.getElementById('modal-duration');
    const watchBtn = document.getElementById('watch-btn');
    
    // Nuevos elementos de información
    const ageEl = document.getElementById('modal-age');
    const tagsEl = document.getElementById('modal-tags');
    const castEl = document.getElementById('modal-cast');
    const genresEl = document.getElementById('modal-genres');
    const moodEl = document.getElementById('modal-mood');

    // Llenar datos básicos de imagen de fondo
    imgEl.src = item.coverImg || item.img; 

    // 🔥 LÓGICA DEL TÍTULO: ¿Tiene imagen de logo o usamos texto?
    if (item.titleImg) {
        titleImgEl.src = item.titleImg;
        titleImgEl.classList.remove('hidden'); // Mostramos la imagen
        titleTextEl.classList.add('hidden');   // Ocultamos el texto
    } else {
        titleTextEl.innerText = item.title;
        titleTextEl.classList.remove('hidden'); // Mostramos el texto
        titleImgEl.classList.add('hidden');     // Ocultamos la imagen
    }

    // Llenar el resto de los textos
    descEl.innerText = item.desc;
    yearEl.innerText = item.year;
    scoreEl.innerText = item.match;
    durationEl.innerText = item.duration;

    // Llenar datos dinámicos extra
    ageEl.innerText = item.age || "16+"; 
    tagsEl.innerText = item.tags || "Love, Adventure";
    castEl.innerText = item.cast || "You and Me";
    genresEl.innerText = item.genres || "Romance";
    moodEl.innerText = item.mood || "Emotional, Romantic";

    // Ocultar o mostrar botón de play
    if (item.playable) {
        watchBtn.style.display = "flex";
        watchBtn.onclick = () => {
            modal.classList.add('modal-hidden'); 
            // NUEVO: Le pasa el ID al reproductor
            openVideoPlayer(item.id); 
        };
    } else {
        watchBtn.style.display = "none";
    }

    modal.classList.remove('modal-hidden');
}

const closeBtn = document.querySelector('.close-modal');
if(closeBtn) {
    closeBtn.addEventListener('click', () => {
        modal.classList.add('modal-hidden');
    });
}
// --- LÓGICA DE PERFILES DINÁMICOS ---

/* 
   LOGICA INTERFAZ TV NETFLIX
   Maneja el hover y cambio de fondo en los perfiles
*/
const profileItems = document.querySelectorAll('.profile-item');
const bgElement = document.getElementById('profile-bg');

if(profileItems) {
    profileItems.forEach(item => {
        item.addEventListener('mouseenter', () => {
            // 1. Quitar clase activo a todos
            profileItems.forEach(p => p.classList.remove('active'));
            
            // 2. Activar el actual
            item.classList.add('active');
            
        });
    });
}
// Cerrar modal al hacer click fuera
window.onclick = function(event) {
    if (event.target == modal) {
        modal.classList.add('modal-hidden');
    }
}

/* 
   ----------------------------------------------------
   MENSAJE DIVERTIDO EN BOTÓN "AGREGAR PERFIL"
   ----------------------------------------------------
*/
const addProfileBtn = document.querySelector('.add-button');
const customToast = document.getElementById('custom-toast');
let toastTimeout; // Variable para controlar el tiempo

if (addProfileBtn && customToast) {
    addProfileBtn.addEventListener('click', () => {
        // Le añadimos la clase que lo hace visible
        customToast.classList.add('toast-show');
        
        // Si el usuario da varios clics rápidos, reiniciamos el contador
        if (toastTimeout) clearTimeout(toastTimeout);
        
        // Ocultar automáticamente después de 3.5 segundos
        toastTimeout = setTimeout(() => {
            customToast.classList.remove('toast-show');
        }, 3500);
    });
}

/* 
   ----------------------------------------------------
   BACKGROUND SLIDESHOW CINEMATOGRÁFICO
   ----------------------------------------------------
*/

const backgroundImages = [
    'assets/img/bg1.png',
    'assets/img/bg2.png',
    'assets/img/bg3.png'
];

let currentBgIndex = 0;
let slideshowInterval = null;

function startBackgroundSlideshow() {

    const profileBg = document.getElementById('profile-bg');
    if (!profileBg) return;

    // Imagen inicial
    profileBg.style.backgroundImage =
        `url('${backgroundImages[currentBgIndex]}')`;

    slideshowInterval = setInterval(() => {

        // 1️⃣ Fade Out usando clase CSS
        profileBg.classList.add("fade-out");

        setTimeout(() => {

            // 2️⃣ Cambiar imagen cuando ya está invisible
            currentBgIndex =
                (currentBgIndex + 1) % backgroundImages.length;

            profileBg.style.backgroundImage =
                `url('${backgroundImages[currentBgIndex]}')`;

            // 3️⃣ Fade In
            profileBg.classList.remove("fade-out");

        }, 2000); // debe coincidir con transition CSS

    }, 6000);
}

function stopBackgroundSlideshow() {
    if (slideshowInterval) {
        clearInterval(slideshowInterval);
        slideshowInterval = null;
    }
}

/* 
   ----------------------------------------------------
   HEADER: MENÚ DESPLEGABLE (CAMBIAR PERFIL)
   ----------------------------------------------------
*/
function toggleProfileMenu() {
    const dropdown = document.getElementById('profile-dropdown');
    dropdown.classList.toggle('show');
    
    // Girar la flechita
    const arrow = document.querySelector('.nav-profile i');
    if (dropdown.classList.contains('show')) {
        arrow.style.transform = 'rotate(180deg)';
    } else {
        arrow.style.transform = 'rotate(0deg)';
    }
}

// Cerrar el menú si hace clic en otro lado de la pantalla
window.addEventListener('click', function(e) {
    const profileContainer = document.querySelector('.nav-profile-container');
    if (profileContainer && !profileContainer.contains(e.target)) {
        document.getElementById('profile-dropdown').classList.remove('show');
        const arrow = document.querySelector('.nav-profile i');
        if(arrow) arrow.style.transform = 'rotate(0deg)';
    }
});

/* 
   ----------------------------------------------------
   FUNCIÓN PARA VOLVER AL INICIO (MISTERIOSO)
   ----------------------------------------------------
*/
function goBackToLanding() {
    // 1. Detener el fondo dinámico de los perfiles
    stopBackgroundSlideshow();

    // 2. Ocultar la pantalla de perfiles
    const profileGate = document.getElementById('profile-gate');
    if(profileGate) profileGate.classList.add('hidden');

    // 3. Mostrar la pantalla inicial misteriosa
    const mysteryLanding = document.getElementById('mystery-landing');
    if(mysteryLanding) mysteryLanding.classList.remove('hidden');

    // 4. Ocultar el botón "INICIAR EXPERIENCIA" para que aparezca al final del texto
    const startBtn = document.getElementById('start-btn');
    if(startBtn) {
        startBtn.classList.remove('fade-in');
        startBtn.style.opacity = "0";
        startBtn.style.pointerEvents = "none";
    }

    // 5. Reiniciar las variables del efecto de escritura
    if (typingTimeout) clearTimeout(typingTimeout); // Detener cualquier escritura en curso
    phraseIndex = 0;
    charIndex = 0;
    isDeleting = false;
    
    const typingElement = document.getElementById('typing-text');
    if(typingElement) typingElement.innerText = ''; // Limpiar el texto actual

    // 6. Iniciar el efecto de escritura nuevamente
    typeEffect();
}

/* 
   ----------------------------------------------------
   FUNCIONES DEL REPRODUCTOR DE VIDEO (AÑO 1)
   ----------------------------------------------------
*/

function openVideoPlayer(itemOrId) {
    let item = typeof itemOrId === 'object' ? itemOrId : contentDB.find(i => i.id === itemOrId);
    if(!item) return;

    currentVideoId = item.id;
    const playerContainer = document.getElementById('fullscreen-player');
    const mainVideo = document.getElementById('main-movie-video');
    
    // Inyectar el video correcto si existe
    if (item.videoSrc && !mainVideo.src.includes(item.videoSrc)) {
        mainVideo.src = item.videoSrc;
    }

    // Buscar si nos quedamos a medias
    let savedProgress = localStorage.getItem(`progress_${item.id}`);
    if (savedProgress) {
        mainVideo.currentTime = parseFloat(savedProgress);
    } else {
        mainVideo.currentTime = 0;
    }
    
    if(playerContainer) playerContainer.classList.remove('player-hidden');
    if(mainVideo) mainVideo.play().catch(e => console.log(e));
}

function closeVideoPlayer() {
    const playerContainer = document.getElementById('fullscreen-player');
    const mainVideo = document.getElementById('main-movie-video');
    
    if(playerContainer) playerContainer.classList.add('player-hidden');
    if(mainVideo) mainVideo.pause();

    // Actualizamos al instante para que la película aparezca en "Continuar Viendo"
    renderContent();
}

// El detector del progreso de la película: se guarda en el navegador cada segundo
document.addEventListener('DOMContentLoaded', () => {
    const mainVideo = document.getElementById('main-movie-video');
    if(mainVideo) {
        mainVideo.addEventListener('timeupdate', () => {
            if (currentVideoId && mainVideo.currentTime > 0) {
                localStorage.setItem(`progress_${currentVideoId}`, mainVideo.currentTime);
                if (mainVideo.duration) {
                    localStorage.setItem(`duration_${currentVideoId}`, mainVideo.duration);
                }
            }
        });
    }
});

function openMoreInfo() {
    // Aquí conectaremos el modal más adelante
    const firstYear = contentDB.find(item => item.id === 1);
    if(firstYear) openModal(firstYear);
}