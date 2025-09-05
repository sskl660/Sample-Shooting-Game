// 플레이어 클래스

class Player {
    constructor(x, y, aircraftType = 'basic') {
        this.x = x;
        this.y = y;
        this.aircraftType = aircraftType;
        this.width = 40;
        this.height = 30;
        this.score = 0;
        this.level = 1;
        
        // 비행기 타입별 설정
        this.setupAircraft();
        
        // 발사 관련
        this.lastFireTime = 0;
        this.bulletUpgradeLevel = 0; // 발사체 업그레이드 레벨 (0-4)
        
        // 파워업 효과
        this.rapidFire = false;
        this.multiShot = false;
        this.shield = false;
        this.shieldTime = 0;
        
        // 애니메이션
        this.animationFrame = 0;
        this.animationSpeed = 0.2;
        
        // 상태
        this.active = true;
        this.invulnerable = false;
        this.invulnerabilityTime = 0;
    }
    
    setupAircraft() {
        switch (this.aircraftType) {
            case 'basic':
                this.speed = 5;
                this.lives = 3;
                this.maxLives = 3;
                this.fireRate = 0.3;
                this.bulletSpeed = 8;
                this.color = '#0066cc';
                this.bulletType = 'normal';
                break;
            case 'attack':
                this.speed = 6;
                this.lives = 2;
                this.maxLives = 2;
                this.fireRate = 0.2;
                this.bulletSpeed = 10;
                this.color = '#ff6600';
                this.bulletType = 'piercing';
                break;
            case 'defense':
                this.speed = 4;
                this.lives = 4;
                this.maxLives = 4;
                this.fireRate = 0.4;
                this.bulletSpeed = 6;
                this.color = '#00cc66';
                this.bulletType = 'explosive';
                break;
        }
    }
    
    update(deltaTime) {
        if (!this.active) return;
        
        // 입력 처리
        this.handleInput();
        
        // 파워업 효과 업데이트
        this.updatePowerUpEffects(deltaTime);
        
        // 무적 시간 업데이트
        if (this.invulnerable) {
            this.invulnerabilityTime -= deltaTime;
            if (this.invulnerabilityTime <= 0) {
                this.invulnerable = false;
            }
        }
        
        // 애니메이션 업데이트
        this.animationFrame += this.animationSpeed;
        if (this.animationFrame >= 4) {
            this.animationFrame = 0;
        }
        
        // 화면 경계 체크
        this.x = Math.max(this.width/2, Math.min(canvas.width - this.width/2, this.x));
        this.y = Math.max(this.height/2, Math.min(canvas.height - this.height/2, this.y));
    }
    
    handleInput() {
        // 이동
        if (inputManager.isKeyPressed('ArrowLeft')) {
            this.x -= this.speed;
        }
        if (inputManager.isKeyPressed('ArrowRight')) {
            this.x += this.speed;
        }
        if (inputManager.isKeyPressed('ArrowUp')) {
            this.y -= this.speed;
        }
        if (inputManager.isKeyPressed('ArrowDown')) {
            this.y += this.speed;
        }
        
        // 발사
        if (inputManager.isKeyPressed('Space')) {
            this.fire();
        }
    }
    
    fire() {
        const currentTime = Date.now() / 1000;
        const fireInterval = this.rapidFire ? this.fireRate * 0.3 : this.fireRate;
        
        if (currentTime - this.lastFireTime >= fireInterval) {
            this.lastFireTime = currentTime;
            
            if (this.multiShot) {
                // 3발 동시 발사
                game.bulletManager.addBullet(createPlayerBullet(this.x - 10, this.y, this.bulletSpeed, this.bulletUpgradeLevel));
                game.bulletManager.addBullet(createPlayerBullet(this.x, this.y, this.bulletSpeed, this.bulletUpgradeLevel));
                game.bulletManager.addBullet(createPlayerBullet(this.x + 10, this.y, this.bulletSpeed, this.bulletUpgradeLevel));
            } else {
                // 업그레이드 레벨에 따른 발사 패턴
                this.fireBullets();
            }
        }
    }
    
