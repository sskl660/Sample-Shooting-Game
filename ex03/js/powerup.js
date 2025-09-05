// 파워업 클래스

class PowerUp {
    constructor(x, y, type = 'health') {
        this.x = x;
        this.y = y;
        this.width = 20;
        this.height = 20;
        this.type = type; // 'health', 'rapid_fire', 'multi_shot', 'shield'
        this.active = true;
        this.vy = 2; // 아래로 떨어지는 속도
        this.rotation = 0;
        this.pulse = 0;
        this.collected = false;
        
        // 파워업별 설정
        this.setupPowerUp();
    }
    
    setupPowerUp() {
        switch (this.type) {
            case 'health':
                this.color = '#00ff00';
                this.symbol = '+';
                this.value = 1;
                break;
            case 'health_item':
                this.color = '#00ff00';
                this.symbol = '♥';
                this.value = 1; // 체력 1 회복
                break;
            case 'rapid_fire':
                this.color = '#ff6600';
                this.symbol = 'R';
                this.value = 5; // 5초간 지속
                break;
            case 'multi_shot':
                this.color = '#0066ff';
                this.symbol = 'M';
                this.value = 10; // 10초간 지속
                break;
            case 'shield':
                this.color = '#ff00ff';
                this.symbol = 'S';
                this.value = 3; // 3초간 지속
                break;
            case 'score':
                this.color = '#ffd700';
                this.symbol = '$';
                this.value = 100; // 점수
                break;
        }
    }
    
    update() {
        if (!this.active) return;
        
        this.y += this.vy;
        this.rotation += 0.1;
        this.pulse += 0.2;
        
        // 화면 밖으로 나가면 비활성화
        if (this.y > canvas.height + this.height) {
            this.active = false;
        }
    }
    
    draw(ctx) {
        if (!this.active) return;
        
        ctx.save();
        
        // 파워업 위치로 이동
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);
        
        // 펄스 효과
        const pulseScale = 1 + Math.sin(this.pulse) * 0.2;
        ctx.scale(pulseScale, pulseScale);
        
        // 체력 회복 아이템 특별 그리기
        if (this.type === 'health_item') {
            this.drawHealthItem(ctx);
        } else {
            // 일반 파워업 그리기
            this.drawNormalPowerUp(ctx);
        }
        
        ctx.restore();
    }
    
    drawHealthItem(ctx) {
        // 체력 회복 아이템 - 십자가 모양
        ctx.fillStyle = this.color;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        
        // 십자가 그리기
        const size = this.width / 2;
        
        // 세로선
        ctx.fillRect(-2, -size, 4, size * 2);
        // 가로선
        ctx.fillRect(-size, -2, size * 2, 4);
        
        // 테두리
        ctx.strokeRect(-2, -size, 4, size * 2);
        ctx.strokeRect(-size, -2, size * 2, 4);
        
        // 하트 심볼
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 12px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('♥', 0, 0);
    }
    
    drawNormalPowerUp(ctx) {
        // 파워업 배경 (원)
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(0, 0, this.width/2, 0, Math.PI * 2);
        ctx.fill();
        
        // 테두리
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.stroke();
        
        // 심볼 그리기
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 14px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.symbol, 0, 0);
    }
    
    getBounds() {
        return {
            x: this.x - this.width/2,
            y: this.y - this.height/2,
            width: this.width,
            height: this.height
        };
    }
    
    collect() {
        this.collected = true;
        this.active = false;
        return this.type;
    }
}

// 파워업 매니저 클래스
class PowerUpManager {
    constructor() {
        this.powerUps = [];
        this.maxPowerUps = 10;
        this.spawnChance = 0.02; // 2% 확률로 생성
    }
    
    addPowerUp(x, y, type) {
        if (this.powerUps.length < this.maxPowerUps) {
            this.powerUps.push(new PowerUp(x, y, type));
        }
    }
    
    update() {
        // 활성 파워업만 업데이트
        this.powerUps = this.powerUps.filter(powerUp => {
            powerUp.update();
            return powerUp.active;
        });
    }
    
    draw(ctx) {
        this.powerUps.forEach(powerUp => powerUp.draw(ctx));
    }
    
    getPowerUps() {
        return this.powerUps;
    }
    
    clear() {
        this.powerUps = [];
    }
    
    // 랜덤 파워업 생성
    spawnRandomPowerUp(x, y) {
        if (Math.random() < this.spawnChance) {
            const types = ['health', 'rapid_fire', 'multi_shot', 'shield', 'score'];
            const randomType = types[Math.floor(Math.random() * types.length)];
            this.addPowerUp(x, y, randomType);
        }
    }
    
    // 체력 회복 아이템 생성 (10% 확률)
    spawnHealthItem(x, y) {
        if (Math.random() < 0.10) {
            this.addPowerUp(x, y, 'health_item');
        }
    }
    
    // 특정 타입의 파워업 생성
    spawnPowerUp(x, y, type) {
        this.addPowerUp(x, y, type);
    }
}

// 파워업 효과 클래스
class PowerUpEffect {
    constructor(type, duration) {
        this.type = type;
        this.duration = duration;
        this.timeLeft = duration;
        this.active = true;
    }
    
    update(deltaTime) {
        this.timeLeft -= deltaTime;
        if (this.timeLeft <= 0) {
            this.active = false;
        }
    }
    
    isActive() {
        return this.active && this.timeLeft > 0;
    }
    
    getTimeLeft() {
        return Math.max(0, this.timeLeft);
    }
}

// 파워업 효과 매니저
class PowerUpEffectManager {
    constructor() {
        this.effects = [];
    }
    
    addEffect(type, duration) {
        // 같은 타입의 효과가 있으면 교체
        this.effects = this.effects.filter(effect => effect.type !== type);
        this.effects.push(new PowerUpEffect(type, duration));
    }
    
    update(deltaTime) {
        this.effects = this.effects.filter(effect => {
            effect.update(deltaTime);
            return effect.active;
        });
    }
    
    hasEffect(type) {
        return this.effects.some(effect => effect.type === type && effect.isActive());
    }
    
    getEffect(type) {
        return this.effects.find(effect => effect.type === type && effect.isActive());
    }
    
    clear() {
        this.effects = [];
    }
    
    draw(ctx, x, y) {
        if (this.effects.length === 0) return;
        
        ctx.save();
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(x, y, 200, this.effects.length * 25 + 10);
        
        this.effects.forEach((effect, index) => {
            const timeLeft = effect.getTimeLeft();
            const progress = timeLeft / effect.duration;
            
            // 효과 이름
            ctx.fillStyle = '#ffffff';
            ctx.font = '12px Arial';
            ctx.fillText(effect.type.replace('_', ' ').toUpperCase(), x + 10, y + 20 + index * 25);
            
            // 시간 바
            ctx.fillStyle = '#333333';
            ctx.fillRect(x + 10, y + 25 + index * 25, 180, 8);
            
            ctx.fillStyle = progress > 0.5 ? '#00ff00' : progress > 0.2 ? '#ffff00' : '#ff0000';
            ctx.fillRect(x + 10, y + 25 + index * 25, 180 * progress, 8);
            
            // 시간 표시
            ctx.fillStyle = '#ffffff';
            ctx.font = '10px Arial';
            ctx.fillText(`${timeLeft.toFixed(1)}s`, x + 100, y + 30 + index * 25);
        });
        
        ctx.restore();
    }
}
