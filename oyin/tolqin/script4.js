const player = document.getElementById('player');
const stunBtn = document.getElementById('stun-btn');
const staminaBar = document.getElementById('stamina-bar');

let x = window.innerWidth / 2, y = window.innerHeight / 2;
let targetX = x, targetY = y;
let stamina = 100;

// To'lqin yuborish (Click/Touch bo'lganda bir marta ishlaydi)
stunBtn.addEventListener('touchstart', (e) => {
    e.preventDefault();
    if (stamina >= 30) { // Har bir to'lqin 30% energiya yeydi
        activateWave();
    }
});

function activateWave() {
    stamina -= 30;
    player.classList.add('wave-active');
    
    // Animatsiya tugagach klassni olib tashlaymiz
    setTimeout(() => {
        player.classList.remove('wave-active');
    }, 600);
}

document.addEventListener('touchmove', (e) => {
    targetX = e.touches[0].clientX;
    targetY = e.touches[0].clientY;
}, { passive: false });

function update() {
    // Energiya sekin tiklanishi
    if (stamina < 100) stamina += 0.15;
    
    // Harakat
    x += (targetX - x) * 0.07;
    y += (targetY - y) * 0.07;

    // Chegaralar
    const r = 30;
    if (x < r) x = r; if (x > window.innerWidth - r) x = window.innerWidth - r;
    if (y < r) y = r; if (y > window.innerHeight - r) y = window.innerHeight - r;

    player.style.left = (x - r) + 'px';
    player.style.top = (y - r) + 'px';
    staminaBar.style.width = stamina + "%";

    requestAnimationFrame(update);
}
update();