    fireBullets() {
        // 비행기 타입별 기본 발사 패턴
        switch (this.aircraftType) {
            case 'basic':
                this.fireBasicBullets();
                break;
            case 'attack':
                this.fireAttackBullets();
                break;
            case 'defense':
                this.fireDefenseBullets();
                break;
        }
    }
    
    fireBasicBullets() {
        switch (this.bulletUpgradeLevel) {
            case 0: // 기본
            case 1: // 강화
                game.bulletManager.addBullet(createPlayerBullet(this.x, this.y, this.bulletSpeed, this.bulletUpgradeLevel));
                break;
            case 2: // 고급
                game.bulletManager.addBullet(createPlayerBullet(this.x - 8, this.y, this.bulletSpeed, this.bulletUpgradeLevel));
                game.bulletManager.addBullet(createPlayerBullet(this.x, this.y, this.bulletSpeed, this.bulletUpgradeLevel));
                game.bulletManager.addBullet(createPlayerBullet(this.x + 8, this.y, this.bulletSpeed, this.bulletUpgradeLevel));
                break;
            case 3: // 최강화
                game.bulletManager.addBullet(createPlayerBullet(this.x - 12, this.y, this.bulletSpeed, this.bulletUpgradeLevel));
                game.bulletManager.addBullet(createPlayerBullet(this.x - 6, this.y, this.bulletSpeed, this.bulletUpgradeLevel));
                game.bulletManager.addBullet(createPlayerBullet(this.x, this.y, this.bulletSpeed, this.bulletUpgradeLevel));
                game.bulletManager.addBullet(createPlayerBullet(this.x + 6, this.y, this.bulletSpeed, this.bulletUpgradeLevel));
                game.bulletManager.addBullet(createPlayerBullet(this.x + 12, this.y, this.bulletSpeed, this.bulletUpgradeLevel));
                break;
            case 4: // 궁극
                game.bulletManager.addBullet(createPlayerBullet(this.x - 15, this.y, this.bulletSpeed, this.bulletUpgradeLevel));
                game.bulletManager.addBullet(createPlayerBullet(this.x - 10, this.y, this.bulletSpeed, this.bulletUpgradeLevel));
                game.bulletManager.addBullet(createPlayerBullet(this.x - 5, this.y, this.bulletSpeed, this.bulletUpgradeLevel));
                game.bulletManager.addBullet(createPlayerBullet(this.x, this.y, this.bulletSpeed, this.bulletUpgradeLevel));
                game.bulletManager.addBullet(createPlayerBullet(this.x + 5, this.y, this.bulletSpeed, this.bulletUpgradeLevel));
                game.bulletManager.addBullet(createPlayerBullet(this.x + 10, this.y, this.bulletSpeed, this.bulletUpgradeLevel));
                game.bulletManager.addBullet(createPlayerBullet(this.x + 15, this.y, this.bulletSpeed, this.bulletUpgradeLevel));
                break;
        }
    }
    
    fireAttackBullets() {
        // 공격형: 관통 발사체 (곡선 패턴)
        switch (this.bulletUpgradeLevel) {
            case 0:
            case 1:
                // 단일 곡선 발사체
                game.bulletManager.addBullet(createCurvedPiercingBullet(this.x, this.y, this.bulletSpeed, this.bulletUpgradeLevel, 0));
                break;
            case 2:
                // 좌우 곡선 발사체
                game.bulletManager.addBullet(createCurvedPiercingBullet(this.x - 6, this.y, this.bulletSpeed, this.bulletUpgradeLevel, -0.3));
                game.bulletManager.addBullet(createCurvedPiercingBullet(this.x + 6, this.y, this.bulletSpeed, this.bulletUpgradeLevel, 0.3));
                break;
            case 3:
                // 3방향 곡선 발사체
                game.bulletManager.addBullet(createCurvedPiercingBullet(this.x - 10, this.y, this.bulletSpeed, this.bulletUpgradeLevel, -0.5));
                game.bulletManager.addBullet(createCurvedPiercingBullet(this.x, this.y, this.bulletSpeed, this.bulletUpgradeLevel, 0));
                game.bulletManager.addBullet(createCurvedPiercingBullet(this.x + 10, this.y, this.bulletSpeed, this.bulletUpgradeLevel, 0.5));
                break;
            case 4:
                // 5방향 곡선 발사체 (스프레드 패턴)
                game.bulletManager.addBullet(createCurvedPiercingBullet(this.x - 12, this.y, this.bulletSpeed, this.bulletUpgradeLevel, -0.8));
                game.bulletManager.addBullet(createCurvedPiercingBullet(this.x - 6, this.y, this.bulletSpeed, this.bulletUpgradeLevel, -0.4));
                game.bulletManager.addBullet(createCurvedPiercingBullet(this.x, this.y, this.bulletSpeed, this.bulletUpgradeLevel, 0));
                game.bulletManager.addBullet(createCurvedPiercingBullet(this.x + 6, this.y, this.bulletSpeed, this.bulletUpgradeLevel, 0.4));
                game.bulletManager.addBullet(createCurvedPiercingBullet(this.x + 12, this.y, this.bulletSpeed, this.bulletUpgradeLevel, 0.8));
                break;
        }
    }
    
