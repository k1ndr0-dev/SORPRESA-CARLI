// ═══════════════════════════════════════
//  DATOS DE LAS PISTAS — ¡PERSONALIZA!
// ═══════════════════════════════════════
const pistas = [
    {
        emoji: "🌊",
        titulo: "Primera Pista",
        imagen: "img/postiguet.jpg",
        descripcion: "Nos vemos a las 18:00 en la puerta 5, no tardes. Recuerda ponerte guapa"
    },
    {
        emoji: "🌄",
        titulo: "Segunda Pista",
        imagen: "img/faysal-postiguet.jpg",
        descripcion: "A lanzar un poquito de discos, aprovechemos el lugar... y que te salga un tiro de 10 :)"
    },
    {
        emoji: "🏔️",
        titulo: "Tercera Pista",
        imagen: "img/bella.jpg",
        descripcion: ""
    },
    {
        emoji: "🌙",
        titulo: "Cuarta Pista",
        imagen: "img/kinder-bueno.jpg",
        descripcion: "Esta buenísimo, ¿verdad? Además, te encanta sí..."
    },
    {
        emoji: "🌺",
        titulo: "Quinta Pista",
        imagen: "img/velas.jpg",
        descripcion: "Son los años que cumples, pero poner un 16 seco no me gustaba, lo prefería así... O quizá hay algo más..."
    },
    {
        emoji: "🎉",
        titulo: "LAST ONE",
        imagen: "img/lilo.jpg",
        descripcion: "¿Qué hace Lilo aquí? Sinceramente, no tengo ni idea. Estará buscando a Lili... o a Stich."
    }
];

// Track which pistas have been seen
const pistasVistas = new Set();

// ═══════════════════════════════════════
//  SPOTIFY AUDIO PLAYER (Heavily Optimized)
// ═══════════════════════════════════════
let audioPlayer = null;
let isPlaying = false;
let audioInitialized = false;
let playerCache = {
    playBtn: null,
    prevBtn: null,
    nextBtn: null,
    volumeSlider: null,
    progressBar: null,
    progressFill: null,
    currentTimeEl: null,
    durationEl: null
};
let updateFrame = null;
let lastUpdateTime = 0;

function initAudioPlayer() {
    if (audioInitialized) return;
    audioInitialized = true;
    
    // Cache DOM elements
    playerCache.playBtn = document.getElementById('playBtn');
    playerCache.prevBtn = document.getElementById('prevBtn');
    playerCache.nextBtn = document.getElementById('nextBtn');
    playerCache.volumeSlider = document.getElementById('volumeSlider');
    playerCache.progressBar = document.getElementById('progressBarAudio');
    playerCache.progressFill = document.getElementById('progressFill');
    playerCache.currentTimeEl = document.getElementById('currentTime');
    playerCache.durationEl = document.getElementById('duration');
    
    const audioPath = 'img/misterio-30s.mp3';
    
    console.log('Ruta de audio:', audioPath);
    
    audioPlayer = new Audio(audioPath);
    audioPlayer.volume = 0.7;
    audioPlayer.crossOrigin = 'anonymous';

    // Play button - single listener
    playerCache.playBtn.addEventListener('click', togglePlayPause);

    // Volume control
    playerCache.volumeSlider.addEventListener('input', (e) => {
        audioPlayer.volume = e.target.value / 100;
    });

    // Audio events - optimized
    audioPlayer.addEventListener('loadedmetadata', () => {
        playerCache.durationEl.textContent = formatTime(audioPlayer.duration);
    });

    audioPlayer.addEventListener('canplay', () => {
        console.log('Audio ready to play');
    });

    audioPlayer.addEventListener('error', (e) => {
        console.error('Error de audio:', e);
        playerCache.playBtn.innerHTML = '❌';
        playerCache.playBtn.title = 'Error al cargar el audio';
    });

    audioPlayer.addEventListener('timeupdate', throttledUpdateProgress, false);

    audioPlayer.addEventListener('ended', () => {
        playerCache.playBtn.innerHTML = '▶';
        isPlaying = false;
        audioPlayer.currentTime = 0;
    });

    // Click on progress bar to seek
    playerCache.progressBar.addEventListener('click', seekAudio);

    // Previous button
    playerCache.prevBtn.addEventListener('click', () => {
        audioPlayer.currentTime = 0;
    });

    // Next button
    playerCache.nextBtn.addEventListener('click', () => {
        audioPlayer.currentTime = audioPlayer.duration || 0;
    });
}

