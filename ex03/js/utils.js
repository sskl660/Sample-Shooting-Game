// 유틸리티 함수들

// 충돌 감지 함수 (AABB - Axis-Aligned Bounding Box)
function checkCollision(rect1, rect2) {
    return rect1.x < rect2.x + rect2.width &&
           rect1.x + rect1.width > rect2.x &&
           rect1.y < rect2.y + rect2.height &&
           rect1.y + rect1.height > rect2.y;
}

// 랜덤 숫자 생성 함수
function random(min, max) {
    return Math.random() * (max - min) + min;
}

// 랜덤 정수 생성 함수
function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

// 거리 계산 함수
function distance(x1, y1, x2, y2) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    return Math.sqrt(dx * dx + dy * dy);
}

// 각도 계산 함수 (라디안)
function angle(x1, y1, x2, y2) {
    return Math.atan2(y2 - y1, x2 - x1);
}

// 벡터 정규화 함수
function normalize(x, y) {
    const length = Math.sqrt(x * x + y * y);
    if (length === 0) return { x: 0, y: 0 };
    return { x: x / length, y: y / length };
}

// 색상 생성 함수 (HSL)
function hslToRgb(h, s, l) {
    h /= 360;
    s /= 100;
    l /= 100;
    
    const c = (1 - Math.abs(2 * l - 1)) * s;
    const x = c * (1 - Math.abs((h * 6) % 2 - 1));
    const m = l - c / 2;
    
    let r, g, b;
    
    if (0 <= h && h < 1/6) {
        r = c; g = x; b = 0;
    } else if (1/6 <= h && h < 2/6) {
        r = x; g = c; b = 0;
    } else if (2/6 <= h && h < 3/6) {
        r = 0; g = c; b = x;
    } else if (3/6 <= h && h < 4/6) {
        r = 0; g = x; b = c;
    } else if (4/6 <= h && h < 5/6) {
        r = x; g = 0; b = c;
    } else {
        r = c; g = 0; b = x;
    }
    
    return {
        r: Math.round((r + m) * 255),
        g: Math.round((g + m) * 255),
        b: Math.round((b + m) * 255)
    };
}

// 파티클 효과 생성 함수
function createParticle(x, y, color, velocity) {
    return {
        x: x,
        y: y,
        vx: velocity.x + random(-2, 2),
        vy: velocity.y + random(-2, 2),
        life: 1.0,
        decay: random(0.01, 0.03),
        size: random(2, 5),
        color: color
    };
}

// 파티클 업데이트 함수
function updateParticle(particle) {
    particle.x += particle.vx;
    particle.y += particle.vy;
    particle.life -= particle.decay;
    particle.vx *= 0.98; // 마찰
    particle.vy *= 0.98;
    return particle.life > 0;
}

// 파티클 그리기 함수
function drawParticle(ctx, particle) {
    ctx.save();
    ctx.globalAlpha = particle.life;
    ctx.fillStyle = particle.color;
    ctx.beginPath();
    ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
}

// 폭발 효과 생성 함수
function createExplosion(x, y, color = '#ff6b6b') {
    const particles = [];
    const particleCount = 15;
    
    for (let i = 0; i < particleCount; i++) {
        const angle = (Math.PI * 2 * i) / particleCount;
        const speed = random(2, 6);
        const velocity = {
            x: Math.cos(angle) * speed,
            y: Math.sin(angle) * speed
        };
        particles.push(createParticle(x, y, color, velocity));
    }
    
    return particles;
}

// 점수 텍스트 효과 생성 함수
function createScoreText(x, y, score) {
    return {
        x: x,
        y: y,
        text: `+${score}`,
        life: 1.0,
        decay: 0.02,
        vx: random(-1, 1),
        vy: -2,
        color: '#ffd700'
    };
}

// 점수 텍스트 업데이트 함수
function updateScoreText(scoreText) {
    scoreText.x += scoreText.vx;
    scoreText.y += scoreText.vy;
    scoreText.life -= scoreText.decay;
    scoreText.vy *= 0.95; // 중력 효과
    return scoreText.life > 0;
}

// 점수 텍스트 그리기 함수
function drawScoreText(ctx, scoreText) {
    ctx.save();
    ctx.globalAlpha = scoreText.life;
    ctx.fillStyle = scoreText.color;
    ctx.font = 'bold 20px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(scoreText.text, scoreText.x, scoreText.y);
    ctx.restore();
}

// 게임 상태 상수
const GameState = {
    MENU: 'menu',
    PLAYING: 'playing',
    PAUSED: 'paused',
    GAME_OVER: 'game_over'
};

// 키 입력 상태 관리
class InputManager {
    constructor() {
        this.keys = {};
        this.setupEventListeners();
    }
    
    setupEventListeners() {
        document.addEventListener('keydown', (e) => {
            this.keys[e.code] = true;
            e.preventDefault();
        });
        
        document.addEventListener('keyup', (e) => {
            this.keys[e.code] = false;
            e.preventDefault();
        });
    }
    
    isKeyPressed(keyCode) {
        return !!this.keys[keyCode];
    }
    
    isKeyJustPressed(keyCode) {
        // 단순화된 버전 - 실제로는 이전 프레임과 비교해야 함
        return !!this.keys[keyCode];
    }
}

// 전역 입력 매니저 인스턴스
const inputManager = new InputManager();
