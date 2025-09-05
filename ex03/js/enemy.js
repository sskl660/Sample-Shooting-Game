// 적 클래스

class Enemy {
    constructor(x, y, type = 'basic') {
        this.x = x;
        this.y = y;
        this.type = type;
        this.active = true;
        this.health = 1;
        this.maxHealth = 1;
        this.speed = 2;
        this.score = 100;
        
        // 발사 관련
        this.canShoot = false;
        this.fireRate = 0;
        this.lastFireTime = 0;
        this.bulletSpeed = 4;
        
        // 애니메이션
        this.animationFrame = 0;
        this.animationSpeed = 0.1;
        
        // 이동 패턴
        this.movePattern = 'straight';
        this.moveTime = 0;
        this.originalX = x;
        
        this.setupEnemy();
    }
    
    setupEnemy() {
        switch (this.type) {
            case 'basic':
                this.width = 30;
                this.height = 25;
                this.color = '#ff0000';
                this.health = 1;
                this.speed = 2;
                this.score = 100;
                this.canShoot = false;
                break;
                
            case 'shooter':
                this.width = 35;
                this.height = 30;
                this.color = '#ff6600';
                this.health = 2;
                this.speed = 1.5;
                this.score = 200;
                this.canShoot = true;
                this.fireRate = 2.0; // 2초마다 발사
                break;
                
            case 'zigzag':
                this.width = 25;
                this.height = 20;
                this.color = '#ff0066';
                this.health = 1;
                this.speed = 3;
                this.score = 150;
                this.canShoot = false;
                this.movePattern = 'zigzag';
                break;
                
            case 'heavy':
                this.width = 50;
                this.height = 40;
                this.color = '#990000';
                this.health = 5;
                this.maxHealth = 5;
                this.speed = 1;
                this.score = 500;
                this.canShoot = true;
                this.fireRate = 1.5;
                this.bulletSpeed = 3;
                break;
                
            case 'bomber':
                this.width = 45;
                this.height = 35;
                this.color = '#8B4513';
                this.health = 8;
                this.maxHealth = 8;
                this.speed = 0.8;
                this.score = 600;
                this.canShoot = true;
                this.fireRate = 3.0;
                this.bulletSpeed = 2;
                this.movePattern = 'straight';
                break;
                
            case 'fighter':
                this.width = 28;
                this.height = 22;
                this.color = '#4169E1';
                this.health = 3;
                this.maxHealth = 3;
                this.speed = 3.5;
                this.score = 300;
                this.canShoot = true;
                this.fireRate = 1.0;
                this.bulletSpeed = 4;
                this.movePattern = 'straight';
                break;
                
            case 'interceptor':
                this.width = 22;
                this.height = 18;
                this.color = '#00CED1';
                this.health = 2;
                this.maxHealth = 2;
                this.speed = 4.5;
                this.score = 250;
                this.canShoot = true;
                this.fireRate = 1.5;
                this.bulletSpeed = 3;
                this.movePattern = 'zigzag';
                break;
                
            case 'destroyer':
                this.width = 55;
                this.height = 45;
                this.color = '#2F4F4F';
                this.health = 12;
                this.maxHealth = 12;
                this.speed = 1.2;
                this.score = 800;
                this.canShoot = true;
                this.fireRate = 2.5;
                this.bulletSpeed = 4;
                this.movePattern = 'straight';
                break;
                
            case 'boss':
                this.width = 80;
                this.height = 60;
                this.color = '#660000';
                this.health = 20;
                this.maxHealth = 20;
                this.speed = 0.5;
                this.score = 1000;
                this.canShoot = true;
                this.fireRate = 0.8;
                this.bulletSpeed = 5;
                this.movePattern = 'boss';
                this.bossType = 'battle_cruiser';
                break;
                
            case 'battle_cruiser':
                this.width = 90;
                this.height = 70;
                this.color = '#8B0000';
                this.health = 50;
                this.maxHealth = 50;
                this.speed = 0.4;
                this.score = 1500;
                this.canShoot = true;
                this.fireRate = 0.6;
                this.bulletSpeed = 6;
                this.movePattern = 'boss';
                this.bossType = 'battle_cruiser';
                break;
                
            case 'destroyer_boss':
                this.width = 100;
                this.height = 80;
                this.color = '#2F4F4F';
                this.health = 75;
                this.maxHealth = 75;
                this.speed = 0.3;
                this.score = 2000;
                this.canShoot = true;
                this.fireRate = 1.0;
                this.bulletSpeed = 7;
                this.movePattern = 'boss';
                this.bossType = 'destroyer_boss';
                break;
                
            case 'mothership':
                this.width = 120;
                this.height = 100;
                this.color = '#4B0082';
                this.health = 100;
                this.maxHealth = 100;
                this.speed = 0.2;
                this.score = 3000;
                this.canShoot = true;
                this.fireRate = 0.4;
                this.bulletSpeed = 8;
                this.movePattern = 'boss';
                this.bossType = 'mothership';
                break;
        }
    }
    
