// 발사체 클래스

class Bullet {
    constructor(x, y, vx, vy, color = '#ffff00', damage = 1, owner = 'player', upgradeLevel = 0) {
        this.x = x;
        this.y = y;
        this.vx = vx;
        this.vy = vy;
        this.upgradeLevel = upgradeLevel; // 0: 기본, 1: 강화, 2: 최강화
        this.owner = owner; // 'player' 또는 'enemy'
        this.active = true;
        
        // 업그레이드 레벨에 따른 특성 설정
        this.setupBulletProperties();
    }
    
    setupBulletProperties() {
        switch (this.upgradeLevel) {
            case 0: // 기본
                this.width = 4;
                this.height = 10;
                this.damage = 1;
                this.color = '#ffff00';
                this.speed = 1.0;
                this.trailLength = 0;
                this.particleCount = 0;
                break;
            case 1: // 강화
                this.width = 6;
                this.height = 12;
                this.damage = 2;
                this.color = '#ffaa00';
                this.speed = 1.2;
                this.trailLength = 2;
                this.particleCount = 0;
                break;
            case 2: // 고급
                this.width = 8;
                this.height = 15;
                this.damage = 3;
                this.color = '#ff6600';
                this.speed = 1.5;
                this.trailLength = 4;
                this.particleCount = 2;
                break;
            case 3: // 최강화
                this.width = 10;
                this.height = 18;
                this.damage = 4;
                this.color = '#ff3300';
                this.speed = 1.8;
                this.trailLength = 6;
                this.particleCount = 4;
                break;
            case 4: // 궁극
                this.width = 12;
                this.height = 22;
                this.damage = 5;
                this.color = '#ff0066';
                this.speed = 2.0;
                this.trailLength = 8;
                this.particleCount = 6;
                break;
        }
        
        // 속도 적용
        this.vx *= this.speed;
        this.vy *= this.speed;
        
        // 트레일 초기화
        this.trail = [];
        this.maxTrailLength = this.trailLength;
    }
    
    update() {
        // 특수 패턴 업데이트
        if (this.curved) {
            this.updateCurvedMovement();
        } else if (this.spiral) {
            this.updateSpiralMovement();
        } else {
            // 기본 직선 이동
            this.x += this.vx;
            this.y += this.vy;
        }
        
        // 트레일 업데이트
        if (this.trailLength > 0) {
            this.trail.push({ x: this.x, y: this.y, life: 1.0 });
            if (this.trail.length > this.maxTrailLength) {
                this.trail.shift();
            }
            
            // 트레일 생명 감소
            this.trail.forEach(point => {
                point.life -= 0.1;
            });
            this.trail = this.trail.filter(point => point.life > 0);
        }
        
        // 화면 밖으로 나가면 비활성화
        if (this.y < -this.height || this.y > canvas.height + this.height ||
            this.x < -this.width || this.x > canvas.width + this.width) {
            this.active = false;
        }
    }
    
    updateCurvedMovement() {
        // 곡선 이동 패턴
        if (!this.curveTime) this.curveTime = 0;
        this.curveTime += 0.1;
        
        // 기본 전진 속도
        this.y += this.originalVy;
        
        // 곡선 효과 (사인파 패턴)
        const curveOffset = Math.sin(this.curveTime * 3) * this.curveIntensity * 2;
        this.x += curveOffset;
        
        // 곡선 방향으로 약간의 수평 속도 추가
        this.vx = curveOffset * 0.5;
    }
    
    updateSpiralMovement() {
        // 나선 이동 패턴
        if (!this.spiralTime) this.spiralTime = 0;
        this.spiralTime += 0.1;
        
        // 기본 전진 속도
        this.y += this.originalVy;
        
        // 나선 효과 (원형 패턴)
        const spiralRadius = Math.abs(this.spiralIntensity) * 15;
        const spiralAngle = this.spiralTime * 4; // 회전 속도
        
        const spiralOffsetX = Math.cos(spiralAngle) * spiralRadius * 0.1;
        const spiralOffsetY = Math.sin(spiralAngle) * spiralRadius * 0.05; // 수직 나선은 약하게
        
        this.x += spiralOffsetX;
        this.y += spiralOffsetY;
        
        // 나선 방향으로 속도 업데이트
        this.vx = spiralOffsetX * 2;
    }
    
