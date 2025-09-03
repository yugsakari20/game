const gameArea = document.getElementById('game-area');
const scoreDisplay = document.getElementById('score');
const startBtn = document.getElementById('start-btn');
const restartBtn = document.getElementById('restart-btn');
const gameOverlay = document.getElementById('game-overlay');
const finalScoreDisplay = document.getElementById('final-score');
const gameSound = document.getElementById('game-sound');

let car, coins = [], score = 0, gameRunning = false, coinInterval, moveInterval;
let carPos = { x: 130, y: 330 };
let hardLevel = false;
const hardLevelScore = 10;

function createCar() {
    car = document.createElement('div');
    car.className = 'car';
    car.style.left = carPos.x + 'px';
    car.style.top = carPos.y + 'px';
    gameArea.querySelector('.road').appendChild(car);
}

function createCoin() {
    const coin = document.createElement('div');
    coin.className = 'coin';
    coin.style.left = Math.floor(Math.random() * (gameArea.clientWidth - 24)) + 'px';
    coin.style.top = '0px';
    gameArea.querySelector('.road').appendChild(coin);
    coins.push(coin);
}

function moveCoins() {
    let coinSpeed = hardLevel ? 8 : 3; // Easy: coins fall slower
    for (let idx = coins.length - 1; idx >= 0; idx--) {
        const coin = coins[idx];
        let top = parseInt(coin.style.top);
        top += coinSpeed;
        coin.style.top = top + 'px';

        // Collision check
        if (
            top > carPos.y - 24 &&
            top < carPos.y + 70 &&
            parseInt(coin.style.left) > carPos.x - 24 &&
            parseInt(coin.style.left) < carPos.x + 44
        ) {
            score++;
            scoreDisplay.textContent = 'Score: ' + score;
            gameArea.querySelector('.road').removeChild(coin);
            coins.splice(idx, 1);
            if (score >= 4) {
                showFireworks();
                endGame(false, 'You Win!');
            }
// Fireworks animation and sound
function showFireworks() {
    // Fireworks container
    const fireworks = document.createElement('div');
    fireworks.className = 'fireworks';
    fireworks.style.position = 'absolute';
    fireworks.style.left = '0';
    fireworks.style.top = '0';
    fireworks.style.width = '100%';
    fireworks.style.height = '100%';
    fireworks.style.pointerEvents = 'none';
    fireworks.style.zIndex = '200';

    // Create 5 fireworks bursts
    for (let i = 0; i < 5; i++) {
        const burst = document.createElement('div');
        burst.style.position = 'absolute';
        burst.style.left = (20 + Math.random() * 60) + '%';
        burst.style.top = (20 + Math.random() * 60) + '%';
        burst.style.width = '40px';
        burst.style.height = '40px';
        burst.style.borderRadius = '50%';
        burst.style.background = `radial-gradient(circle, #fff 0%, #${Math.floor(Math.random()*16777215).toString(16)} 80%, transparent 100%)`;
        burst.style.opacity = '0.8';
        burst.style.animation = 'firework-burst 1s linear forwards';
        burst.style.animationDelay = (i * 0.2) + 's';
        fireworks.appendChild(burst);
    }
    gameArea.appendChild(fireworks);
    // Remove after animation
    setTimeout(() => {
        if (fireworks.parentNode) fireworks.parentNode.removeChild(fireworks);
    }, 1800);
    // Play fireworks sound
    const sound = document.getElementById('fireworks-sound');
    if (sound) {
        sound.currentTime = 0;
        sound.volume = 1;
        sound.play();
    }
}
        } else if (top > gameArea.clientHeight) {
            // Missed coin: game over
            gameArea.querySelector('.road').removeChild(coin);
            coins.splice(idx, 1);
            endGame(true, 'Game Over! You missed a coin.');
            break;
        }
    }
}

// Smooth car movement
let keyState = { left: false, right: false };
let carMoveAnim = null;
function moveCarSmooth() {
    if (!gameRunning || !car) return;
    let moveSpeed = 5;
    let moved = false;
    if (keyState.left && carPos.x > 0) {
        carPos.x -= moveSpeed;
        moved = true;
    }
    if (keyState.right && carPos.x < (gameArea.clientWidth - 44)) {
        carPos.x += moveSpeed;
        moved = true;
    }
    car.style.left = carPos.x + 'px';
    if (moved) {
        const moveSound = document.getElementById('car-move-sound');
        if (moveSound) {
            if (moveSound.paused) {
                moveSound.currentTime = 0;
                moveSound.volume = 0.7;
                moveSound.play();
            }
        }
    }
    carMoveAnim = requestAnimationFrame(moveCarSmooth);
}

function handleKeyDown(e) {
    if (e.key === 'ArrowLeft') keyState.left = true;
    if (e.key === 'ArrowRight') keyState.right = true;
}
function handleKeyUp(e) {
    if (e.key === 'ArrowLeft') keyState.left = false;
    if (e.key === 'ArrowRight') keyState.right = false;
}

function startGame() {
    gameArea.querySelector('.road').innerHTML = '';
    gameOverlay.classList.add('hidden');
    coins = [];
    score = 0;
    scoreDisplay.textContent = 'Score: 0';
    carPos = { x: (gameArea.clientWidth / 2) - 22, y: 330 };
    createCar();
    gameRunning = true;
    startBtn.disabled = true;
    restartBtn.disabled = false;
    // Default to easy level
    hardLevel = false;
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('keyup', handleKeyUp);
    carMoveAnim = requestAnimationFrame(moveCarSmooth);
    coinInterval = setInterval(createCoin, 1200); // Easy: coins appear every 1.2s
    moveInterval = setInterval(moveCoins, 30);
    
    gameSound.currentTime = 0;
    gameSound.volume = 0.5;
    gameSound.play();
}

function endGame(isGameOver, message) {
    gameRunning = false;
    clearInterval(coinInterval);
    clearInterval(moveInterval);
    document.removeEventListener('keydown', handleKeyDown);
    document.removeEventListener('keyup', handleKeyUp);
    if (carMoveAnim) cancelAnimationFrame(carMoveAnim);
    startBtn.disabled = false;
    restartBtn.disabled = true;

    gameSound.pause();
    gameSound.currentTime = 0;

    gameOverlay.classList.remove('hidden');
    gameOverlay.querySelector('h2').textContent = isGameOver ? 'Game Over' : 'Level Complete!';
    finalScoreDisplay.textContent = 'Your Score: ' + score;

    setTimeout(() => {
        alert(message + '\nYour final score: ' + score);
    }, 100);
}

startBtn.onclick = startGame;
restartBtn.onclick = () => {
    endGame(false, 'Game restarted.');
    startGame();
};

// Optional: End game after 60 seconds
setTimeout(() => {
    if (gameRunning) {
        endGame(true, 'Time is up!');
    }
}, 60000);