    fireDefenseBullets() {
        // 방어형: 폭발 발사체 (나선형 패턴)
        switch (this.bulletUpgradeLevel) {
            case 0:
            case 1:
                // 단일 나선 발사체
                game.bulletManager.addBullet(createSpiralExplosiveBullet(this.x, this.y, this.bulletSpeed, this.bulletUpgradeLevel, 0));
                break;
            case 2:
                // 좌우 나선 발사체
                game.bulletManager.addBullet(createSpiralExplosiveBullet(this.x - 8, this.y, this.bulletSpeed, this.bulletUpgradeLevel, -0.5));
                game.bulletManager.addBullet(createSpiralExplosiveBullet(this.x + 8, this.y, this.bulletSpeed, this.bulletUpgradeLevel, 0.5));
                break;
            case 3:
                // 3방향 나선 발사체
                game.bulletManager.addBullet(createSpiralExplosiveBullet(this.x - 12, this.y, this.bulletSpeed, this.bulletUpgradeLevel, -0.8));
                game.bulletManager.addBullet(createSpiralExplosiveBullet(this.x, this.y, this.bulletSpeed, this.bulletUpgradeLevel, 0));
                game.bulletManager.addBullet(createSpiralExplosiveBullet(this.x + 12, this.y, this.bulletSpeed, this.bulletUpgradeLevel, 0.8));
                break;
            case 4:
                // 5방향 나선 발사체 (회전 패턴)
                game.bulletManager.addBullet(createSpiralExplosiveBullet(this.x - 15, this.y, this.bulletSpeed, this.bulletUpgradeLevel, -1.2));
                game.bulletManager.addBullet(createSpiralExplosiveBullet(this.x - 7, this.y, this.bulletSpeed, this.bulletUpgradeLevel, -0.6));
                game.bulletManager.addBullet(createSpiralExplosiveBullet(this.x, this.y, this.bulletSpeed, this.bulletUpgradeLevel, 0));
                game.bulletManager.addBullet(createSpiralExplosiveBullet(this.x + 7, this.y, this.bulletSpeed, this.bulletUpgradeLevel, 0.6));
                game.bulletManager.addBullet(createSpiralExplosiveBullet(this.x + 15, this.y, this.bulletSpeed, this.bulletUpgradeLevel, 1.2));
                break;
        }
    }
    
    updatePowerUpEffects(deltaTime) {
        // 쉴드 시간 업데이트
        if (this.shield) {
            this.shieldTime -= deltaTime;
            if (this.shieldTime <= 0) {
                this.shield = false;
            }
        }
    }
    
    draw(ctx) {
        if (!this.active) return;
        
        ctx.save();
        
        // 무적 상태일 때 깜빡임 효과
        if (this.invulnerable) {
            const alpha = Math.sin(Date.now() * 0.01) * 0.5 + 0.5;
            ctx.globalAlpha = alpha;
        }
        
        // 플레이어 전투기 그리기
        ctx.translate(this.x, this.y);
        
        // 비행기 타입별 그리기
        this.drawAircraft(ctx);
        
        // 쉴드 효과
        if (this.shield) {
            ctx.strokeStyle = '#00ffff';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(0, 0, this.width/2 + 10, 0, Math.PI * 2);
            ctx.stroke();
        }
        
        ctx.restore();
    }
    