    update(deltaTime) {
        if (!this.active) return;
        
        // 이동 패턴 처리
        this.updateMovement(deltaTime);
        
        // 발사 처리
        if (this.canShoot) {
            this.updateShooting(deltaTime);
        }
        
        // 애니메이션 업데이트
        this.animationFrame += this.animationSpeed;
        if (this.animationFrame >= 4) {
            this.animationFrame = 0;
        }
        
        // 화면 밖으로 나가면 비활성화
        if (this.y > canvas.height + this.height) {
            this.active = false;
        }
    }
    
    updateMovement(deltaTime) {
        this.moveTime += deltaTime;
        
        switch (this.movePattern) {
            case 'straight':
                this.y += this.speed;
                break;
                
            case 'zigzag':
                this.y += this.speed;
                this.x = this.originalX + Math.sin(this.moveTime * 3) * 50;
                break;
                
            case 'boss':
                // 보스는 좌우로 움직이며 천천히 아래로
                this.y += this.speed * 0.3;
                this.x = this.originalX + Math.sin(this.moveTime * 0.5) * 100;
                break;
        }
    }
    
    updateShooting(deltaTime) {
        const currentTime = Date.now() / 1000;
        
        if (currentTime - this.lastFireTime >= this.fireRate) {
            this.lastFireTime = currentTime;
            this.shoot();
        }
    }
    
    shoot() {
        if (!this.canShoot) return;
        
        switch (this.type) {
            case 'shooter':
                // 단발 발사
                game.bulletManager.addBullet(createEnemyBullet(this.x, this.y + this.height/2, this.bulletSpeed));
                break;
                
            case 'heavy':
                // 3발 동시 발사
                game.bulletManager.addBullet(createSpreadBullet(this.x - 15, this.y + this.height/2, Math.PI/2, this.bulletSpeed));
                game.bulletManager.addBullet(createSpreadBullet(this.x, this.y + this.height/2, Math.PI/2, this.bulletSpeed));
                game.bulletManager.addBullet(createSpreadBullet(this.x + 15, this.y + this.height/2, Math.PI/2, this.bulletSpeed));
                break;
                
            case 'bomber':
                // 폭발탄 발사 (큰 발사체)
                game.bulletManager.addBullet(createExplosiveBullet(this.x, this.y + this.height/2, this.bulletSpeed));
                break;
                
            case 'fighter':
                // 연발 발사 (2발)
                game.bulletManager.addBullet(createEnemyBullet(this.x - 5, this.y + this.height/2, this.bulletSpeed));
                game.bulletManager.addBullet(createEnemyBullet(this.x + 5, this.y + this.height/2, this.bulletSpeed));
                break;
                
            case 'interceptor':
                // 유도 미사일
                game.bulletManager.addBullet(createHomingBullet(this.x, this.y + this.height/2, game.player.x, game.player.y, this.bulletSpeed));
                break;
                
            case 'destroyer':
                // 강력한 단발 발사
                game.bulletManager.addBullet(createPowerBullet(this.x, this.y + this.height/2, this.bulletSpeed));
                break;
                
            case 'boss':
            case 'battle_cruiser':
            case 'destroyer_boss':
            case 'mothership':
                // 보스별 고유한 공격 패턴
                this.bossAttack();
                break;
        }
    }
    
