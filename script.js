let currentScene = 'intro';
const scenes = ['intro', 'portal-scene', 'fantasy-world'];
let mouseX = 0;
let mouseY = 0;

document.addEventListener('mousemove', (e) => {
    mouseX = (e.clientX / window.innerWidth) - 0.5;
    mouseY = (e.clientY / window.innerHeight) - 0.5;
});

// --- Scene Management ---
function switchScene(sceneId) {
    document.querySelectorAll('.scene').forEach(s => s.classList.remove('active'));
    document.getElementById(sceneId).classList.add('active');
    currentScene = sceneId;
    
    if (sceneId === 'fantasy-world') {
        document.body.style.overflowY = 'auto';
        document.getElementById('bg-music').play().catch(e => console.log("Audio play blocked by browser."));
    } else {
        document.body.style.overflowY = 'hidden';
    }
}

// --- Typing Animation ---
const typingText = document.getElementById('typing-text');
const message = "Tonight... a magical journey begins for Hiba Benmazouz...";
let charIndex = 0;

function typeWriter() {
    if (charIndex < message.length) {
        typingText.innerHTML = message.substring(0, charIndex + 1) + '<span class="cursor">|</span>';
        charIndex++;
        setTimeout(typeWriter, 100);
    } else {
        typingText.innerHTML = message + '<span class="cursor">|</span>';
    }
}

// --- Portal Logic ---
document.getElementById('enter-portal').addEventListener('click', () => {
    const intro = document.getElementById('intro');
    intro.style.transform = 'scale(2) rotate(10deg)';
    intro.style.filter = 'blur(20px)';
    intro.style.opacity = '0';
    
    setTimeout(() => {
        switchScene('portal-scene');
        setTimeout(() => {
            switchScene('fantasy-world');
            document.getElementById('nav-sidebar').classList.add('visible');
            initScrollObserver();
            initRunes();
        }, 3000);
    }, 1000);
});

// --- Canvas Background (Stars) ---
const canvas = document.getElementById('bgCanvas');
const ctx = canvas.getContext('2d');
let stars = [];

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}

class Star {
    constructor() {
        this.reset();
    }
    reset() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.size = Math.random() * 2 + 1;
        this.speed = Math.random() * 0.5 + 0.2;
        this.opacity = Math.random();
        this.color = Math.random() > 0.5 ? '#ffd700' : '#ffffff';
    }
    update() {
        this.y -= this.speed;
        if (this.y < 0) this.reset();
        this.opacity = Math.sin(Date.now() * 0.002 * this.speed) * 0.4 + 0.6;
    }
    draw() {
        const px = this.x + (mouseX * 50 * this.speed);
        const py = this.y + (mouseY * 50 * this.speed) - (this.yOffset || 0);
        
        ctx.shadowBlur = 10;
        ctx.shadowColor = this.color;
        ctx.fillStyle = this.color;
        ctx.globalAlpha = this.opacity;
        ctx.beginPath();
        ctx.arc(px, py % canvas.height, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.shadowBlur = 0;
    }
}

class Meteor {
    constructor() {
        this.reset();
    }
    reset() {
        this.x = Math.random() * canvas.width * 2;
        this.y = -Math.random() * canvas.height;
        this.size = Math.random() * 2 + 1;
        this.speed = Math.random() * 15 + 10;
        this.length = Math.random() * 80 + 20;
    }
    update() {
        this.x -= this.speed;
        this.y += this.speed;
        if (this.y > canvas.height || this.x < 0) this.reset();
    }
    draw() {
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
        ctx.lineWidth = this.size;
        ctx.beginPath();
        ctx.moveTo(this.x, this.y);
        ctx.lineTo(this.x + this.length, this.y - this.length);
        ctx.stroke();
    }
}

function initStars() {
    stars = [];
    meteors = [];
    for (let i = 0; i < 100; i++) stars.push(new Star());
    for (let i = 0; i < 3; i++) meteors.push(new Meteor());
}

function animateStars() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    stars.forEach(star => {
        star.update();
        star.draw();
    });
    meteors.forEach(m => {
        m.update();
        m.draw();
    });
    requestAnimationFrame(animateStars);
}