    drawAircraft(ctx) {
        switch (this.aircraftType) {
            case 'basic':
                this.drawBasicAircraft(ctx);
                break;
            case 'attack':
                this.drawAttackAircraft(ctx);
                break;
            case 'defense':
                this.drawDefenseAircraft(ctx);
                break;
        }
    }
    
    drawBasicAircraft(ctx) {
        // P-51 머스탱 스타일 기본 비행기
        ctx.save();
        
        // 메인 바디 (은색)
        ctx.fillStyle = '#E6E6E6';
        ctx.fillRect(-this.width/2, -this.height/2, this.width, this.height);
        
        // 바디 하이라이트
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(-this.width/2 + 2, -this.height/2 + 2, this.width - 4, this.height - 4);
        
        // 날개 (은색, 더 넓게)
        ctx.fillStyle = '#D0D0D0';
        ctx.fillRect(-this.width/2 - 8, -this.height/2 + 3, 12, this.height - 6);
        ctx.fillRect(this.width/2 - 4, -this.height/2 + 3, 12, this.height - 6);
        
        // 프로펠러 (회전 효과)
        ctx.fillStyle = '#8B4513';
        const propAngle = this.animationFrame * 0.5;
        ctx.save();
        ctx.translate(0, -this.height/2 - 5);
        ctx.rotate(propAngle);
        ctx.fillRect(-1, -8, 2, 16);
        ctx.fillRect(-8, -1, 16, 2);
        ctx.restore();
        
        // 엔진 (회색)
        ctx.fillStyle = '#696969';
        ctx.fillRect(-this.width/2 + 3, this.height/2 - 3, this.width - 6, 6);
        
        // 엔진 불꽃 효과
        if (Math.floor(this.animationFrame) % 2 === 0) {
            ctx.fillStyle = '#FF4500';
            ctx.fillRect(-this.width/2 + 6, this.height/2 + 3, this.width - 12, 4);
            ctx.fillStyle = '#FFD700';
            ctx.fillRect(-this.width/2 + 8, this.height/2 + 5, this.width - 16, 2);
        }
        
        // 조종석
        ctx.fillStyle = '#000080';
        ctx.fillRect(-this.width/2 + 4, -this.height/2 + 4, this.width - 8, 6);
        
        ctx.restore();
    }
    
    drawAttackAircraft(ctx) {
        // F-16 팰콘 스타일 공격형 비행기
        ctx.save();
        
        // 메인 바디 (회색)
        ctx.fillStyle = '#708090';
        ctx.fillRect(-this.width/2, -this.height/2, this.width, this.height);
        
        // 바디 하이라이트
        ctx.fillStyle = '#A9A9A9';
        ctx.fillRect(-this.width/2 + 2, -this.height/2 + 2, this.width - 4, this.height - 4);
        
        // 날카로운 날개 (삼각형 스타일)
        ctx.fillStyle = '#556B2F';
        ctx.beginPath();
        ctx.moveTo(-this.width/2 - 6, -this.height/2 + 5);
        ctx.lineTo(-this.width/2 - 2, this.height/2 - 5);
        ctx.lineTo(-this.width/2 + 2, -this.height/2 + 5);
        ctx.closePath();
        ctx.fill();
        
        ctx.beginPath();
        ctx.moveTo(this.width/2 + 6, -this.height/2 + 5);
        ctx.lineTo(this.width/2 + 2, this.height/2 - 5);
        ctx.lineTo(this.width/2 - 2, -this.height/2 + 5);
        ctx.closePath();
        ctx.fill();
        
        // 제트 엔진 (더 큰 엔진)
        ctx.fillStyle = '#2F4F4F';
        ctx.fillRect(-this.width/2 + 2, this.height/2 - 4, this.width - 4, 8);
        
        // 제트 불꽃 효과 (더 강함)
        if (Math.floor(this.animationFrame) % 2 === 0) {
            ctx.fillStyle = '#FF6347';
            ctx.fillRect(-this.width/2 + 4, this.height/2 + 4, this.width - 8, 6);
            ctx.fillStyle = '#FFD700';
            ctx.fillRect(-this.width/2 + 6, this.height/2 + 8, this.width - 12, 3);
        }
        
        // 조종석 (더 작고 날카롭게)
        ctx.fillStyle = '#000080';
        ctx.fillRect(-this.width/2 + 3, -this.height/2 + 3, this.width - 6, 5);
        
        // 공격용 장비 (미사일)
        ctx.fillStyle = '#8B0000';
        ctx.fillRect(-this.width/2 - 2, -this.height/2 + 8, 4, 8);
        ctx.fillRect(this.width/2 - 2, -this.height/2 + 8, 4, 8);
        
        ctx.restore();
    }
    