    bossAttack() {
        switch (this.bossType) {
            case 'battle_cruiser':
                // Battle Cruiser: 다양한 패턴
                const patterns = ['spread', 'homing', 'rapid'];
                const pattern = patterns[Math.floor(Math.random() * patterns.length)];
                
                switch (pattern) {
                    case 'spread':
                        // 7방향 발사
                        for (let i = -3; i <= 3; i++) {
                            const angle = Math.PI/2 + (i * Math.PI/12);
                            game.bulletManager.addBullet(createSpreadBullet(this.x, this.y + this.height/2, angle, this.bulletSpeed));
                        }
                        break;
                    case 'homing':
                        // 유도 미사일 2발
                        game.bulletManager.addBullet(createHomingBullet(this.x - 20, this.y + this.height/2, game.player.x, game.player.y, this.bulletSpeed));
                        game.bulletManager.addBullet(createHomingBullet(this.x + 20, this.y + this.height/2, game.player.x, game.player.y, this.bulletSpeed));
                        break;
                    case 'rapid':
                        // 연발 발사
                        for (let i = 0; i < 5; i++) {
                            setTimeout(() => {
                                game.bulletManager.addBullet(createEnemyBullet(this.x, this.y + this.height/2, this.bulletSpeed));
                            }, i * 150);
                        }
                        break;
                }
                break;
                
            case 'destroyer_boss':
                // Destroyer Boss: 강력한 단발 공격
                const attackTypes = ['power_shot', 'laser', 'explosive'];
                const attackType = attackTypes[Math.floor(Math.random() * attackTypes.length)];
                
                switch (attackType) {
                    case 'power_shot':
                        // 강력한 파워 발사체
                        game.bulletManager.addBullet(createPowerBullet(this.x, this.y + this.height/2, this.bulletSpeed));
                        break;
                    case 'laser':
                        // 레이저 발사체
                        game.bulletManager.addBullet(createLaserBullet(this.x, this.y + this.height/2, this.bulletSpeed));
                        break;
                    case 'explosive':
                        // 폭발탄
                        game.bulletManager.addBullet(createExplosiveBullet(this.x, this.y + this.height/2, this.bulletSpeed));
                        break;
                }
                break;
                
            case 'mothership':
                // Mothership: 최고급 공격 패턴
                const mothershipPatterns = ['mega_spread', 'homing_swarm', 'laser_beam', 'explosive_rain'];
                const mothershipPattern = mothershipPatterns[Math.floor(Math.random() * mothershipPatterns.length)];
                
                switch (mothershipPattern) {
                    case 'mega_spread':
                        // 9방향 메가 스프레드
                        for (let i = -4; i <= 4; i++) {
                            const angle = Math.PI/2 + (i * Math.PI/16);
                            game.bulletManager.addBullet(createSpreadBullet(this.x, this.y + this.height/2, angle, this.bulletSpeed));
                        }
                        break;
                    case 'homing_swarm':
                        // 유도 미사일 떼
                        for (let i = 0; i < 4; i++) {
                            setTimeout(() => {
                                game.bulletManager.addBullet(createHomingBullet(this.x + (i - 2) * 15, this.y + this.height/2, game.player.x, game.player.y, this.bulletSpeed));
                            }, i * 100);
                        }
                        break;
                    case 'laser_beam':
                        // 레이저 빔
                        game.bulletManager.addBullet(createLaserBullet(this.x - 30, this.y + this.height/2, this.bulletSpeed));
                        game.bulletManager.addBullet(createLaserBullet(this.x, this.y + this.height/2, this.bulletSpeed));
                        game.bulletManager.addBullet(createLaserBullet(this.x + 30, this.y + this.height/2, this.bulletSpeed));
                        break;
                    case 'explosive_rain':
                        // 폭발탄 비
                        for (let i = 0; i < 3; i++) {
                            setTimeout(() => {
                                game.bulletManager.addBullet(createExplosiveBullet(this.x + (i - 1) * 25, this.y + this.height/2, this.bulletSpeed));
                            }, i * 200);
                        }
                        break;
                }
                break;
                
            default:
                // 기본 보스 패턴
                const basicPatterns = ['spread', 'homing', 'rapid'];
                const basicPattern = basicPatterns[Math.floor(Math.random() * basicPatterns.length)];
                
                switch (basicPattern) {
                    case 'spread':
                        for (let i = -2; i <= 2; i++) {
                            const angle = Math.PI/2 + (i * Math.PI/8);
                            game.bulletManager.addBullet(createSpreadBullet(this.x, this.y + this.height/2, angle, this.bulletSpeed));
                        }
                        break;
                    case 'homing':
                        game.bulletManager.addBullet(createHomingBullet(this.x, this.y + this.height/2, game.player.x, game.player.y, this.bulletSpeed));
                        break;
                    case 'rapid':
                        for (let i = 0; i < 3; i++) {
                            setTimeout(() => {
                                game.bulletManager.addBullet(createEnemyBullet(this.x, this.y + this.height/2, this.bulletSpeed));
                            }, i * 200);
                        }
                        break;
                }
                break;
        }
    }
    
