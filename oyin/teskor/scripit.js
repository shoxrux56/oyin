const shar = document.querySelector('.shar');
const staminaBar = document.getElementById('stamina-bar');
const speedBtn = document.getElementById('speed-toggle');

let x = window.innerWidth / 2;
let y = window.innerHeight / 2;
let targetX = x;
let targetY = y;

let energiya = 100;
let tezlikYoqilgan = false;
let hozirgiTezlik = 0.05;

// 1. Tugmani bosganda tezlikni yoqish/o'chirish
speedBtn.addEventListener('touchstart', (e) => {
    e.preventDefault();
    tezlikYoqilgan = !tezlikYoqilgan;
    speedBtn.style.background = tezlikYoqilgan ? "yellow" : "#222";
    speedBtn.style.color = tezlikYoqilgan ? "black" : "white";
});

// 2. Barmoq harakatini kuzatish
document.addEventListener('touchmove', (e) => {
    targetX = e.touches[0].clientX;
    targetY = e.touches[0].clientY;
}, { passive: false });

// 3. Iz yaratish funksiyasi
function izQoldir(ix, iy) {
    const d = document.createElement('div');
    d.className = 'iz';
    d.style.left = (ix - 40) + 'px';
    d.style.top = (iy - 40) + 'px';
    document.body.appendChild(d);
    setTimeout(() => d.remove(), 300);
}

// 4. Asosiy Animatsiya
function loop() {
    // Energiya va tezlik mantiqi
    if (tezlikYoqilgan && energiya > 0) {
        hozirgiTezlik = 0.15; // Tezlik oshadi
        energiya -= 0.4; // Energiya kamayadi
        izQoldir(x, y); // Faqat tezlikda iz qoladi
    } else {
        hozirgiTezlik = 0.05; // Normal tezlik
        if (energiya < 100) energiya += 0.2; // Energiya tiklanadi
        if (energiya <= 0) tezlikYoqilgan = false; // Energiya tugasa o'chadi
    }

    // Harakat
    x += (targetX - x) * hozirgiTezlik;
    y += (targetY - y) * hozirgiTezlik;

    // EKRAN CHEGARASI (Chiqqani qo'ymaydi)
    if (x < 40) x = 40;
    if (x > window.innerWidth - 40) x = window.innerWidth - 40;
    if (y < 40) y = 40;
    if (y > window.innerHeight - 40) y = window.innerHeight - 40;

    // UI yangilash
    shar.style.left = (x - 40) + 'px';
    shar.style.top = (y - 40) + 'px';
    staminaBar.style.width = energiya + "%";

    requestAnimationFrame(loop);
}

loop();