function togglePlayPause() {
    if (isPlaying) {
        audioPlayer.pause();
        playerCache.playBtn.innerHTML = '▶';
        isPlaying = false;
    } else {
        // Asegurar que el audio cargue y reproduzca
        audioPlayer.load();
        const playPromise = audioPlayer.play();
        
        if (playPromise !== undefined) {
            playPromise
                .then(() => {
                    playerCache.playBtn.innerHTML = '⏸';
                    isPlaying = true;
                })
                .catch(error => {
                    console.error('Error al reproducir:', error);
                    playerCache.playBtn.innerHTML = '⚠️';
                });
        } else {
            playerCache.playBtn.innerHTML = '⏸';
            isPlaying = true;
        }
    }
}

function throttledUpdateProgress() {
    const now = performance.now();
    if (now - lastUpdateTime < 200) return; // Update max every 200ms
    lastUpdateTime = now;
    
    if (updateFrame) cancelAnimationFrame(updateFrame);
    updateFrame = requestAnimationFrame(() => {
        if (!audioPlayer || !audioPlayer.duration) return;
        
        const percent = (audioPlayer.currentTime / audioPlayer.duration) * 100;
        playerCache.progressFill.style.width = percent + '%';
        playerCache.currentTimeEl.textContent = formatTime(audioPlayer.currentTime);
    });
}

function seekAudio(e) {
    if (!audioPlayer?.duration) return;
    const rect = playerCache.progressBar.getBoundingClientRect();
    const percent = (e.clientX - rect.left) / rect.width;
    audioPlayer.currentTime = Math.max(0, percent * audioPlayer.duration);
}

function formatTime(seconds) {
    if (!seconds || isNaN(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
}

// ═══════════════════════════════════════
//  MODAL
// ═══════════════════════════════════════
function abrirPista(i) {
    const p = pistas[i];
    document.getElementById('modalEmoji').textContent = p.emoji;
    document.getElementById('modalTitle').textContent = p.titulo;
    document.getElementById('modalImg').src = p.imagen;
    document.getElementById('modalImg').alt = p.titulo;
    document.getElementById('modalText').textContent = p.descripcion;
    document.getElementById('modal').classList.add('active');
    document.body.style.overflow = 'hidden';

    // Show music player only for pista 3 (index 2)
    const musicPlayer = document.getElementById('musicPlayer');
    if (i === 2) {
        musicPlayer.classList.add('active');
        initAudioPlayer();
    } else {
        musicPlayer.classList.remove('active');
        if (audioPlayer && isPlaying) {
            audioPlayer.pause();
            isPlaying = false;
            if (playerCache.playBtn) {
                playerCache.playBtn.innerHTML = '▶';
            }
        }
    }

    // Mark as seen
    pistasVistas.add(i);
    updateProgress();

    // Confetti on last clue
    if (i === pistas.length - 1) {
        triggerConfetti();
    }
}

function cerrarModal() {
    document.getElementById('modal').classList.remove('active');
    document.body.style.overflow = '';
    
    // Stop audio when closing modal
    if (audioPlayer && isPlaying) {
        audioPlayer.pause();
        isPlaying = false;
        if (playerCache.playBtn) {
            playerCache.playBtn.innerHTML = '▶';
        }
    }
    if (updateFrame) {
        cancelAnimationFrame(updateFrame);
        updateFrame = null;
    }
}

// Close on overlay click
document.getElementById('modal').addEventListener('click', function (e) {
    if (e.target === this) cerrarModal();
});

// Close on ESC
document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') cerrarModal();
});

// ═══════════════════════════════════════
//  PROGRESS DOTS
// ═══════════════════════════════════════
function initProgress() {
    const bar = document.getElementById('progressBar');
    pistas.forEach((_, i) => {
        const dot = document.createElement('div');
        dot.className = 'progress-dot';
        dot.title = `Pista ${i + 1}`;
        dot.addEventListener('click', () => {
            const card = document.querySelector(`.timeline-item[data-pista="${i}"]`);
            if (card) card.scrollIntoView({ behavior: 'smooth', block: 'center' });
        });
        bar.appendChild(dot);
    });
}