    drawDefenseAircraft(ctx) {
        // B-17 플라잉 포트리스 스타일 방어형 비행기
        ctx.save();
        
        // 메인 바디 (녹색, 더 넓게)
        ctx.fillStyle = '#228B22';
        ctx.fillRect(-this.width/2, -this.height/2, this.width, this.height);
        
        // 바디 하이라이트
        ctx.fillStyle = '#32CD32';
        ctx.fillRect(-this.width/2 + 3, -this.height/2 + 3, this.width - 6, this.height - 6);
        
        // 넓은 날개 (폭격기 스타일)
        ctx.fillStyle = '#006400';
        ctx.fillRect(-this.width/2 - 12, -this.height/2 + 2, 16, this.height - 4);
        ctx.fillRect(this.width/2 - 4, -this.height/2 + 2, 16, this.height - 4);
        
        // 4개의 프로펠러 엔진
        ctx.fillStyle = '#8B4513';
        const propAngle = this.animationFrame * 0.3;
        
        // 왼쪽 엔진들
        ctx.save();
        ctx.translate(-this.width/2 - 6, -this.height/2 + 5);
        ctx.rotate(propAngle);
        ctx.fillRect(-1, -6, 2, 12);
        ctx.fillRect(-6, -1, 12, 2);
        ctx.restore();
        
        ctx.save();
        ctx.translate(-this.width/2 - 6, this.height/2 - 5);
        ctx.rotate(propAngle);
        ctx.fillRect(-1, -6, 2, 12);
        ctx.fillRect(-6, -1, 12, 2);
        ctx.restore();
        
        // 오른쪽 엔진들
        ctx.save();
        ctx.translate(this.width/2 + 6, -this.height/2 + 5);
        ctx.rotate(propAngle);
        ctx.fillRect(-1, -6, 2, 12);
        ctx.fillRect(-6, -1, 12, 2);
        ctx.restore();
        
        ctx.save();
        ctx.translate(this.width/2 + 6, this.height/2 - 5);
        ctx.rotate(propAngle);
        ctx.fillRect(-1, -6, 2, 12);
        ctx.fillRect(-6, -1, 12, 2);
        ctx.restore();
        
        // 엔진 불꽃 효과 (4개)
        if (Math.floor(this.animationFrame) % 2 === 0) {
            ctx.fillStyle = '#FF4500';
            ctx.fillRect(-this.width/2 - 8, -this.height/2 + 3, 4, 6);
            ctx.fillRect(-this.width/2 - 8, this.height/2 - 9, 4, 6);
            ctx.fillRect(this.width/2 + 4, -this.height/2 + 3, 4, 6);
            ctx.fillRect(this.width/2 + 4, this.height/2 - 9, 4, 6);
        }
        
        // 조종석 (더 크게)
        ctx.fillStyle = '#000080';
        ctx.fillRect(-this.width/2 + 4, -this.height/2 + 4, this.width - 8, 8);
        
        // 폭격기 특유의 기관총 포탑
        ctx.fillStyle = '#8B0000';
        ctx.fillRect(-this.width/2 - 2, -this.height/2 + 6, 4, 4);
        ctx.fillRect(this.width/2 - 2, -this.height/2 + 6, 4, 4);
        ctx.fillRect(-this.width/2 + 6, -this.height/2 - 2, 4, 4);
        ctx.fillRect(this.width/2 - 10, -this.height/2 - 2, 4, 4);
        
        ctx.restore();
    }
    