    draw(ctx) {
        if (!this.active) return;
        
        ctx.save();
        ctx.translate(this.x, this.y);
        
        // 적 비행기 타입별 현실적인 그리기
        this.drawRealisticAircraft(ctx);
        
        // 체력 게이지 표시 (체력 3 이상인 적과 모든 보스)
        if (this.health >= 3 || this.type === 'boss') {
            this.drawHealthBar(ctx);
        }
        
        // 보스 특별 효과
        if (this.type === 'boss') {
            // 보스 테두리
            ctx.strokeStyle = '#ff0000';
            ctx.lineWidth = 3;
            ctx.strokeRect(-this.width/2, -this.height/2, this.width, this.height);
        }
        
        ctx.restore();
    }
    
    drawRealisticAircraft(ctx) {
        switch (this.type) {
            case 'basic':
                this.drawZeroFighter(ctx);
                break;
            case 'shooter':
                this.drawBf109(ctx);
                break;
            case 'zigzag':
                this.drawZeroFighter(ctx);
                break;
            case 'heavy':
                this.drawStuka(ctx);
                break;
            case 'bomber':
                this.drawB29(ctx);
                break;
            case 'fighter':
                this.drawFw190(ctx);
                break;
            case 'interceptor':
                this.drawMe262(ctx);
                break;
            case 'destroyer':
                this.drawB24(ctx);
                break;
            case 'battle_cruiser':
            case 'destroyer_boss':
            case 'mothership':
                this.drawBossAircraft(ctx);
                break;
            default:
                this.drawBasicEnemy(ctx);
                break;
        }
    }
    
    drawZeroFighter(ctx) {
        // 제로센 스타일 (Basic, Zigzag)
        ctx.fillStyle = '#228B22';
        ctx.fillRect(-this.width/2, -this.height/2, this.width, this.height);
        
        // 날개
        ctx.fillStyle = '#006400';
        ctx.fillRect(-this.width/2 - 4, -this.height/2 + 2, 6, this.height - 4);
        ctx.fillRect(this.width/2 - 2, -this.height/2 + 2, 6, this.height - 4);
        
        // 프로펠러
        ctx.fillStyle = '#8B4513';
        const propAngle = this.animationFrame * 0.4;
        ctx.save();
        ctx.translate(0, -this.height/2 - 3);
        ctx.rotate(propAngle);
        ctx.fillRect(-1, -6, 2, 12);
        ctx.fillRect(-6, -1, 12, 2);
        ctx.restore();
        
        // 엔진 불꽃
        if (Math.floor(this.animationFrame) % 2 === 0) {
            ctx.fillStyle = '#FF4500';
            ctx.fillRect(-this.width/2 + 4, this.height/2 - 2, this.width - 8, 3);
        }
    }
    
    drawBf109(ctx) {
        // 메서슈미트 Bf-109 스타일 (Shooter)
        ctx.fillStyle = '#708090';
        ctx.fillRect(-this.width/2, -this.height/2, this.width, this.height);
        
        // 날개
        ctx.fillStyle = '#556B2F';
        ctx.fillRect(-this.width/2 - 5, -this.height/2 + 3, 8, this.height - 6);
        ctx.fillRect(this.width/2 - 3, -this.height/2 + 3, 8, this.height - 6);
        
        // 프로펠러
        ctx.fillStyle = '#8B4513';
        const propAngle = this.animationFrame * 0.5;
        ctx.save();
        ctx.translate(0, -this.height/2 - 4);
        ctx.rotate(propAngle);
        ctx.fillRect(-1, -7, 2, 14);
        ctx.fillRect(-7, -1, 14, 2);
        ctx.restore();
        
        // 엔진 불꽃
        if (Math.floor(this.animationFrame) % 2 === 0) {
            ctx.fillStyle = '#FF6347';
            ctx.fillRect(-this.width/2 + 5, this.height/2 - 3, this.width - 10, 4);
        }
    }
    
