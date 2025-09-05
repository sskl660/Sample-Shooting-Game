// 메인 게임 클래스

class Game {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.state = GameState.MENU;
        this.lastTime = 0;
        this.deltaTime = 0;
        
        // 게임 객체들
        this.player = null;
        this.bulletManager = null;
        this.enemyManager = null;
        this.powerUpManager = null;
        this.powerUpEffectManager = null;
        
        // 게임 상태
        this.particles = [];
        this.scoreTexts = [];
        this.backgroundY = 0;
        this.backgroundSpeed = 1;
        
        // 동적 배경 시스템
        this.currentBackground = 'city';
        this.backgroundThemes = ['city', 'desert', 'ocean', 'cloudy_sky', 'space'];
        this.backgroundTransition = false;
        this.backgroundTransitionTime = 0;
        this.backgroundTransitionDuration = 2.0;
        
        // UI 요소들
        this.scoreElement = document.getElementById('score');
        this.livesElement = document.getElementById('lives');
        this.levelElement = document.getElementById('level');
        this.upgradeElement = document.getElementById('upgrade');
        this.gameOverScreen = document.getElementById('gameOverScreen');
        this.startScreen = document.getElementById('startScreen');
        this.aircraftSelectionScreen = document.getElementById('aircraftSelectionScreen');
        this.finalScoreElement = document.getElementById('finalScore');
        