// --- Scroll Observer ---
function initScrollObserver() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                if (entry.target.id === 'final-scene') {
                    startConfetti();
                }
            }
        });
    }, { 
        threshold: 0.1,
        rootMargin: '0px 0px -100px 0px'
    });

    document.querySelectorAll('.story-section').forEach(section => {
        observer.observe(section);
    });
}

// --- Scroll Progress Bar & Star Parallax ---
document.getElementById('fantasy-world').addEventListener('scroll', (e) => {
    const winScroll = e.target.scrollTop;
    const height = e.target.scrollHeight - e.target.clientHeight;
    const scrolled = (winScroll / height) * 100;
    document.getElementById('scroll-progress').style.width = scrolled + "%";
    
    // Star scroll parallax
    stars.forEach(star => {
        star.yOffset = winScroll * 0.2 * star.speed;
    });

    // Failsafe visibility
    document.querySelectorAll('.story-section').forEach(section => {
        const rect = section.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.8) {
            section.classList.add('visible');
        }
    });
});

// --- Quiz Logic ---
const quizData = [
    {
        q: "What is Hiba's favorite magical color?",
        options: ["Glistening Gold", "Midnight Blue", "Mystic Purple"],
        correct: 2
    },
    {
        q: "Hiba's superpower is most likely...",
        options: ["Infinite Kindness", "Master Chef", "Super Smart"],
        correct: 0
    },
    {
        q: "What does Hiba deserve today?",
        options: ["A Cake", "A Galaxy of Stars", "All the Happiness"],
        correct: 2
    }
];

let currentQuestion = 0;
const quizContent = document.getElementById('quiz-content');

function loadQuiz() {
    if (currentQuestion >= quizData.length) {
        document.getElementById('quiz-result').innerHTML = "<h3>Quiz Complete! You know Hiba perfectly! ✨</h3>";
        document.getElementById('quiz-result').classList.remove('hidden');
        quizContent.classList.add('hidden');
        return;
    }

    const data = quizData[currentQuestion];
    let html = `<p class="quiz-q">${data.q}</p>`;
    data.options.forEach((opt, i) => {
        html += `<button class="quiz-option" onclick="handleQuiz(${i})">${opt}</button>`;
    });
    quizContent.innerHTML = html;
}

window.handleQuiz = (index) => {
    // We don't judge, every answer is right for a birthday!
    currentQuestion++;
    loadQuiz();
};

// --- Password Protection ---
document.getElementById('unlock-btn').addEventListener('click', () => {
    const pw = document.getElementById('secret-password').value;
    if (pw === '0101') {
        document.getElementById('hidden-message').classList.remove('hidden');
        document.querySelector('.password-box').classList.add('hidden');
    } else {
        alert("Wrong code! Hint: It's the example code.");
    }
});

// --- Confetti Effect ---
function startConfetti() {
    const duration = 5 * 1000;
    const end = Date.now() + duration;

    (function frame() {
        confetti({
            particleCount: 3,
            angle: 60,
            spread: 55,
            origin: { x: 0 },
            colors: ['#ffd700', '#ff00ff', '#ffffff']
        });
        confetti({
            particleCount: 3,
            angle: 120,
            spread: 55,
            origin: { x: 1 },
            colors: ['#ffd700', '#ff00ff', '#ffffff']
        });

        if (Date.now() < end) {
            requestAnimationFrame(frame);
        }
    }());
}

// Simple internal confetti fallback if external lib fails
function confetti(obj) {
    const el = document.createElement('div');
    el.style.position = 'fixed';
    el.style.width = '10px';
    el.style.height = '10px';
    el.style.backgroundColor = obj.colors[Math.floor(Math.random() * obj.colors.length)];
    el.style.left = (obj.origin.x * 100) + '%';
    el.style.top = '100%';
    el.style.zIndex = '1000';
    el.style.borderRadius = '50%';
    document.body.appendChild(el);

    const animation = el.animate([
        { transform: `translate(0, 0) rotate(0deg)`, opacity: 1 },
        { transform: `translate(${(Math.random() - 0.5) * 200}px, -${Math.random() * 100}vh) rotate(${Math.random() * 360}deg)`, opacity: 0 }
    ], {
        duration: 2000 + Math.random() * 1000,
        easing: 'cubic-bezier(0, .9, .57, 1)'
    });

    animation.onfinish = () => el.remove();
}