    drawStuka(ctx) {
        // Ju-87 슈투카 스타일 (Heavy)
        ctx.fillStyle = '#696969';
        ctx.fillRect(-this.width/2, -this.height/2, this.width, this.height);
        
        // 넓은 날개
        ctx.fillStyle = '#2F4F4F';
        ctx.fillRect(-this.width/2 - 6, -this.height/2 + 2, 10, this.height - 4);
        ctx.fillRect(this.width/2 - 4, -this.height/2 + 2, 10, this.height - 4);
        
        // 프로펠러
        ctx.fillStyle = '#8B4513';
        const propAngle = this.animationFrame * 0.3;
        ctx.save();
        ctx.translate(0, -this.height/2 - 5);
        ctx.rotate(propAngle);
        ctx.fillRect(-1, -8, 2, 16);
        ctx.fillRect(-8, -1, 16, 2);
        ctx.restore();
        
        // 엔진 불꽃
        if (Math.floor(this.animationFrame) % 2 === 0) {
            ctx.fillStyle = '#FF4500';
            ctx.fillRect(-this.width/2 + 6, this.height/2 - 4, this.width - 12, 5);
        }
    }
    
    drawB29(ctx) {
        // B-29 스타일 (Bomber)
        ctx.fillStyle = '#E6E6E6';
        ctx.fillRect(-this.width/2, -this.height/2, this.width, this.height);
        
        // 넓은 날개
        ctx.fillStyle = '#D0D0D0';
        ctx.fillRect(-this.width/2 - 8, -this.height/2 + 2, 12, this.height - 4);
        ctx.fillRect(this.width/2 - 4, -this.height/2 + 2, 12, this.height - 4);
        
        // 4개 엔진
        ctx.fillStyle = '#8B4513';
        const propAngle = this.animationFrame * 0.2;
        
        // 왼쪽 엔진들
        ctx.save();
        ctx.translate(-this.width/2 - 4, -this.height/2 + 4);
        ctx.rotate(propAngle);
        ctx.fillRect(-1, -5, 2, 10);
        ctx.fillRect(-5, -1, 10, 2);
        ctx.restore();
        
        ctx.save();
        ctx.translate(-this.width/2 - 4, this.height/2 - 4);
        ctx.rotate(propAngle);
        ctx.fillRect(-1, -5, 2, 10);
        ctx.fillRect(-5, -1, 10, 2);
        ctx.restore();
        
        // 오른쪽 엔진들
        ctx.save();
        ctx.translate(this.width/2 + 4, -this.height/2 + 4);
        ctx.rotate(propAngle);
        ctx.fillRect(-1, -5, 2, 10);
        ctx.fillRect(-5, -1, 10, 2);
        ctx.restore();
        
        ctx.save();
        ctx.translate(this.width/2 + 4, this.height/2 - 4);
        ctx.rotate(propAngle);
        ctx.fillRect(-1, -5, 2, 10);
        ctx.fillRect(-5, -1, 10, 2);
        ctx.restore();
        
        // 엔진 불꽃
        if (Math.floor(this.animationFrame) % 2 === 0) {
            ctx.fillStyle = '#FF4500';
            ctx.fillRect(-this.width/2 - 6, -this.height/2 + 2, 4, 5);
            ctx.fillRect(-this.width/2 - 6, this.height/2 - 7, 4, 5);
            ctx.fillRect(this.width/2 + 2, -this.height/2 + 2, 4, 5);
            ctx.fillRect(this.width/2 + 2, this.height/2 - 7, 4, 5);
        }
    }
    
    drawFw190(ctx) {
        // Fw-190 스타일 (Fighter)
        ctx.fillStyle = '#708090';
        ctx.fillRect(-this.width/2, -this.height/2, this.width, this.height);
        
        // 날개
        ctx.fillStyle = '#556B2F';
        ctx.fillRect(-this.width/2 - 4, -this.height/2 + 3, 6, this.height - 6);
        ctx.fillRect(this.width/2 - 2, -this.height/2 + 3, 6, this.height - 6);
        
        // 프로펠러
        ctx.fillStyle = '#8B4513';
        const propAngle = this.animationFrame * 0.6;
        ctx.save();
        ctx.translate(0, -this.height/2 - 3);
        ctx.rotate(propAngle);
        ctx.fillRect(-1, -6, 2, 12);
        ctx.fillRect(-6, -1, 12, 2);
        ctx.restore();
        
        // 엔진 불꽃
        if (Math.floor(this.animationFrame) % 2 === 0) {
            ctx.fillStyle = '#FF6347';
            ctx.fillRect(-this.width/2 + 4, this.height/2 - 2, this.width - 8, 3);
        }
    }
    
