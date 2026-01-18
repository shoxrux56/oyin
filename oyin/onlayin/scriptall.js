// AGAR NGROK ISHLATSANGIZ, "http://localhost:3000" NI NGROK LINKIGA ALMASHTIRING
const socket = io("http://localhost:3000"); 

const urlParams = new URLSearchParams(window.location.search);
const roomId = urlParams.get('room') || 'global'; // Guruh ID-sini o'qiydi

socket.emit('join_room', { roomId: roomId });

socket.on('update_world', (players) => {
    const map = document.getElementById('game-map');
    map.innerHTML = '';
    let count = 0;
    
    for (let id in players) {
        count++;
        const p = players[id];
        const div = document.createElement('div');
        div.className = `player ${p.isRed ? 'qizil' : ''} ${id === socket.id ? 'is-me' : ''}`;
        div.style.left = p.x + 'px';
        div.style.top = p.y + 'px';
        div.innerHTML = `<div class="player-tag">#${p.num}</div>`;
        map.appendChild(div);
    }
    document.getElementById('count').innerText = count;
});

document.addEventListener('touchmove', (e) => {
    let x = e.touches[0].clientX;
    let y = e.touches[0].clientY;
    socket.emit('move', { roomId, x, y });
});