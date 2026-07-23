const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

const startBtn = document.getElementById("startBtn");

let offsetX = 0; 
let leaves = [];
let branches = [];
let fallingPetals = []; 
let progress = 0;
let time = 0;

// Palet warna sakura watercolor super lembut sesuai foto
const colors = [
    "rgba(255, 182, 193, 0.85)", 
    "rgba(255, 192, 203, 0.9)",  
    "rgba(255, 105, 180, 0.75)", 
    "rgba(244, 172, 183, 0.85)", 
    "rgba(255, 228, 225, 0.9)"
];

window.addEventListener("resize", () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
});

startBtn.addEventListener("click", () => {
    document.getElementById("startScreen").style.display = "none";
    createTree();
    animate();
});

function createTree() {
    // Kedalaman (depth) dikurangi ke 9 agar struktur ranting tidak terlalu padat kaku
    // Batang utama dibuat lebih tinggi (135) agar bentuk lekukan batang mirip di foto
    grow(0, canvas.height * 0.78, 135, -Math.PI / 2, 9, 22);
}

function grow(x, y, len, angle, depth, thickness) {
    if (depth === 0) {
        // Jumlah daun dikurangi dari 12 menjadi 6 agar tidak menutupi batang & tumbuh lebih cepat
        for (let i = 0; i < 6; i++) {
            let radiusAcak = Math.random() * 35; 
            let sudutAcak = Math.random() * Math.PI * 2;
            
            let hX = x + Math.cos(sudutAcak) * radiusAcak;
            let hY = y + Math.sin(sudutAcak) * radiusAcak;

            leaves.push({
                x: hX,
                y: hY,
                baseX: hX,
                baseY: hY,
                sizeX: Math.random() * 7 + 5,  
                sizeY: Math.random() * 4 + 2,
                angle: Math.random() * Math.PI,
                color: colors[Math.floor(Math.random() * colors.length)],
                phase: Math.random() * 100
            });
        }
        return;
    }

    let x2 = x + Math.cos(angle) * len;
    let y2 = y + Math.sin(angle) * len;

    branches.push({
        x1: x,
        y1: y,
        x2: x2,
        y2: y2,
        thickness: thickness,
        depth: depth
    });

    // Mengatur lengkungan cabang agar melebar melingkar (membentuk kubah) mirip foto
    let randAngle1 = 0.20 + Math.random() * 0.20;
    let randAngle2 = 0.20 + Math.random() * 0.20;
    let scale = 0.75 + Math.random() * 0.03;

    grow(x2, y2, len * scale, angle - randAngle1, depth - 1, thickness * 0.68);
    grow(x2, y2, len * scale, angle + randAngle2, depth - 1, thickness * 0.68);
}

function drawPetal(ctxRef, x, y, sizeX, sizeY, angle, color) {
    ctxRef.save();
    ctxRef.translate(x, y);
    ctxRef.rotate(angle);
    ctxRef.beginPath();
    ctxRef.ellipse(0, 0, sizeX, sizeY, 0, 0, Math.PI * 2);
    ctxRef.fillStyle = color;
    ctxRef.fill();
    ctxRef.restore();
}