    drawMe262(ctx) {
        // Me-262 제트 전투기 스타일 (Interceptor)
        ctx.fillStyle = '#708090';
        ctx.fillRect(-this.width/2, -this.height/2, this.width, this.height);
        
        // 제트 엔진 (날개에 장착)
        ctx.fillStyle = '#2F4F4F';
        ctx.fillRect(-this.width/2 - 3, -this.height/2 + 2, 6, this.height - 4);
        ctx.fillRect(this.width/2 - 3, -this.height/2 + 2, 6, this.height - 4);
        
        // 제트 불꽃
        if (Math.floor(this.animationFrame) % 2 === 0) {
            ctx.fillStyle = '#FF6347';
            ctx.fillRect(-this.width/2 - 5, -this.height/2 + 3, 4, this.height - 6);
            ctx.fillRect(this.width/2 + 1, -this.height/2 + 3, 4, this.height - 6);
        }
    }
    
    drawB24(ctx) {
        // B-24 리버레이터 스타일 (Destroyer)
        ctx.fillStyle = '#E6E6E6';
        ctx.fillRect(-this.width/2, -this.height/2, this.width, this.height);
        
        // 넓은 날개
        ctx.fillStyle = '#D0D0D0';
        ctx.fillRect(-this.width/2 - 10, -this.height/2 + 2, 14, this.height - 4);
        ctx.fillRect(this.width/2 - 4, -this.height/2 + 2, 14, this.height - 4);
        
        // 4개 엔진
        ctx.fillStyle = '#8B4513';
        const propAngle = this.animationFrame * 0.25;
        
        // 엔진들
        ctx.save();
        ctx.translate(-this.width/2 - 6, -this.height/2 + 4);
        ctx.rotate(propAngle);
        ctx.fillRect(-1, -6, 2, 12);
        ctx.fillRect(-6, -1, 12, 2);
        ctx.restore();
        
        ctx.save();
        ctx.translate(-this.width/2 - 6, this.height/2 - 4);
        ctx.rotate(propAngle);
        ctx.fillRect(-1, -6, 2, 12);
        ctx.fillRect(-6, -1, 12, 2);
        ctx.restore();
        
        ctx.save();
        ctx.translate(this.width/2 + 6, -this.height/2 + 4);
        ctx.rotate(propAngle);
        ctx.fillRect(-1, -6, 2, 12);
        ctx.fillRect(-6, -1, 12, 2);
        ctx.restore();
        
        ctx.save();
        ctx.translate(this.width/2 + 6, this.height/2 - 4);
        ctx.rotate(propAngle);
        ctx.fillRect(-1, -6, 2, 12);
        ctx.fillRect(-6, -1, 12, 2);
        ctx.restore();
        
        // 엔진 불꽃
        if (Math.floor(this.animationFrame) % 2 === 0) {
            ctx.fillStyle = '#FF4500';
            ctx.fillRect(-this.width/2 - 8, -this.height/2 + 2, 4, 6);
            ctx.fillRect(-this.width/2 - 8, this.height/2 - 8, 4, 6);
            ctx.fillRect(this.width/2 + 4, -this.height/2 + 2, 4, 6);
            ctx.fillRect(this.width/2 + 4, this.height/2 - 8, 4, 6);
        }
    }
    
    drawBossAircraft(ctx) {
        // 보스 비행기 (대형)
        ctx.fillStyle = '#8B0000';
        ctx.fillRect(-this.width/2, -this.height/2, this.width, this.height);
        
        // 보스 하이라이트
        ctx.fillStyle = '#DC143C';
        ctx.fillRect(-this.width/2 + 4, -this.height/2 + 4, this.width - 8, this.height - 8);
        
        // 넓은 날개
        ctx.fillStyle = '#B22222';
        ctx.fillRect(-this.width/2 - 15, -this.height/2 + 3, 20, this.height - 6);
        ctx.fillRect(this.width/2 - 5, -this.height/2 + 3, 20, this.height - 6);
        
        // 다중 엔진
        ctx.fillStyle = '#8B4513';
        const propAngle = this.animationFrame * 0.1;
        
        for (let i = 0; i < 6; i++) {
            ctx.save();
            const offsetX = (i - 2.5) * 8;
            ctx.translate(offsetX, -this.height/2 - 8);
            ctx.rotate(propAngle);
            ctx.fillRect(-1, -10, 2, 20);
            ctx.fillRect(-10, -1, 20, 2);
            ctx.restore();
        }
        
        // 보스 엔진 불꽃
        if (Math.floor(this.animationFrame) % 2 === 0) {
            ctx.fillStyle = '#FF4500';
            for (let i = 0; i < 6; i++) {
                const offsetX = (i - 2.5) * 8;
                ctx.fillRect(offsetX - 2, this.height/2 - 2, 4, 8);
            }
        }
    }
    
