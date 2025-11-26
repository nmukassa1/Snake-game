// Game configuration
const GRID_SIZE = 20;
const CANVAS_SIZE = 400;
const CELL_SIZE = CANVAS_SIZE / GRID_SIZE;

// Game state
let canvas, ctx;
let snake = [{ x: 10, y: 10 }];
let direction = { x: 0, y: 0 };
let food = { x: 15, y: 15 };
let score = 0;
let highScore = 0;
let gameRunning = false;
let gameLoop;

// Initialize game
function init() {
    canvas = document.getElementById('gameCanvas');
    ctx = canvas.getContext('2d');
    
    // Load high score from localStorage
    highScore = parseInt(localStorage.getItem('snakeHighScore')) || 0;
    document.getElementById('high-score').textContent = highScore;
    
    // Event listeners
    document.addEventListener('keydown', handleKeyPress);
    document.getElementById('start-btn').addEventListener('click', startGame);
    document.getElementById('restart-btn').addEventListener('click', startGame);
    
    // Mobile controls
    document.getElementById('up-btn').addEventListener('click', () => changeDirection(0, -1));
    document.getElementById('down-btn').addEventListener('click', () => changeDirection(0, 1));
    document.getElementById('left-btn').addEventListener('click', () => changeDirection(-1, 0));
    document.getElementById('right-btn').addEventListener('click', () => changeDirection(1, 0));
    
    // Draw initial state
    draw();
}

// Start a new game
function startGame() {
    snake = [{ x: 10, y: 10 }];
    direction = { x: 1, y: 0 };
    score = 0;
    gameRunning = true;
    
    document.getElementById('score').textContent = score;
    document.getElementById('game-over').classList.add('hidden');
    document.getElementById('start-screen').classList.add('hidden');
    
    generateFood();
    
    if (gameLoop) {
        clearInterval(gameLoop);
    }
    
    gameLoop = setInterval(update, 150);
    draw();
}

// Handle keyboard input
function handleKeyPress(e) {
    // Allow spacebar to start game from start screen or after game over
    if (e.key === ' ') {
        const startScreen = document.getElementById('start-screen');
        const gameOver = document.getElementById('game-over');
        if (!startScreen.classList.contains('hidden') || !gameOver.classList.contains('hidden')) {
            e.preventDefault();
            startGame();
            return;
        }
    }
    
    if (!gameRunning) return;
    
    switch(e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
            e.preventDefault();
            changeDirection(0, -1);
            break;
        case 'ArrowDown':
        case 's':
        case 'S':
            e.preventDefault();
            changeDirection(0, 1);
            break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
            e.preventDefault();
            changeDirection(-1, 0);
            break;
        case 'ArrowRight':
        case 'd':
        case 'D':
            e.preventDefault();
            changeDirection(1, 0);
            break;
    }
}

// Change direction (prevent moving backwards)
function changeDirection(x, y) {
    if (!gameRunning) return;
    
    // Prevent reversing direction
    if (direction.x === -x && direction.y === -y) return;
    
    direction = { x, y };
}

// Update game state
function update() {
    if (!gameRunning) return;
    
    // Move snake
    const head = {
        x: snake[0].x + direction.x,
        y: snake[0].y + direction.y
    };
    
    // Check wall collision
    if (head.x < 0 || head.x >= GRID_SIZE || head.y < 0 || head.y >= GRID_SIZE) {
        gameOver();
        return;
    }
    
    // Check self collision
    if (snake.some(segment => segment.x === head.x && segment.y === head.y)) {
        gameOver();
        return;
    }
    
    snake.unshift(head);
    
    // Check food collision
    if (head.x === food.x && head.y === food.y) {
        score += 10;
        document.getElementById('score').textContent = score;
        
        // Update high score
        if (score > highScore) {
            highScore = score;
            document.getElementById('high-score').textContent = highScore;
            localStorage.setItem('snakeHighScore', highScore);
        }
        
        generateFood();
    } else {
        snake.pop();
    }
    
    draw();
}

// Generate food at random position
function generateFood() {
    do {
        food = {
            x: Math.floor(Math.random() * GRID_SIZE),
            y: Math.floor(Math.random() * GRID_SIZE)
        };
    } while (snake.some(segment => segment.x === food.x && segment.y === food.y));
}

// Draw game
function draw() {
    // Clear canvas
    ctx.fillStyle = '#f0f0f0';
    ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
    
    // Draw grid
    ctx.strokeStyle = '#e0e0e0';
    ctx.lineWidth = 1;
    for (let i = 0; i <= GRID_SIZE; i++) {
        ctx.beginPath();
        ctx.moveTo(i * CELL_SIZE, 0);
        ctx.lineTo(i * CELL_SIZE, CANVAS_SIZE);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(0, i * CELL_SIZE);
        ctx.lineTo(CANVAS_SIZE, i * CELL_SIZE);
        ctx.stroke();
    }
    
    // Draw food
    ctx.fillStyle = '#e74c3c';
    ctx.fillRect(food.x * CELL_SIZE + 1, food.y * CELL_SIZE + 1, CELL_SIZE - 2, CELL_SIZE - 2);
    ctx.fillStyle = '#c0392b';
    ctx.fillRect(food.x * CELL_SIZE + 3, food.y * CELL_SIZE + 3, CELL_SIZE - 6, CELL_SIZE - 6);
    
    // Draw snake
    snake.forEach((segment, index) => {
        if (index === 0) {
            // Head
            ctx.fillStyle = '#27ae60';
        } else {
            // Body
            ctx.fillStyle = '#2ecc71';
        }
        ctx.fillRect(segment.x * CELL_SIZE + 1, segment.y * CELL_SIZE + 1, CELL_SIZE - 2, CELL_SIZE - 2);
        
        // Add some depth
        if (index === 0) {
            ctx.fillStyle = '#229954';
            ctx.fillRect(segment.x * CELL_SIZE + 3, segment.y * CELL_SIZE + 3, CELL_SIZE - 6, CELL_SIZE - 6);
        }
    });
}

// Game over
function gameOver() {
    gameRunning = false;
    clearInterval(gameLoop);
    
    document.getElementById('final-score').textContent = score;
    document.getElementById('game-over').classList.remove('hidden');
}

// Start game when page loads
init();