        this.initializeGame();
        this.setupEventListeners();
    }
    
    initializeGame(aircraftType = 'basic') {
        // 게임 객체들 초기화
        this.player = new Player(this.canvas.width / 2, this.canvas.height - 50, aircraftType);
        this.bulletManager = new BulletManager();
        this.enemyManager = new EnemyManager();
        this.powerUpManager = new PowerUpManager();
        this.powerUpEffectManager = new PowerUpEffectManager();
        
        // 게임 상태 초기화
        this.particles = [];
        this.scoreTexts = [];
        this.backgroundY = 0;
        this.currentBackground = 'city';
        this.backgroundTransition = false;
        this.backgroundTransitionTime = 0;
    }
    
    setupEventListeners() {
        // 버튼 이벤트
        document.getElementById('startBtn').addEventListener('click', () => this.startGame());
        document.getElementById('pauseBtn').addEventListener('click', () => this.togglePause());
        document.getElementById('restartBtn').addEventListener('click', () => this.restartGame());
        document.getElementById('gameStartBtn').addEventListener('click', () => this.showAircraftSelection());
        document.getElementById('playAgainBtn').addEventListener('click', () => this.restartGame());
        document.getElementById('confirmAircraftBtn').addEventListener('click', () => this.startGameWithSelectedAircraft());
        
        // 비행기 선택 이벤트
        const aircraftOptions = document.querySelectorAll('.aircraft-option');
        aircraftOptions.forEach(option => {
            option.addEventListener('click', () => this.selectAircraft(option));
        });
        
        // 키보드 이벤트
        document.addEventListener('keydown', (e) => {
            if (e.code === 'KeyR' && this.state === GameState.GAME_OVER) {
                this.restartGame();
            }
        });
    }
    
    startGame() {
        this.state = GameState.PLAYING;
        this.startScreen.classList.add('hidden');
        this.gameOverScreen.classList.add('hidden');
        this.enemyManager.startWave();
        this.gameLoop();
    }
    
    togglePause() {
        if (this.state === GameState.PLAYING) {
            this.state = GameState.PAUSED;
        } else if (this.state === GameState.PAUSED) {
            this.state = GameState.PLAYING;
            this.gameLoop();
        }
    }
    
    showAircraftSelection() {
        this.startScreen.classList.add('hidden');
        this.aircraftSelectionScreen.classList.remove('hidden');
        this.selectedAircraftType = null;
        
        // 선택 상태 초기화
        document.querySelectorAll('.aircraft-option').forEach(option => {
            option.classList.remove('selected');
        });
        document.getElementById('confirmAircraftBtn').disabled = true;
    }
    
    selectAircraft(optionElement) {
        // 이전 선택 해제
        document.querySelectorAll('.aircraft-option').forEach(option => {
            option.classList.remove('selected');
        });
        
        // 새 선택
        optionElement.classList.add('selected');
        this.selectedAircraftType = optionElement.dataset.type;
        
        // 확인 버튼 활성화
        document.getElementById('confirmAircraftBtn').disabled = false;
    }
    
    startGameWithSelectedAircraft() {
        if (!this.selectedAircraftType) return;
        
        this.state = GameState.PLAYING;
        this.aircraftSelectionScreen.classList.add('hidden');
        this.gameOverScreen.classList.add('hidden');
        this.initializeGame(this.selectedAircraftType);
        this.enemyManager.startWave();
        this.gameLoop();
    }
    
    restartGame() {
        this.initializeGame();
        this.state = GameState.PLAYING;
        this.startScreen.classList.add('hidden');
        this.gameOverScreen.classList.add('hidden');
        this.enemyManager.startWave();
        this.gameLoop();
    }
    
    gameOver() {
        this.state = GameState.GAME_OVER;
        this.finalScoreElement.textContent = this.player.score;
        this.gameOverScreen.classList.remove('hidden');
    }
    
    update(deltaTime) {
        if (this.state !== GameState.PLAYING) return;
        
        // 플레이어 업데이트
        this.player.update(deltaTime);
        
        // 매니저들 업데이트
        this.bulletManager.update();
        this.enemyManager.update(deltaTime);
        this.powerUpManager.update();
        this.powerUpEffectManager.update(deltaTime);
        
        // 파티클 업데이트
        this.particles = this.particles.filter(particle => updateParticle(particle));
        
        // 점수 텍스트 업데이트
        this.scoreTexts = this.scoreTexts.filter(scoreText => updateScoreText(scoreText));
        
        // 배경 스크롤
        this.backgroundY += this.backgroundSpeed;
        if (this.backgroundY >= this.canvas.height) {
            this.backgroundY = 0;
        }
        
        // 배경 전환 업데이트
        if (this.backgroundTransition) {
            this.backgroundTransitionTime += deltaTime;
            if (this.backgroundTransitionTime >= this.backgroundTransitionDuration) {
                this.backgroundTransition = false;
                this.backgroundTransitionTime = 0;
            }
        }
        
        // 충돌 감지
        this.checkCollisions();
        
        // UI 업데이트
        this.updateUI();
        
        // 게임 오버 체크
        if (!this.player.active) {
            this.gameOver();
        }
    }
    
    checkCollisions() {
        // 플레이어 발사체와 적 충돌
        const playerBullets = this.bulletManager.getBulletsByOwner('player');
        const enemies = this.enemyManager.getEnemies();
        
        playerBullets.forEach(bullet => {
            enemies.forEach(enemy => {
                if (checkCollision(bullet.getBounds(), enemy.getBounds())) {
                    bullet.active = false;
                    if (enemy.takeDamage(bullet.damage)) {
                        // 적이 파괴됨
                    }
                }
            });
        });
        
        // 적 발사체와 플레이어 충돌
        const enemyBullets = this.bulletManager.getBulletsByOwner('enemy');
        
        enemyBullets.forEach(bullet => {
            if (checkCollision(bullet.getBounds(), this.player.getBounds())) {
                bullet.active = false;
                if (this.player.takeDamage(bullet.damage)) {
                    // 플레이어가 파괴됨 (게임 오버)
                }
            }
        });
        
        // 적과 플레이어 충돌
        enemies.forEach(enemy => {
            if (checkCollision(enemy.getBounds(), this.player.getBounds())) {
                enemy.destroy();
                if (this.player.takeDamage(2)) {
                    // 플레이어가 파괴됨 (게임 오버)
                }
            }
        });
        
        // 파워업과 플레이어 충돌
        const powerUps = this.powerUpManager.getPowerUps();
        
        powerUps.forEach(powerUp => {
            if (checkCollision(powerUp.getBounds(), this.player.getBounds())) {
                const type = powerUp.collect();
                this.player.applyPowerUp(type);
                this.powerUpEffectManager.addEffect(type, 5); // 5초간 효과
            }
        });
    }
    
    updateUI() {
        this.scoreElement.textContent = this.player.score;
        this.livesElement.textContent = this.player.lives;
        this.levelElement.textContent = this.player.level;
        
        // 업그레이드 상태 표시
        const upgradeLevel = this.player.getBulletUpgradeLevel();
        const upgradeTexts = ['기본', '강화', '고급', '최강화', '궁극'];
        this.upgradeElement.textContent = upgradeTexts[upgradeLevel];
        
        // 업그레이드 레벨에 따른 색상 변경
        const upgradeColors = ['#ffffff', '#ffaa00', '#ff6600', '#ff3300', '#ff0066'];
        this.upgradeElement.style.color = upgradeColors[upgradeLevel];
    }
    
    draw() {
        // 화면 클리어
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // 배경 그리기
        this.drawBackground();
        
        if (this.state === GameState.PLAYING || this.state === GameState.PAUSED) {
            // 게임 객체들 그리기
            this.player.draw(this.ctx);
            this.bulletManager.draw(this.ctx);
            this.enemyManager.draw(this.ctx);
            this.powerUpManager.draw(this.ctx);
            
            // 파티클 그리기
            this.particles.forEach(particle => drawParticle(this.ctx, particle));
            
            // 점수 텍스트 그리기
            this.scoreTexts.forEach(scoreText => drawScoreText(this.ctx, scoreText));
            
            // 파워업 효과 UI 그리기
            this.powerUpEffectManager.draw(this.ctx, 10, 10);
            
            // 보스 체력바 그리기
            this.drawBossHealthBar();
            
            // 일시정지 화면
            if (this.state === GameState.PAUSED) {
                this.drawPauseScreen();
            }
        }
    }
    
    drawBackground() {
        // 배경 전환 효과
        if (this.backgroundTransition) {
            this.drawBackgroundTransition();
        } else {
            this.drawCurrentBackground();
        }
    }
    
    drawCurrentBackground() {
        switch (this.currentBackground) {
            case 'city':
                this.drawCityBackground();
                break;
            case 'desert':
                this.drawDesertBackground();
                break;
            case 'ocean':
                this.drawOceanBackground();
                break;
            case 'cloudy_sky':
                this.drawCloudySkyBackground();
                break;
            case 'space':
                this.drawSpaceBackground();
                break;
            default:
                this.drawCityBackground();
                break;
        }
    }
    
    drawBackgroundTransition() {
        const alpha = this.backgroundTransitionTime / this.backgroundTransitionDuration;
        
        // 이전 배경
        this.ctx.globalAlpha = 1 - alpha;
        this.drawPreviousBackground();
        
        // 새 배경
        this.ctx.globalAlpha = alpha;
        this.drawCurrentBackground();
        
        this.ctx.globalAlpha = 1;
    }
    
    drawPreviousBackground() {
        const prevIndex = (this.backgroundThemes.indexOf(this.currentBackground) - 1 + this.backgroundThemes.length) % this.backgroundThemes.length;
        const prevBackground = this.backgroundThemes[prevIndex];
        
        switch (prevBackground) {
            case 'city':
                this.drawCityBackground();
                break;
            case 'desert':
                this.drawDesertBackground();
                break;
            case 'ocean':
                this.drawOceanBackground();
                break;
            case 'cloudy_sky':
                this.drawCloudySkyBackground();
                break;
            case 'space':
                this.drawSpaceBackground();
                break;
        }
    }
    
    drawCityBackground() {
        // 도시 배경
        const gradient = this.ctx.createLinearGradient(0, 0, 0, this.canvas.height);
        gradient.addColorStop(0, '#87CEEB');
        gradient.addColorStop(0.3, '#B0C4DE');
        gradient.addColorStop(0.7, '#696969');
        gradient.addColorStop(1, '#2F4F4F');
        
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // 고층빌딩
        this.ctx.fillStyle = '#2F4F4F';
        for (let i = 0; i < 8; i++) {
            const x = i * 100;
            const height = 100 + Math.sin(i) * 50;
            this.ctx.fillRect(x, this.canvas.height - height, 80, height);
        }
        
        // 연기 효과
        this.ctx.fillStyle = 'rgba(105, 105, 105, 0.3)';
        for (let i = 0; i < 3; i++) {
            const x = (i * 150 + this.backgroundY * 0.2) % (this.canvas.width + 50);
            const y = this.canvas.height - 80 + Math.sin(this.backgroundY * 0.01 + i) * 10;
            this.drawSmoke(x, y);
        }
    }
    
    drawDesertBackground() {
        // 사막 배경
        const gradient = this.ctx.createLinearGradient(0, 0, 0, this.canvas.height);
        gradient.addColorStop(0, '#F4A460');
        gradient.addColorStop(0.5, '#DEB887');
        gradient.addColorStop(1, '#CD853F');
        
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // 모래 언덕
        this.ctx.fillStyle = '#D2B48C';
        for (let i = 0; i < 5; i++) {
            const x = (i * 200 + this.backgroundY * 0.3) % (this.canvas.width + 100);
            const height = 60 + Math.sin(i + this.backgroundY * 0.01) * 20;
            this.ctx.beginPath();
            this.ctx.moveTo(x, this.canvas.height);
            this.ctx.quadraticCurveTo(x + 100, this.canvas.height - height, x + 200, this.canvas.height);
            this.ctx.fill();
        }
        
        // 모래바람 효과
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
        for (let i = 0; i < 20; i++) {
            const x = (i * 50 + this.backgroundY * 0.8) % (this.canvas.width + 25);
            const y = (i * 30 + this.backgroundY * 0.5) % (this.canvas.height + 15);
            this.ctx.fillRect(x, y, 2, 2);
        }
    }
    
    drawOceanBackground() {
        // 바다 배경
        const gradient = this.ctx.createLinearGradient(0, 0, 0, this.canvas.height);
        gradient.addColorStop(0, '#87CEEB');
        gradient.addColorStop(0.4, '#4682B4');
        gradient.addColorStop(0.8, '#191970');
        gradient.addColorStop(1, '#000080');
        
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // 파도
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
        this.ctx.lineWidth = 2;
        for (let i = 0; i < 3; i++) {
            this.ctx.beginPath();
            const waveY = this.canvas.height - 50 + Math.sin(this.backgroundY * 0.02 + i * 2) * 10;
            this.ctx.moveTo(0, waveY);
            for (let x = 0; x < this.canvas.width; x += 20) {
                const y = waveY + Math.sin((x + this.backgroundY * 0.5) * 0.02) * 8;
                this.ctx.lineTo(x, y);
            }
            this.ctx.stroke();
        }
        
        // 섬
        this.ctx.fillStyle = '#8FBC8F';
        this.ctx.beginPath();
        this.ctx.moveTo(200, this.canvas.height);
        this.ctx.quadraticCurveTo(250, this.canvas.height - 80, 300, this.canvas.height);
        this.ctx.fill();
    }
    
    drawCloudySkyBackground() {
        // 구름 많은 하늘 배경
        const gradient = this.ctx.createLinearGradient(0, 0, 0, this.canvas.height);
        gradient.addColorStop(0, '#B0C4DE');
        gradient.addColorStop(0.3, '#D3D3D3');
        gradient.addColorStop(0.7, '#A9A9A9');
        gradient.addColorStop(1, '#696969');
        
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // 구름
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
        for (let i = 0; i < 8; i++) {
            const x = (i * 150 + this.backgroundY * 0.3) % (this.canvas.width + 100);
            const y = (i * 60 + this.backgroundY * 0.2) % (this.canvas.height * 0.6);
            this.drawCloud(x, y);
        }
        
        // 번개 효과
        if (Math.random() < 0.01) {
            this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
            this.ctx.lineWidth = 3;
            this.ctx.beginPath();
            this.ctx.moveTo(100, 50);
            this.ctx.lineTo(120, 100);
            this.ctx.lineTo(110, 120);
            this.ctx.lineTo(130, 150);
            this.ctx.stroke();
        }
    }
    
    drawSpaceBackground() {
        // 우주 배경
        const gradient = this.ctx.createLinearGradient(0, 0, 0, this.canvas.height);
        gradient.addColorStop(0, '#000033');
        gradient.addColorStop(0.5, '#000066');
        gradient.addColorStop(1, '#000000');
        
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // 별들
        this.ctx.fillStyle = '#FFFFFF';
        for (let i = 0; i < 100; i++) {
            const x = (i * 37) % this.canvas.width;
            const y = (i * 23) % this.canvas.height;
            const size = Math.sin(i + this.backgroundY * 0.01) * 0.5 + 1;
            this.ctx.fillRect(x, y, size, size);
        }
        
        // 행성
        this.ctx.fillStyle = '#8B4513';
        this.ctx.beginPath();
        this.ctx.arc(600, 150, 40, 0, Math.PI * 2);
        this.ctx.fill();
        
        // 우주선 잔해
        this.ctx.fillStyle = '#696969';
        this.ctx.fillRect(300, 200, 20, 10);
        this.ctx.fillRect(500, 300, 15, 8);
    }
    
    drawSmoke(x, y) {
        this.ctx.beginPath();
        this.ctx.arc(x, y, 15, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.beginPath();
        this.ctx.arc(x + 10, y - 5, 10, 0, Math.PI * 2);
        this.ctx.fill();
    }
    
    drawCloud(x, y) {
        this.ctx.beginPath();
        this.ctx.arc(x, y, 20, 0, Math.PI * 2);
        this.ctx.arc(x + 25, y, 25, 0, Math.PI * 2);
        this.ctx.arc(x + 50, y, 20, 0, Math.PI * 2);
        this.ctx.arc(x + 25, y - 15, 20, 0, Math.PI * 2);
        this.ctx.fill();
    }
    
    drawPauseScreen() {
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        this.ctx.fillStyle = '#ffffff';
        this.ctx.font = 'bold 48px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('일시정지', this.canvas.width / 2, this.canvas.height / 2);
        
        this.ctx.font = '24px Arial';
        this.        ctx.fillText('계속하려면 일시정지 버튼을 누르세요', this.canvas.width / 2, this.canvas.height / 2 + 50);
    }
    
    drawBossHealthBar() {
        // 보스가 있는지 확인
        const bosses = this.enemyManager.getEnemies().filter(enemy => 
            enemy.type === 'boss' || enemy.type === 'battle_cruiser' || 
            enemy.type === 'destroyer_boss' || enemy.type === 'mothership'
        );
        
        if (bosses.length > 0) {
            const boss = bosses[0]; // 첫 번째 보스
            const barWidth = 400;
            const barHeight = 20;
            const x = (this.canvas.width - barWidth) / 2;
            const y = 20;
            
            // 배경
            this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
            this.ctx.fillRect(x, y, barWidth, barHeight);
            
            // 체력바
            const healthPercent = boss.health / boss.maxHealth;
            if (healthPercent > 0.6) {
                this.ctx.fillStyle = '#00ff00';
            } else if (healthPercent > 0.3) {
                this.ctx.fillStyle = '#ffff00';
            } else {
                this.ctx.fillStyle = '#ff0000';
            }
            this.ctx.fillRect(x, y, barWidth * healthPercent, barHeight);
            
            // 테두리
            this.ctx.strokeStyle = '#ffffff';
            this.ctx.lineWidth = 2;
            this.ctx.strokeRect(x, y, barWidth, barHeight);
            
            // 보스 이름
            this.ctx.fillStyle = '#ffffff';
            this.ctx.font = 'bold 16px Arial';
            this.ctx.textAlign = 'center';
            const bossName = this.getBossName(boss.type);
            this.ctx.fillText(bossName, this.canvas.width / 2, y - 5);
            
            // 체력 수치
            this.ctx.font = 'bold 14px Arial';
            this.ctx.fillText(`${boss.health}/${boss.maxHealth}`, this.canvas.width / 2, y + barHeight + 20);
        }
    }
    
    getBossName(bossType) {
        switch (bossType) {
            case 'battle_cruiser': return 'BATTLE CRUISER';
            case 'destroyer_boss': return 'DESTROYER BOSS';
            case 'mothership': return 'MOTHERSHIP';
            default: return 'BOSS';
        }
    }
    
    changeBackground() {
        const currentIndex = this.backgroundThemes.indexOf(this.currentBackground);
        const nextIndex = (currentIndex + 1) % this.backgroundThemes.length;
        this.currentBackground = this.backgroundThemes[nextIndex];
        
        // 배경 전환 시작
        this.backgroundTransition = true;
        this.backgroundTransitionTime = 0;
        
        console.log(`Background changed to: ${this.currentBackground}`);
    }
    
    gameLoop(currentTime = 0) {
        if (this.state !== GameState.PLAYING && this.state !== GameState.PAUSED) return;
        
        this.deltaTime = (currentTime - this.lastTime) / 1000;
        this.lastTime = currentTime;
        
        // 게임 업데이트
        this.update(this.deltaTime);
        
        // 게임 그리기
        this.draw();
        
        // 다음 프레임 요청
        requestAnimationFrame((time) => this.gameLoop(time));
    }
}

// 게임 시작
let game;
let canvas;

// DOM 로드 완료 후 게임 초기화
document.addEventListener('DOMContentLoaded', () => {
    canvas = document.getElementById('gameCanvas');
    game = new Game();
    
    // 시작 화면 표시
    game.startScreen.classList.remove('hidden');
});

// 전역 변수로 게임 인스턴스 접근 가능하게 설정
window.game = game;