    drawBasicEnemy(ctx) {
        // 기본 적 비행기
        ctx.fillStyle = this.color;
        ctx.fillRect(-this.width/2, -this.height/2, this.width, this.height);
        
        // 엔진 불꽃 효과
        if (Math.floor(this.animationFrame) % 2 === 0) {
            ctx.fillStyle = '#ffaa00';
            ctx.fillRect(-this.width/2 + 8, this.height/2 - 3, this.width - 16, 4);
        }
    }
    
    drawHealthBar(ctx) {
        const barWidth = this.width;
        const barHeight = 4;
        const healthPercent = this.health / this.maxHealth;
        
        // 배경
        ctx.fillStyle = '#333333';
        ctx.fillRect(-barWidth/2, -this.height/2 - 10, barWidth, barHeight);
        
        // 체력바
        if (healthPercent > 0.6) {
            ctx.fillStyle = '#00ff00';
        } else if (healthPercent > 0.3) {
            ctx.fillStyle = '#ffff00';
        } else {
            ctx.fillStyle = '#ff0000';
        }
        ctx.fillRect(-barWidth/2, -this.height/2 - 10, barWidth * healthPercent, barHeight);
        
        // 테두리
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1;
        ctx.strokeRect(-barWidth/2, -this.height/2 - 10, barWidth, barHeight);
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
        this.health -= damage;
        
        if (this.health <= 0) {
            this.destroy();
            return true; // 파괴됨
        }
        
        return false; // 아직 살아있음
    }
    
    destroy() {
        this.active = false;
        
        // 폭발 효과 생성
        const explosion = createExplosion(this.x, this.y, this.color);
        game.particles = game.particles.concat(explosion);
        
        // 점수 텍스트 효과
        const scoreText = createScoreText(this.x, this.y, this.score);
        game.scoreTexts.push(scoreText);
        
        // 보스 처치 시 특별한 보상
        if (this.type === 'boss') {
            // 보스 처치 시 업그레이드 확률 증가 (50%)
            if (Math.random() < 0.5) {
                game.player.upgradeBullet();
            }
            
            // 보스 처치 시 체력 회복 아이템 확률 증가 (30%)
            if (Math.random() < 0.3) {
                game.powerUpManager.spawnHealthItem(this.x, this.y);
            }
            
            // 보스 처치 시 파워업 확률 증가 (40%)
            if (Math.random() < 0.4) {
                game.powerUpManager.spawnRandomPowerUp(this.x, this.y);
            }
        } else {
            // 일반 적 처치 시 기본 보상
            // 발사체 업그레이드 확률 (15%)
            if (Math.random() < 0.15) {
                game.player.upgradeBullet();
            }
            
            // 체력 회복 아이템 생성 확률 (10%)
            game.powerUpManager.spawnHealthItem(this.x, this.y);
            
            // 파워업 생성 확률
            game.powerUpManager.spawnRandomPowerUp(this.x, this.y);
        }
        
        // 점수 추가
        game.player.addScore(this.score);
    }
}

// 적 매니저 클래스
class EnemyManager {
    constructor() {
        this.enemies = [];
        this.maxEnemies = 50;
        this.spawnRate = 0.02; // 2% 확률로 생성
        this.spawnTimer = 0;
        this.waveNumber = 1;
        this.enemiesInWave = 10;
        this.enemiesSpawned = 0;
        this.waveActive = false;
        this.isBossRound = false;
        this.bossSpawned = false;
        this.bossRoundAnnounced = false;
    }
    
    startWave() {
        this.waveActive = true;
        this.enemiesSpawned = 0;
        this.bossSpawned = false;
        this.bossRoundAnnounced = false;
        
        // 3의 배수 라운드인지 확인
        this.isBossRound = (this.waveNumber % 3 === 0);
        
        if (this.isBossRound) {
            this.enemiesInWave = 1; // 보스 라운드는 보스 1마리만
            this.announceBossRound();
        } else {
            this.enemiesInWave = 10 + (this.waveNumber - 1) * 5;
        }
    }
    