    draw(ctx) {
        if (!this.active) return;
        
        ctx.save();
        
        // 발사체 모양 그리기
        if (this.owner === 'player') {
            // 플레이어 발사체 - 업그레이드 레벨에 따른 모양
            this.drawPlayerBullet(ctx);
        } else {
            // 적 발사체 - 타입별 특수 효과
            this.drawEnemyBullet(ctx);
        }
        
        ctx.restore();
    }
    
    drawPlayerBullet(ctx) {
        // 트레일 그리기
        if (this.trail.length > 0) {
            ctx.strokeStyle = this.color;
            ctx.lineWidth = 2;
            ctx.globalAlpha = 0.3;
            ctx.beginPath();
            ctx.moveTo(this.trail[0].x, this.trail[0].y);
            for (let i = 1; i < this.trail.length; i++) {
                ctx.globalAlpha = this.trail[i].life * 0.3;
                ctx.lineTo(this.trail[i].x, this.trail[i].y);
            }
            ctx.stroke();
            ctx.globalAlpha = 1.0;
        }
        
        // 발사체 타입별 그리기
        if (this.curved) {
            this.drawCurvedPiercingBullet(ctx);
        } else if (this.spiral) {
            this.drawSpiralExplosiveBullet(ctx);
        } else if (this.piercing) {
            this.drawPiercingBullet(ctx);
        } else if (this.explosive && this.owner === 'player') {
            this.drawPlayerExplosiveBullet(ctx);
        } else {
            this.drawNormalPlayerBullet(ctx);
        }
    }
    
    drawNormalPlayerBullet(ctx) {
        // 메인 발사체
        ctx.fillStyle = this.color;
        ctx.fillRect(this.x - this.width/2, this.y, this.width, this.height);
        
        // 업그레이드 레벨에 따른 추가 효과
        if (this.upgradeLevel >= 1) {
            // 강화 이상: 발사체 테두리
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 1;
            ctx.strokeRect(this.x - this.width/2, this.y, this.width, this.height);
        }
        
        if (this.upgradeLevel >= 2) {
            // 고급 이상: 발사체 주변 글로우 효과
            ctx.shadowColor = this.color;
            ctx.shadowBlur = 8;
            ctx.fillRect(this.x - this.width/2, this.y, this.width, this.height);
            ctx.shadowBlur = 0;
        }
        
        if (this.upgradeLevel >= 3) {
            // 최강화 이상: 강화된 글로우 효과
            ctx.shadowColor = this.color;
            ctx.shadowBlur = 15;
            ctx.fillRect(this.x - this.width/2, this.y, this.width, this.height);
            ctx.shadowBlur = 0;
        }
        
        if (this.upgradeLevel >= 4) {
            // 궁극: 최대 글로우 효과
            ctx.shadowColor = this.color;
            ctx.shadowBlur = 25;
            ctx.fillRect(this.x - this.width/2, this.y, this.width, this.height);
            ctx.shadowBlur = 0;
            
            // 궁극 단계 특별 효과: 회전하는 파티클
            ctx.save();
            ctx.translate(this.x, this.y);
            ctx.rotate(Date.now() * 0.01);
            ctx.fillStyle = '#ffffff';
            for (let i = 0; i < 4; i++) {
                const angle = (Math.PI * 2 * i) / 4;
                const px = Math.cos(angle) * (this.width / 2 + 5);
                const py = Math.sin(angle) * (this.width / 2 + 5);
                ctx.fillRect(px - 1, py - 1, 2, 2);
            }
            ctx.restore();
        }
        
        // 발사체 꼬리 효과
        const tailColors = ['#ffaa00', '#ff8800', '#ff6600', '#ff4400', '#ff2200'];
        ctx.fillStyle = tailColors[Math.min(this.upgradeLevel, tailColors.length - 1)];
        ctx.fillRect(this.x - this.width/2, this.y + this.height, this.width, 3);
        
        // 고급 이상 시 추가 꼬리 효과
        if (this.upgradeLevel >= 2) {
            ctx.fillStyle = '#ff4400';
            ctx.fillRect(this.x - this.width/2, this.y + this.height + 3, this.width, 2);
        }
        
        // 최강화 이상 시 더 긴 꼬리
        if (this.upgradeLevel >= 3) {
            ctx.fillStyle = '#ff2200';
            ctx.fillRect(this.x - this.width/2, this.y + this.height + 5, this.width, 2);
        }
        
        // 궁극 시 최대 꼬리
        if (this.upgradeLevel >= 4) {
            ctx.fillStyle = '#ff0000';
            ctx.fillRect(this.x - this.width/2, this.y + this.height + 7, this.width, 2);
        }
    }
    
