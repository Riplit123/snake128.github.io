// Получаем элементы
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const recordElement = document.getElementById('record');
const gameOverElement = document.getElementById('gameOver');
const pauseBtn = document.getElementById('pauseBtn');

// Настройки игры
const gridSize = 20;
const tileCount = 20;
let canvasSize = 400;

// Устанавливаем размер canvas
canvas.width = canvas.height = canvasSize;

// Состояние игры
let snake = [{x: 10, y: 10}];
let direction = {x: 1, y: 0}; // ← ИСПРАВЛЕНО: теперь змейка сразу двигается вправо
let food = {};
let score = 0;
let gameRunning = true;
let gamePaused = false;
let gameLoopInterval;

// Рекорд
let record = localStorage.getItem('snakeRecord') || 0;
recordElement.textContent = record;

// Touch события
let touchStartX = 0;
let touchStartY = 0;
let touchEndX = 0;
let touchEndY = 0;

// Генерация еды
function generateFood() {
    food = {
        x: Math.floor(Math.random() * tileCount),
        y: Math.floor(Math.random() * tileCount)
    };
    
    // Проверка, не появилась ли еда на змейке
    for (let segment of snake) {
        if (segment.x === food.x && segment.y === food.y) {
            generateFood();
            break;
        }
    }
}

