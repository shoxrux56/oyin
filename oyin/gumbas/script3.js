const player = document.getElementById('player');
const shieldBtn = document.getElementById('shield-btn');
const staminaBar = document.getElementById('stamina-bar');

let x = window.innerWidth / 2;
let y = window.innerHeight / 2;
let targetX = x;
let targetY = y;
let stamina = 100;
let isShieldOn = false;

// Tugma bosilganda
shieldBtn.addEventListener('touchstart', (e) => {
    e.preventDefault();
    if (stamina > 5) { // Energiya bo'lsa yoqadi
        isShieldOn = !isShieldOn;
        shieldBtn.style.background = isShieldOn ? "#38bdf8" : "#1e293b";
        shieldBtn.style.color = isShieldOn ? "#000" : "#38bdf8";
        shieldBtn.innerText = isShieldOn ? "QALQON: ON" : "QALQONNI YOQISH";
    }
});

document.addEventListener('touchmove', (e) => {
    targetX = e.touches[0].clientX;
    targetY = e.touches[0].clientY;
}, { passive: false });

function update() {
    // 1. Qalqon va Stamina mantiqi
    if (isShieldOn && stamina > 0) {
        player.classList.add('shield-active');
        stamina -= 0.5; // Qalqon energiya sarflaydi
    } else {
        isShieldOn = false;
        player.classList.remove('shield-active');
        if (stamina < 100) stamina += 0.2; // Sekin tiklanadi
        
        // Energiya tugasa tugmani normal holatga qaytarish
        if (stamina <= 0) {
            shieldBtn.style.background = "#1e293b";
            shieldBtn.style.color = "#38bdf8";
            shieldBtn.innerText = "QALQONNI YOQISH";
        }
    }

    // 2. Harakat (Silliq LERP)
    x += (targetX - x) * 0.06;
    y += (targetY - y) * 0.06;

    // 3. Ekran chegaralari
    const r = 30;
    if (x < r) x = r;
    if (x > window.innerWidth - r) x = window.innerWidth - r;
    if (y < r) y = r;
    if (y > window.innerHeight - r) y = window.innerHeight - r;

    // 4. UI ni yangilash
    player.style.left = (x - r) + 'px';
    player.style.top = (y - r) + 'px';
    staminaBar.style.width = stamina + "%";

    requestAnimationFrame(update);
}

update();