    drawPiercingBullet(ctx) {
        // 관통 발사체 - 긴 빨간색 발사체
        ctx.fillStyle = this.color;
        ctx.fillRect(this.x - this.width/2, this.y, this.width, this.height + 5);
        
        // 관통 효과
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.strokeRect(this.x - this.width/2, this.y, this.width, this.height + 5);
        
        // 글로우 효과
        ctx.shadowColor = this.color;
        ctx.shadowBlur = 8;
        ctx.fillRect(this.x - this.width/2, this.y, this.width, this.height + 5);
        ctx.shadowBlur = 0;
        
        // 꼬리 효과
        ctx.fillStyle = '#ffaa00';
        ctx.fillRect(this.x - this.width/2, this.y + this.height + 5, this.width, 4);
    }
    
    drawPlayerExplosiveBullet(ctx) {
        // 플레이어 폭발 발사체 - 큰 녹색 발사체
        ctx.fillStyle = this.color;
        ctx.fillRect(this.x - this.width/2, this.y, this.width, this.height);
        
        // 폭발 효과
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.strokeRect(this.x - this.width/2, this.y, this.width, this.height);
        
        // 글로우 효과
        ctx.shadowColor = this.color;
        ctx.shadowBlur = 10;
        ctx.fillRect(this.x - this.width/2, this.y, this.width, this.height);
        ctx.shadowBlur = 0;
        
        // 꼬리 효과
        ctx.fillStyle = '#00aa00';
        ctx.fillRect(this.x - this.width/2, this.y + this.height, this.width, 5);
    }
    
    drawCurvedPiercingBullet(ctx) {
        // 곡선 관통 발사체 - 주황색, 곡선 트레일
        ctx.fillStyle = this.color;
        ctx.fillRect(this.x - this.width/2, this.y, this.width, this.height + 5);
        
        // 곡선 효과
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.strokeRect(this.x - this.width/2, this.y, this.width, this.height + 5);
        
        // 곡선 글로우 효과
        ctx.shadowColor = this.color;
        ctx.shadowBlur = 8;
        ctx.fillRect(this.x - this.width/2, this.y, this.width, this.height + 5);
        ctx.shadowBlur = 0;
        
        // 곡선 꼬리 효과
        ctx.fillStyle = '#ffaa00';
        ctx.fillRect(this.x - this.width/2, this.y + this.height + 5, this.width, 4);
        
        // 곡선 트레일 효과 (더 화려하게)
        if (this.trail.length > 1) {
            ctx.strokeStyle = this.color;
            ctx.lineWidth = 3;
            ctx.globalAlpha = 0.6;
            ctx.beginPath();
            ctx.moveTo(this.trail[0].x, this.trail[0].y);
            for (let i = 1; i < this.trail.length; i++) {
                ctx.globalAlpha = this.trail[i].life * 0.6;
                ctx.lineTo(this.trail[i].x, this.trail[i].y);
            }
            ctx.stroke();
            ctx.globalAlpha = 1.0;
        }
    }
    