    getBounds() {
        return {
            x: this.x - this.width/2,
            y: this.y - this.height/2,
            width: this.width,
            height: this.height
        };
    }
    
    takeDamage(damage = 1) {
        if (this.invulnerable || this.shield) return false;
        
        this.lives -= damage;
        
        if (this.lives <= 0) {
            this.lives = 0;
            this.active = false;
            return true; // 게임 오버
        }
        
        // 무적 시간 설정
        this.invulnerable = true;
        this.invulnerabilityTime = 2.0; // 2초간 무적
        
        return false;
    }
    
    addScore(points) {
        this.score += points;
        
        // 레벨 업 체크 (1000점마다)
        const newLevel = Math.floor(this.score / 1000) + 1;
        if (newLevel > this.level) {
            this.level = newLevel;
            // 레벨 업 효과
            this.onLevelUp();
        }
    }
    
    onLevelUp() {
        // 레벨 업 시 효과
        console.log(`Level Up! Now Level ${this.level}`);
        // 여기에 레벨 업 효과 추가 가능
    }
    
    applyPowerUp(type) {
        switch (type) {
            case 'health':
                if (this.lives < this.maxLives) {
                    this.lives++;
                }
                break;
            case 'health_item':
                if (this.lives < this.maxLives) {
                    this.lives++;
                    // 체력 회복 시각적 효과
                    const healText = createScoreText(this.x, this.y - 30, 'HEALED!');
                    healText.color = '#00ff00';
                    game.scoreTexts.push(healText);
                }
                break;
            case 'rapid_fire':
                this.rapidFire = true;
                // 5초 후 해제
                setTimeout(() => {
                    this.rapidFire = false;
                }, 5000);
                break;
            case 'multi_shot':
                this.multiShot = true;
                // 10초 후 해제
                setTimeout(() => {
                    this.multiShot = false;
                }, 10000);
                break;
            case 'shield':
                this.shield = true;
                this.shieldTime = 3.0; // 3초간 지속
                break;
            case 'score':
                this.addScore(100);
                break;
        }
    }
    
    upgradeBullet() {
        if (this.bulletUpgradeLevel < 4) {
            this.bulletUpgradeLevel++;
            const levelNames = ['기본', '강화', '고급', '최강화', '궁극'];
            console.log(`Bullet upgraded to ${levelNames[this.bulletUpgradeLevel]} level!`);
            
            // 업그레이드 효과 표시
            const upgradeText = createScoreText(this.x, this.y - 30, `${levelNames[this.bulletUpgradeLevel]} UPGRADE!`);
            upgradeText.color = this.getUpgradeColor();
            game.scoreTexts.push(upgradeText);
        }
    }
    
    getUpgradeColor() {
        const colors = ['#ffffff', '#ffaa00', '#ff6600', '#ff3300', '#ff0066'];
        return colors[this.bulletUpgradeLevel];
    }
    
    getBulletUpgradeLevel() {
        return this.bulletUpgradeLevel;
    }
    
    reset() {
        this.x = canvas.width / 2;
        this.y = canvas.height - 50;
        this.lives = this.maxLives;
        this.score = 0;
        this.level = 1;
        this.active = true;
        this.invulnerable = false;
        this.rapidFire = false;
        this.multiShot = false;
        this.shield = false;
        this.shieldTime = 0;
        this.bulletUpgradeLevel = 0; // 업그레이드 레벨 초기화
    }
    
    getStatus() {
        return {
            lives: this.lives,
            score: this.score,
            level: this.level,
            active: this.active,
            invulnerable: this.invulnerable,
            shield: this.shield,
            rapidFire: this.rapidFire,
            multiShot: this.multiShot,
            bulletUpgradeLevel: this.bulletUpgradeLevel
        };
    }
}