    announceBossRound() {
        if (!this.bossRoundAnnounced) {
            this.bossRoundAnnounced = true;
            console.log(`BOSS ROUND ${this.waveNumber}!`);
            
            // 보스 라운드 알림 텍스트 생성
            const bossText = createScoreText(canvas.width / 2, canvas.height / 2, 'BOSS ROUND!');
            bossText.color = '#ff0000';
            bossText.life = 3.0; // 3초간 표시
            bossText.decay = 0.01;
            bossText.vy = 0; // 움직이지 않음
            game.scoreTexts.push(bossText);
        }
    }
    
    update(deltaTime) {
        // 웨이브 관리
        if (this.waveActive) {
            this.spawnTimer += deltaTime;
            
            // 적 생성
            if (this.enemiesSpawned < this.enemiesInWave && this.spawnTimer >= 1.0) {
                if (this.isBossRound && !this.bossSpawned) {
                    this.spawnBoss();
                    this.bossSpawned = true;
                } else if (!this.isBossRound) {
                    this.spawnEnemy();
                }
                this.spawnTimer = 0;
            }
            
            // 웨이브 완료 체크
            if (this.enemiesSpawned >= this.enemiesInWave && this.enemies.length === 0) {
                this.waveComplete();
            }
        }
        
        // 활성 적들 업데이트
        this.enemies = this.enemies.filter(enemy => {
            enemy.update(deltaTime);
            return enemy.active;
        });
    }
    
    spawnEnemy() {
        if (this.enemies.length >= this.maxEnemies) return;
        
        const x = randomInt(50, canvas.width - 50);
        const y = -50;
        
        // 웨이브에 따른 적 타입 결정
        let enemyType = 'basic';
        const rand = Math.random();
        
        if (this.waveNumber >= 2 && rand < 0.3) {
            enemyType = 'shooter';
        } else if (this.waveNumber >= 3 && rand < 0.2) {
            enemyType = 'zigzag';
        } else if (this.waveNumber >= 4 && rand < 0.1) {
            enemyType = 'heavy';
        } else if (this.waveNumber >= 5 && rand < 0.15) {
            enemyType = 'bomber';
        } else if (this.waveNumber >= 6 && rand < 0.2) {
            enemyType = 'fighter';
        } else if (this.waveNumber >= 7 && rand < 0.15) {
            enemyType = 'interceptor';
        } else if (this.waveNumber >= 8 && rand < 0.1) {
            enemyType = 'destroyer';
        }
        
        this.enemies.push(new Enemy(x, y, enemyType));
        this.enemiesSpawned++;
    }
    
    spawnBoss() {
        if (this.enemies.length >= this.maxEnemies) return;
        
        const x = canvas.width / 2; // 화면 중앙
        const y = -100;
        
        // 웨이브에 따른 보스 타입 결정
        let bossType = 'boss';
        if (this.waveNumber >= 9) {
            bossType = 'mothership';
        } else if (this.waveNumber >= 6) {
            bossType = 'destroyer_boss';
        } else if (this.waveNumber >= 3) {
            bossType = 'battle_cruiser';
        }
        
        // 보스 생성
        const boss = new Enemy(x, y, bossType);
        this.enemies.push(boss);
        this.enemiesSpawned++;
    }
    
    waveComplete() {
        this.waveActive = false;
        this.waveNumber++;
        
        if (this.isBossRound) {
            console.log(`Boss Round ${this.waveNumber - 1} Complete! Starting Wave ${this.waveNumber}`);
        } else {
            console.log(`Wave ${this.waveNumber - 1} Complete! Starting Wave ${this.waveNumber}`);
        }
        
        // 배경 변경 (3라운드마다)
        if (this.waveNumber % 3 === 0) {
            game.changeBackground();
        }
        
        // 다음 웨이브 시작 (3초 후)
        setTimeout(() => {
            this.startWave();
        }, 3000);
    }
    
    draw(ctx) {
        this.enemies.forEach(enemy => enemy.draw(ctx));
    }
    
    getEnemies() {
        return this.enemies;
    }
    
    clear() {
        this.enemies = [];
        this.waveActive = false;
        this.enemiesSpawned = 0;
        this.isBossRound = false;
        this.bossSpawned = false;
        this.bossRoundAnnounced = false;
    }
    
    reset() {
        this.clear();
        this.waveNumber = 1;
        this.enemiesInWave = 10;
    }
}