function updateProgress() {
    const dots = document.querySelectorAll('.progress-dot');
    dots.forEach((dot, i) => {
        if (pistasVistas.has(i)) {
            dot.classList.add('seen');
        }
    });
}

// Highlight active progress dot on scroll
function highlightActiveDot() {
    const items = document.querySelectorAll('.timeline-item');
    const dots = document.querySelectorAll('.progress-dot');
    const viewCenter = window.innerHeight / 2;

    items.forEach((item, i) => {
        const rect = item.getBoundingClientRect();
        const isInView = rect.top < viewCenter && rect.bottom > viewCenter;
        if (dots[i]) {
            dots[i].classList.toggle('active', isInView);
        }
    });
}

// ═══════════════════════════════════════
//  SCROLL REVEAL
// ═══════════════════════════════════════
function handleScrollReveal() {
    const reveals = document.querySelectorAll('.reveal, .timeline-item');
    const trigger = window.innerHeight * 0.85;

    reveals.forEach(el => {
        const top = el.getBoundingClientRect().top;
        if (top < trigger && !el.classList.contains('visible')) {
            el.classList.add('visible');
        }
    });
}

// ═══════════════════════════════════════
//  PARTICLES
// ═══════════════════════════════════════
function createParticles() {
    const container = document.getElementById('particles');
    const emojis = ['💖', '✨', '💫', '⭐', '🌸', '💜', '💛', '🎀'];
    const count = window.innerWidth < 600 ? 6 : 10;

    for (let i = 0; i < count; i++) {
        const p = document.createElement('div');
        p.className = 'particle';
        p.textContent = emojis[Math.floor(Math.random() * emojis.length)];
        p.style.left = Math.random() * 100 + '%';
        p.style.fontSize = (14 + Math.random() * 16) + 'px';
        p.style.animationDuration = (8 + Math.random() * 12) + 's';
        p.style.animationDelay = (Math.random() * 10) + 's';
        container.appendChild(p);
    }
}

// ═══════════════════════════════════════
//  SPARKLES
// ═══════════════════════════════════════
function createSparkles() {
    const count = window.innerWidth < 600 ? 8 : 15;
    for (let i = 0; i < count; i++) {
        const s = document.createElement('div');
        s.className = 'sparkle';
        s.style.left = Math.random() * 100 + 'vw';
        s.style.top = Math.random() * 100 + 'vh';
        s.style.animationDelay = (Math.random() * 4) + 's';
        s.style.animationDuration = (2 + Math.random() * 3) + 's';
        s.style.width = s.style.height = (2 + Math.random() * 3) + 'px';
        document.body.appendChild(s);
    }
}

// ═══════════════════════════════════════
//  CONFETTI
// ═══════════════════════════════════════
function triggerConfetti() {
    const container = document.getElementById('confetti');
    container.classList.add('active');
    const colors = ['#ff6b9d', '#ffd700', '#c471ed', '#ff4081', '#64ffda', '#ff80ab', '#69f0ae'];

    for (let i = 0; i < 50; i++) {
        const piece = document.createElement('div');
        piece.className = 'confetti-piece';
        piece.style.left = Math.random() * 100 + '%';
        piece.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        piece.style.width = (6 + Math.random() * 8) + 'px';
        piece.style.height = (6 + Math.random() * 8) + 'px';
        piece.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
        piece.style.animationDuration = (2 + Math.random() * 3) + 's';
        piece.style.animationDelay = (Math.random() * 1.5) + 's';
        container.appendChild(piece);
    }

    // Clean up after animation
    setTimeout(() => {
        container.classList.remove('active');
        container.innerHTML = '';
    }, 6000);
}

// ═══════════════════════════════════════
//  INIT
// ═══════════════════════════════════════
let scrollTimeout;
document.addEventListener('DOMContentLoaded', () => {
    createParticles();
    createSparkles();
    initProgress();
    handleScrollReveal();

    window.addEventListener('scroll', () => {
        clearTimeout(scrollTimeout);
        scrollTimeout = setTimeout(() => {
            handleScrollReveal();
            highlightActiveDot();
        }, 50);
    }, { passive: true });
});