// --- Magical Runes ---
const runes = ['ᚦ', 'ᚧ', 'ᚨ', 'ᚩ', 'ᚬ', 'ᚭ', 'ᚮ', 'ᚯ', 'ᚰ', 'ᚱ', 'ᚳ', 'ᚴ', 'ᚵ', 'ᚶ', 'ᚷ', 'ᚸ', 'ᚹ', 'ᚺ', 'ᚻ', 'ᚼ', 'ᚽ', 'ᚾ', 'ᚿ'];
function initRunes() {
    const container = document.getElementById('fantasy-world');
    for (let i = 0; i < 40; i++) {
        const rune = document.createElement('div');
        rune.className = 'rune';
        rune.innerText = runes[Math.floor(Math.random() * runes.length)];
        rune.style.left = Math.random() * 100 + 'vw';
        rune.style.animationDelay = Math.random() * 10 + 's';
        rune.style.fontSize = (Math.random() * 2 + 1) + 'rem';
        container.appendChild(rune);
    }
}

// --- Audio Control ---
const audio = document.getElementById('bg-music');
const audioBtn = document.getElementById('audio-control');
let isPlaying = false;

audioBtn.addEventListener('click', () => {
    if (isPlaying) {
        audio.pause();
        document.getElementById('music-icon').innerText = '🔇';
    } else {
        audio.play().catch(e => alert("Please interact with the page first to play music!"));
        document.getElementById('music-icon').innerText = '🎵';
    }
    isPlaying = !isPlaying;
});

// --- Button Ripple Effect ---
document.querySelectorAll('.btn-glow').forEach(btn => {
    btn.addEventListener('click', (e) => {
        const ripple = document.createElement('div');
        ripple.className = 'ripple';
        btn.appendChild(ripple);
        
        const rect = btn.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        ripple.style.width = ripple.style.height = size + 'px';
        ripple.style.left = (e.clientX - rect.left - size/2) + 'px';
        ripple.style.top = (e.clientY - rect.top - size/2) + 'px';
        
        setTimeout(() => ripple.remove(), 600);
    });
});

// --- Magical Burst ---
document.addEventListener('click', (e) => {
    for (let i = 0; i < 20; i++) {
        const p = document.createElement('div');
        p.className = 'sparkle';
        p.style.left = e.clientX + 'px';
        p.style.top = e.clientY + 'px';
        p.style.background = `hsl(${Math.random() * 360}, 100%, 70%)`;
        const angle = Math.random() * Math.PI * 2;
        const velocity = Math.random() * 15 + 5;
        const vx = Math.cos(angle) * velocity;
        const vy = Math.sin(angle) * velocity;
        
        document.body.appendChild(p);
        
        const anim = p.animate([
            { transform: 'translate(0, 0) scale(1)', opacity: 1 },
            { transform: `translate(${vx * 30}px, ${vy * 30}px) scale(0)`, opacity: 0 }
        ], { duration: 1000, easing: 'cubic-bezier(0.1, 0.8, 0.3, 1)' });
        
        anim.onfinish = () => p.remove();
    }
});

// --- Custom Cursor ---
const cursor = document.getElementById('custom-cursor');
document.addEventListener('mousemove', (e) => {
    cursor.style.left = e.clientX + 'px';
    cursor.style.top = e.clientY + 'px';
    
    // Create trail
    if (Math.random() > 0.8) {
        const trail = document.createElement('div');
        trail.className = 'cursor-trail';
        trail.style.left = e.clientX + 'px';
        trail.style.top = e.clientY + 'px';
        document.body.appendChild(trail);
        
        trail.animate([
            { transform: 'scale(1)', opacity: 0.5 },
            { transform: 'scale(0)', opacity: 0 }
        ], { duration: 500 });
        
        setTimeout(() => trail.remove(), 500);
    }
});

// --- Interactive Effects ---
document.addEventListener('mousemove', (e) => {
    cursor.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
});

// --- Initialize ---
window.onload = () => {
    resizeCanvas();
    initStars();
    animateStars();
    typeWriter();
    loadQuiz();
};

window.onresize = resizeCanvas;