    drawSpiralExplosiveBullet(ctx) {
        // 나선 폭발 발사체 - 녹색, 나선 트레일
        ctx.fillStyle = this.color;
        ctx.fillRect(this.x - this.width/2, this.y, this.width, this.height);
        
        // 나선 효과
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.strokeRect(this.x - this.width/2, this.y, this.width, this.height);
        
        // 나선 글로우 효과
        ctx.shadowColor = this.color;
        ctx.shadowBlur = 10;
        ctx.fillRect(this.x - this.width/2, this.y, this.width, this.height);
        ctx.shadowBlur = 0;
        
        // 나선 꼬리 효과
        ctx.fillStyle = '#00aa00';
        ctx.fillRect(this.x - this.width/2, this.y + this.height, this.width, 5);
        
        // 나선 트레일 효과 (나선 모양)
        if (this.trail.length > 1) {
            ctx.strokeStyle = this.color;
            ctx.lineWidth = 4;
            ctx.globalAlpha = 0.7;
            ctx.beginPath();
            ctx.moveTo(this.trail[0].x, this.trail[0].y);
            for (let i = 1; i < this.trail.length; i++) {
                ctx.globalAlpha = this.trail[i].life * 0.7;
                ctx.lineTo(this.trail[i].x, this.trail[i].y);
            }
            ctx.stroke();
            ctx.globalAlpha = 1.0;
        }
        
        // 나선 회전 효과 (작은 원들)
        if (this.spiralTime) {
            ctx.fillStyle = '#ffffff';
            ctx.globalAlpha = 0.5;
            for (let i = 0; i < 3; i++) {
                const angle = (this.spiralTime * 4 + i * Math.PI * 2 / 3) % (Math.PI * 2);
                const radius = 8;
                const offsetX = Math.cos(angle) * radius;
                const offsetY = Math.sin(angle) * radius;
                ctx.beginPath();
                ctx.arc(this.x + offsetX, this.y + offsetY, 2, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.globalAlpha = 1.0;
        }
    }
    
    drawEnemyBullet(ctx) {
        if (this.explosive) {
            // 폭발탄 - 큰 주황색 발사체
            ctx.fillStyle = this.color;
            ctx.fillRect(this.x - this.width/2, this.y, this.width, this.height);
            
            // 폭발 효과
            ctx.strokeStyle = '#ffaa00';
            ctx.lineWidth = 2;
            ctx.strokeRect(this.x - this.width/2, this.y, this.width, this.height);
            
            // 꼬리 효과
            ctx.fillStyle = '#ffaa00';
            ctx.fillRect(this.x - this.width/2, this.y + this.height, this.width, 4);
        } else if (this.power) {
            // 파워 발사체 - 강력한 빨간색 발사체
            ctx.fillStyle = this.color;
            ctx.fillRect(this.x - this.width/2, this.y, this.width, this.height);
            
            // 파워 효과
            ctx.shadowColor = this.color;
            ctx.shadowBlur = 8;
            ctx.fillRect(this.x - this.width/2, this.y, this.width, this.height);
            ctx.shadowBlur = 0;
            
            // 꼬리 효과
            ctx.fillStyle = '#ff0000';
            ctx.fillRect(this.x - this.width/2, this.y + this.height, this.width, 5);
        } else if (this.laser) {
            // 레이저 - 긴 청록색 발사체
            ctx.fillStyle = this.color;
            ctx.fillRect(this.x - this.width/2, this.y, this.width, this.height);
            
            // 레이저 효과
            ctx.shadowColor = this.color;
            ctx.shadowBlur = 5;
            ctx.fillRect(this.x - this.width/2, this.y, this.width, this.height);
            ctx.shadowBlur = 0;
            
            // 꼬리 효과
            ctx.fillStyle = '#00aaaa';
            ctx.fillRect(this.x - this.width/2, this.y + this.height, this.width, 3);
        } else {
            // 일반 적 발사체 - 빨간색 미사일
            ctx.fillStyle = this.color;
            ctx.fillRect(this.x - this.width/2, this.y, this.width, this.height);
            
            // 발사체 꼬리 효과
            ctx.fillStyle = '#ff0000';
            ctx.fillRect(this.x - this.width/2, this.y + this.height, this.width, 3);
        }
    }
    
    getBounds() {
        return {
            x: this.x - this.width/2,
            y: this.y,
            width: this.width,
            height: this.height
        };
    }
}

// 발사체 매니저 클래스
class BulletManager {
    constructor() {
        this.bullets = [];
        this.maxBullets = 200;
    }
    
    addBullet(bullet) {
        if (this.bullets.length < this.maxBullets) {
            this.bullets.push(bullet);
        }
    }
    
    update() {
        // 활성 발사체만 업데이트
        this.bullets = this.bullets.filter(bullet => {
            bullet.update();
            return bullet.active;
        });
    }
    
    draw(ctx) {
        this.bullets.forEach(bullet => bullet.draw(ctx));
    }
    
    getBullets() {
        return this.bullets;
    }
    
    clear() {
        this.bullets = [];
    }
    
    // 특정 소유자의 발사체만 반환
    getBulletsByOwner(owner) {
        return this.bullets.filter(bullet => bullet.owner === owner);
    }
    
    // 충돌 가능한 발사체들 반환 (특정 소유자 제외)
    getCollidableBullets(excludeOwner) {
        return this.bullets.filter(bullet => bullet.owner !== excludeOwner);
    }
}

// 발사체 생성 헬퍼 함수들
function createPlayerBullet(x, y, speed = 8, upgradeLevel = 0) {
    return new Bullet(x, y, 0, -speed, '#ffff00', 1, 'player', upgradeLevel);
}

function createEnemyBullet(x, y, speed = 4) {
    return new Bullet(x, y, 0, speed, '#ff0000', 1, 'enemy');
}

function createSpreadBullet(x, y, angle, speed = 6) {
    const vx = Math.cos(angle) * speed;
    const vy = Math.sin(angle) * speed;
    return new Bullet(x, y, vx, vy, '#ff0000', 1, 'enemy');
}

function createHomingBullet(x, y, targetX, targetY, speed = 3) {
    const angle = Math.atan2(targetY - y, targetX - x);
    const vx = Math.cos(angle) * speed;
    const vy = Math.sin(angle) * speed;
    return new Bullet(x, y, vx, vy, '#ff6600', 1, 'enemy');
}

// 새로운 발사체 타입들
function createExplosiveBullet(x, y, speed = 2) {
    const bullet = new Bullet(x, y, 0, speed, '#ff8800', 2, 'enemy');
    bullet.width = 8;
    bullet.height = 12;
    bullet.explosive = true;
    return bullet;
}

function createPowerBullet(x, y, speed = 4) {
    const bullet = new Bullet(x, y, 0, speed, '#ff3300', 3, 'enemy');
    bullet.width = 6;
    bullet.height = 15;
    bullet.power = true;
    return bullet;
}

function createLaserBullet(x, y, speed = 6) {
    const bullet = new Bullet(x, y, 0, speed, '#00ffff', 2, 'enemy');
    bullet.width = 3;
    bullet.height = 20;
    bullet.laser = true;
    return bullet;
}

// 플레이어 전용 발사체 타입들
function createPiercingBullet(x, y, speed = 8, upgradeLevel = 0) {
    const bullet = new Bullet(x, y, 0, -speed, '#ff6600', 1, 'player', upgradeLevel);
    bullet.piercing = true;
    bullet.pierceCount = 2; // 2마리 관통
    return bullet;
}

function createPlayerExplosiveBullet(x, y, speed = 6, upgradeLevel = 0) {
    const bullet = new Bullet(x, y, 0, -speed, '#00ff00', 2, 'player', upgradeLevel);
    bullet.explosive = true;
    bullet.explosionRadius = 30;
    return bullet;
}

// 새로운 특수 발사체 타입들
function createCurvedPiercingBullet(x, y, speed = 8, upgradeLevel = 0, curveIntensity = 0) {
    const bullet = new Bullet(x, y, 0, -speed, '#ff6600', 1, 'player', upgradeLevel);
    bullet.piercing = true;
    bullet.pierceCount = 2;
    bullet.curved = true;
    bullet.curveIntensity = curveIntensity;
    bullet.curveTime = 0;
    bullet.originalVx = 0;
    bullet.originalVy = -speed;
    return bullet;
}

function createSpiralExplosiveBullet(x, y, speed = 6, upgradeLevel = 0, spiralIntensity = 0) {
    const bullet = new Bullet(x, y, 0, -speed, '#00ff00', 2, 'player', upgradeLevel);
    bullet.explosive = true;
    bullet.explosionRadius = 30;
    bullet.spiral = true;
    bullet.spiralIntensity = spiralIntensity;
    bullet.spiralTime = 0;
    bullet.originalVx = 0;
    bullet.originalVy = -speed;
    return bullet;
}