function drawPinkGround(centerX) {
    ctx.save();
    ctx.translate(centerX, canvas.height * 0.78);
    
    ctx.beginPath();
    ctx.ellipse(0, 5, 280, 22, 0, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255, 204, 213, 0.35)";
    ctx.fill();

    ctx.beginPath();
    ctx.ellipse(0, 0, 250, 16, 0, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(244, 172, 183, 0.65)";
    ctx.fill();
    
    ctx.restore();
}

function createPetal() {
    let treeCenterX = canvas.width * 0.5 + offsetX;
    // Kelopak muncul agak dari kanan karena tiupan angin akan mengarah KE KIRI
    let startX = treeCenterX + (Math.random() * 400 - 100);
    let startY = canvas.height * 0.1 + (Math.random() * 300);
    
    fallingPetals.push({
        x: startX,
        y: startY,
        sizeX: Math.random() * 6 + 4,
        sizeY: Math.random() * 4 + 2,
        angle: Math.random() * Math.PI,
        color: colors[Math.floor(Math.random() * colors.length)],
        speedY: Math.random() * 0.9 + 0.7, 
        speedX: -(Math.random() * 1.5 + 1.0), // DIUBAH JADI NEGATIF: Angin berembus ke kiri
        rotationSpeed: Math.random() * 0.03 + 0.01,
        phase: Math.random() * 100
    });
}

function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    let currentTreeX = canvas.width * 0.5 + offsetX;

    if (progress > 40) {
        drawPinkGround(currentTreeX);
    }

    ctx.save();
    ctx.translate(currentTreeX, canvas.height * 0.78);

    let branchCount = Math.min(progress, branches.length);
    for (let i = 0; i < branchCount; i++) {
        let b = branches[i];
        
        // Menggunakan warna cokelat gelap bertekstur matang khas batang sakura asli
        ctx.strokeStyle = b.depth > 6 ? "#2c1a11" : "#4a3225"; 
        ctx.lineCap = "round";
        ctx.lineWidth = b.thickness;

        ctx.beginPath();
        ctx.moveTo(b.x1, b.y1 - canvas.height * 0.78);
        ctx.lineTo(b.x2, b.y2 - canvas.height * 0.78);
        ctx.stroke();
    }

    let targetOffset = canvas.width * 0.20; 
    
    if (progress > branches.length) {
        // Pengali dinaikkan ke 20 supaya sisa daun langsung bermekaran cepat tanpa jeda lama
        let leafCount = Math.min(leaves.length, (progress - branches.length) * 20);
        time += 0.015;

        for (let i = 0; i < leafCount; i++) {
            let l = leaves[i];
            let animatedX = l.baseX + Math.sin(time + l.phase) * 2.5;
            let animatedY = l.baseY + Math.cos(time + l.phase) * 0.8 - canvas.height * 0.78;
            let animatedAngle = l.angle + Math.sin(time + l.phase) * 0.05;

            drawPetal(ctx, animatedX, animatedY, l.sizeX, l.sizeY, animatedAngle, l.color);
        }

        if (leafCount >= leaves.length) {
            if (targetOffset - offsetX > 1) {
                offsetX += (targetOffset - offsetX) * 0.03; 
            } else {
                offsetX = targetOffset;
                showLetter(); 
            }
        }
    }
    ctx.restore();

    if (progress > branches.length + 15) {
        if (fallingPetals.length < 90) { 
            if (Math.random() < 0.35) createPetal();
        }

        for (let i = fallingPetals.length - 1; i >= 0; i--) {
            let p = fallingPetals[i];
            
            p.y += p.speedY;
            p.x += p.speedX + Math.sin(time * 1.5 + p.phase) * 0.3; 
            p.angle += p.rotationSpeed;

            drawPetal(ctx, p.x, p.y, p.sizeX, p.sizeY, p.angle, p.color);

            // Hapus kelopak jika sudah melewati batas kiri layar
            if (p.y > canvas.height || p.x < 0) {
                fallingPetals.splice(i, 1);
            }
        }
    }

    progress += 3.5; // Ditambah kecepatannya agar transisi tumbuhnya sat-set dan responsif
    requestAnimationFrame(animate);
}

let typed = false;

function showLetter() {
    if (typed) return;
    typed = true;

    // Teks asli dari kamu, dibungkus backtick agar mendukung perpindahan baris (enter) otomatis secara rapi
    const text =  ""
    let i = 0;
    const area = document.getElementById("letter");
    
    let typing = setInterval(() => {
        area.innerHTML += text.charAt(i);
        i++;
        if (i >= text.length) {
            clearInterval(typing);
        }
    }, 60);
}