// Отрисовка игры
function draw() {
    // Очистка canvas
    ctx.fillStyle = '#111';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Отрисовка сетки (для красоты)
    ctx.strokeStyle = '#222';
    ctx.lineWidth = 0.5;
    for (let i = 0; i <= tileCount; i++) {
        ctx.beginPath();
        ctx.strokeStyle = '#222';
        ctx.lineWidth = 0.5;
        ctx.moveTo(i * gridSize, 0);
        ctx.lineTo(i * gridSize, canvas.height);
        ctx.stroke();
        ctx.moveTo(0, i * gridSize);
        ctx.lineTo(canvas.width, i * gridSize);
        ctx.stroke();
    }

    // Отрисовка змейки
    for (let i = 0; i < snake.length; i++) {
        const segment = snake[i];
        
        if (i === 0) {
            // Голова змейки
            ctx.fillStyle = '#8BC34A';
            ctx.fillRect(segment.x * gridSize + 1, segment.y * gridSize + 1, gridSize - 2, gridSize - 2);
            
            // Глаза
            ctx.fillStyle = 'white';
            const eyeSize = 4;
            const eyeOffset = 5;
            
            if (direction.x === 1) { // Вправо
                ctx.fillRect(segment.x * gridSize + 13, segment.y * gridSize + 4, eyeSize, eyeSize);
                ctx.fillRect(segment.x * gridSize + 13, segment.y * gridSize + 12, eyeSize, eyeSize);
            } else if (direction.x === -1) { // Влево
                ctx.fillRect(segment.x * gridSize + 3, segment.y * gridSize + 4, eyeSize, eyeSize);
                ctx.fillRect(segment.x * gridSize + 3, segment.y * gridSize + 12, eyeSize, eyeSize);
            } else if (direction.y === 1) { // Вниз
                ctx.fillRect(segment.x * gridSize + 4, segment.y * gridSize + 13, eyeSize, eyeSize);
                ctx.fillRect(segment.x * gridSize + 12, segment.y * gridSize + 13, eyeSize, eyeSize);
            } else if (direction.y === -1) { // Вверх
                ctx.fillRect(segment.x * gridSize + 4, segment.y * gridSize + 3, eyeSize, eyeSize);
                ctx.fillRect(segment.x * gridSize + 12, segment.y * gridSize + 3, eyeSize, eyeSize);
            } else {
                // Начальное состояние (не должно достигаться, т.к. direction теперь всегда не нулевой)
                ctx.fillRect(segment.x * gridSize + 4, segment.y * gridSize + 4, eyeSize, eyeSize);
                ctx.fillRect(segment.x * gridSize + 12, segment.y * gridSize + 4, eyeSize, eyeSize);
            }
            
            // Зрачки
            ctx.fillStyle = 'black';
            if (direction.x === 1) {
                ctx.fillRect(segment.x * gridSize + 15, segment.y * gridSize + 6, 2, 2);
                ctx.fillRect(segment.x * gridSize + 15, segment.y * gridSize + 14, 2, 2);
            } else if (direction.x === -1) {
                ctx.fillRect(segment.x * gridSize + 5, segment.y * gridSize + 6, 2, 2);
                ctx.fillRect(segment.x * gridSize + 5, segment.y * gridSize + 14, 2, 2);
            } else if (direction.y === 1) {
                ctx.fillRect(segment.x * gridSize + 6, segment.y * gridSize + 15, 2, 2);
                ctx.fillRect(segment.x * gridSize + 14, segment.y * gridSize + 15, 2, 2);
            } else if (direction.y === -1) {
                ctx.fillRect(segment.x * gridSize + 6, segment.y * gridSize + 5, 2, 2);
                ctx.fillRect(segment.x * gridSize + 14, segment.y * gridSize + 5, 2, 2);
            } else {
                ctx.fillRect(segment.x * gridSize + 6, segment.y * gridSize + 6, 2, 2);
                ctx.fillRect(segment.x * gridSize + 14, segment.y * gridSize + 6, 2, 2);
            }
        } else {
            // Тело змейки
            const gradient = ctx.createLinearGradient(
                segment.x * gridSize, 
                segment.y * gridSize, 
                segment.x * gridSize + gridSize, 
                segment.y * gridSize + gridSize
            );
            gradient.addColorStop(0, '#4CAF50');
            gradient.addColorStop(1, '#45a049');
            ctx.fillStyle = gradient;
            ctx.fillRect(segment.x * gridSize + 2, segment.y * gridSize + 2, gridSize - 4, gridSize - 4);
        }
    }

    // Отрисовка еды
    ctx.fillStyle = '#FF5252';
    ctx.shadowColor = '#ff0000';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(food.x * gridSize + gridSize/2, food.y * gridSize + gridSize/2, gridSize/2 - 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    
    // Блик на еде
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(food.x * gridSize + gridSize/2 - 2, food.y * gridSize + gridSize/2 - 2, 2, 0, Math.PI * 2);
    ctx.fill();
}

// Обновление игры
function update() {
    if (!gameRunning || gamePaused) return;

    // Движение змейки
    const head = {x: snake[0].x + direction.x, y: snake[0].y + direction.y};

    // Проверка на столкновение со стенами
    if (head.x < 0 || head.x >= tileCount || head.y < 0 || head.y >= tileCount) {
        gameOver();
        return;
    }

    // Проверка на столкновение с собой
    for (let segment of snake) {
        if (head.x === segment.x && head.y === segment.y) {
            gameOver();
            return;
        }
    }

    snake.unshift(head);

    // Проверка на съедение еды
    if (head.x === food.x && head.y === food.y) {
        score += 10;
        scoreElement.textContent = score;
        
        // Обновление рекорда
        if (score > record) {
            record = score;
            recordElement.textContent = record;
            localStorage.setItem('snakeRecord', record);
        }
        
        generateFood();
    } else {
        snake.pop();
    }
}

// Game Over
function gameOver() {
    gameRunning = false;
    gameOverElement.textContent = 'Игра окончена! 💀';
    pauseBtn.textContent = '▶️ Старт';
    pauseBtn.classList.remove('paused');
}

// Рестарт игры
function restartGame() {
    snake = [{x: 10, y: 10}];
    direction = {x: 1, y: 0}; // ← ИСПРАВЛЕНО: при рестарте тоже сразу начинаем движение вправо
    score = 0;
    gameRunning = true;
    gamePaused = false;
    gameOverElement.textContent = '';
    scoreElement.textContent = '0';
    pauseBtn.textContent = '⏸️ Пауза';
    pauseBtn.classList.remove('paused');
    generateFood();
    draw();
}

// Пауза
function togglePause() {
    if (!gameRunning) {
        restartGame();
        return;
    }
    
    gamePaused = !gamePaused;
    if (gamePaused) {
        pauseBtn.textContent = '▶️ Старт';
        pauseBtn.classList.add('paused');
        gameOverElement.textContent = 'Пауза ⏸️';
    } else {
        pauseBtn.textContent = '⏸️ Пауза';
        pauseBtn.classList.remove('paused');
        gameOverElement.textContent = '';
    }
}

// Управление с клавиатуры
document.addEventListener('keydown', (e) => {
    if (!gameRunning || gamePaused) return;

    switch(e.key) {
        case 'ArrowUp':
            if (direction.y === 0) {
                direction = {x: 0, y: -1};
            }
            break;
        case 'ArrowDown':
            if (direction.y === 0) {
                direction = {x: 0, y: 1};
            }
            break;
        case 'ArrowLeft':
            if (direction.x === 0) {
                direction = {x: -1, y: 0};
            }
            break;
        case 'ArrowRight':
            if (direction.x === 0) {
                direction = {x: 1, y: 0};
            }
            break;
        case ' ':
            togglePause();
            break;
    }
});

// Управление с кнопок
document.getElementById('upBtn').addEventListener('click', () => {
    if (gameRunning && !gamePaused && direction.y === 0) {
        direction = {x: 0, y: -1};
    }
});

document.getElementById('downBtn').addEventListener('click', () => {
    if (gameRunning && !gamePaused && direction.y === 0) {
        direction = {x: 0, y: 1};
    }
});

document.getElementById('leftBtn').addEventListener('click', () => {
    if (gameRunning && !gamePaused && direction.x === 0) {
        direction = {x: -1, y: 0};
    }
});

document.getElementById('rightBtn').addEventListener('click', () => {
    if (gameRunning && !gamePaused && direction.x === 0) {
        direction = {x: 1, y: 0};
    }
});

document.getElementById('restartBtn').addEventListener('click', restartGame);
pauseBtn.addEventListener('click', togglePause);

// Touch управление (свайпы)
canvas.addEventListener('touchstart', (e) => {
    e.preventDefault();
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
}, {passive: false});

canvas.addEventListener('touchend', (e) => {
    e.preventDefault();
    if (!gameRunning || gamePaused) return;
    
    touchEndX = e.changedTouches[0].clientX;
    touchEndY = e.changedTouches[0].clientY;
    
    const deltaX = touchEndX - touchStartX;
    const deltaY = touchEndY - touchStartY;
    
    // Минимальное расстояние для свайпа
    const minDistance = 30;
    
    if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > minDistance) {
        // Горизонтальный свайп
        if (deltaX > 0 && direction.x === 0) {
            direction = {x: 1, y: 0}; // Вправо
        } else if (deltaX < 0 && direction.x === 0) {
            direction = {x: -1, y: 0}; // Влево
        }
    } else if (Math.abs(deltaY) > minDistance) {
        // Вертикальный свайп
        if (deltaY > 0 && direction.y === 0) {
            direction = {x: 0, y: 1}; // Вниз
        } else if (deltaY < 0 && direction.y === 0) {
            direction = {x: 0, y: -1}; // Вверх
        }
    }
}, {passive: false});

// Предотвращаем скролл при свайпах на canvas
canvas.addEventListener('touchmove', (e) => {
    e.preventDefault();
}, {passive: false});

// Игровой цикл
function startGameLoop() {
    gameLoopInterval = setInterval(() => {
        update();
        draw();
    }, 120);
}

// Запуск игры
generateFood();
startGameLoop();

// Обработка видимости страницы
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        // Автоматическая пауза при уходе со страницы
        if (gameRunning && !gamePaused) {
            togglePause();
        }
    }
});

// Адаптация размера canvas под экран
function resizeCanvas() {
    const container = document.querySelector('.canvas-wrapper');
    const containerWidth = container.clientWidth;
    const size = Math.min(containerWidth, 400);
    canvas.style.width = `${size}px`;
    canvas.style.height = `${size}px`;
}

window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// Добавляем поддержку сенсорных событий для всей страницы
document.body.addEventListener('touchmove', (e) => {
    // Предотвращаем скролл при игре
    if (gameRunning && !gamePaused) {
        e.preventDefault();
    }
}, {passive: false});