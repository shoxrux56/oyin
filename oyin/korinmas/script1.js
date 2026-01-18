const shar = document.querySelector('.shar');
const staminaBar = document.getElementById('stamina-bar');
const ghostBtn = document.getElementById('ghost-toggle');

let x = window.innerWidth / 2;
let y = window.innerHeight / 2;
let targetX = x;
let targetY = y;

let energiya = 100;
let isGhost = false;

// 1. Ko'rinmaslikni yoqish
ghostBtn.addEventListener('touchstart', (e) => {
    e.preventDefault();
    if (energiya > 10) { // Kamida 10% energiya bo'lsa ishlaydi
        isGhost = !isGhost;
        ghostBtn.style.background = isGhost ? "#00ffff" : "#111";
        ghostBtn.style.color = isGhost ? "black" : "#00ffff";
    }
});

document.addEventListener('touchmove', (e) => {
    targetX = e.touches[0].clientX;
    targetY = e.touches[0].clientY;
}, { passive: false });

function loop() {
    // 2. Energiya va Ko'rinmaslik mantiqi
    if (isGhost && energiya > 0) {
        shar.classList.add('invisible');
        energiya -= 0.6; // Ko'rinmaslik ko'p energiya yeydi
    } else {
        isGhost = false;
        shar.classList.remove('invisible');
        if (energiya < 100) energiya += 0.3; // Energiya tiklanadi
        ghostBtn.style.background = "#111";
        ghostBtn.style.color = "#00ffff";
    }

    // 3. Harakat ( Ghost bir oz sekinroq yuradi )
    x += (targetX - x) * 0.07;
    y += (targetY - y) * 0.07;

    // 4. Ekran chegarasi
    if (x < 40) x = 40;
    if (x > window.innerWidth - 40) x = window.innerWidth - 40;
    if (y < 40) y = 40;
    if (y > window.innerHeight - 40) y = window.innerHeight - 40;

    // UI Yangilash
    shar.style.left = (x - 40) + 'px';
    shar.style.top = (y - 40) + 'px';
    staminaBar.style.width = energiya + "%";

    requestAnimationFrame(loop);
}

loop();