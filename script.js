// 游戏配置
const GRID_SIZE = 30;
const CELL_SIZE = 20;
const INITIAL_SPEED = 200;
const SPEED_INCREMENT = 5;

// 主题配置
const themes = {
    classic: {
        snake: '#00ff00',
        snakeDark: '#00cc00',
        food: '#ff0000',
        game_over: '#ff0000'
    },
    blue: {
        snake: '#00bfff',
        snakeDark: '#0080ff',
        food: '#ff6b6b',
        game_over: '#ff6b6b'
    },
    purple: {
        snake: '#9370db',
        snakeDark: '#7b68ee',
        food: '#ff69b4',
        game_over: '#ff69b4'
    },
    orange: {
        snake: '#ff8c00',
        snakeDark: '#ff6347',
        food: '#ff1493',
        game_over: '#ff1493'
    }
};

// 当前主题
let currentTheme = 'classic';

// 获取Canvas和上下文
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// 游戏状态
let snake = [];
let direction = 'right';
let food = {};
let score = 0;
let highScore = localStorage.getItem('snakeHighScore') || 0;
let gameRunning = false;
let gameLoop = null;

// DOM元素
const scoreElement = document.getElementById('score');
const highScoreElement = document.getElementById('highScore');
const gameOverElement = document.getElementById('gameOver');
const finalScoreElement = document.getElementById('finalScore');
const restartBtn = document.getElementById('restartBtn');
const speedSlider = document.getElementById('speedSlider');
const speedValue = document.getElementById('speedValue');
const themeSelect = document.getElementById('themeSelect');
const debugBtn = document.getElementById('debugBtn');

// 初始化最高分显示
highScoreElement.textContent = highScore;

// 从localStorage加载设置
const savedSpeed = parseInt(localStorage.getItem('snakeSpeed') || '3');
const savedTheme = localStorage.getItem('snakeTheme') || 'classic';
speedSlider.value = savedSpeed;
speedValue.textContent = savedSpeed;
themeSelect.value = savedTheme;
applyTheme(savedTheme);

// 确保DOM加载完成后再添加事件监听器
document.addEventListener('DOMContentLoaded', function() {
    // 重新获取DOM元素，确保它们存在
    const themeSelect = document.getElementById('themeSelect');
    const debugBtn = document.getElementById('debugBtn');

    console.log('DOM loaded. Elements found:');
    console.log('themeSelect:', themeSelect);
    console.log('debugBtn:', debugBtn);

    // 添加事件监听器
    if (themeSelect) {
        themeSelect.addEventListener('change', function() {
            console.log('Theme select changed to:', themeSelect.value);
            changeTheme();
        });
        console.log('Theme select event listener added');
    } else {
        console.error('themeSelect element not found');
    }

    if (debugBtn) {
        debugBtn.addEventListener('click', debugTheme);
        console.log('Debug button event listener added');
    } else {
        console.error('debugBtn element not found');
    }

    // 初始化速度滑块事件
    const speedSlider = document.getElementById('speedSlider');
    if (speedSlider) {
        speedSlider.addEventListener('input', updateSpeed);
        console.log('Speed slider event listener added');
    }
});

// 调试函数
function debugTheme() {
    console.log('Current theme:', currentTheme);
    console.log('Theme select value:', themeSelect.value);
    const container = document.querySelector('.game-container');
    console.log('Container classes:', container.className);

    // 显示当前主题的CSS变量值
    const styles = window.getComputedStyle(container);
    console.log('CSS variables:');
    console.log('--theme-color:', styles.getPropertyValue('--theme-color'));
    console.log('--theme-color-dark:', styles.getPropertyValue('--theme-color-dark'));
    console.log('--theme-shadow:', styles.getPropertyValue('--theme-shadow'));
}

// 更新速度
function updateSpeed() {
    const speed = speedSlider.value;
    speedValue.textContent = speed;
    localStorage.setItem('snakeSpeed', speed);

    if (gameRunning) {
        clearInterval(gameLoop);
        const interval = getIntervalFromSpeed(speed);
        gameLoop = setInterval(updateGame, interval);
    }
}

// 根据速度值获取间隔时间
function getIntervalFromSpeed(speed) {
    // 速度值1-10，映射到300-100毫秒（数值越大，间隔越小，速度越快）
    return Math.max(100, 300 - (speed - 1) * 22.22);
}

// 切换主题
function changeTheme() {
    const theme = themeSelect.value;
    console.log('Changing theme to:', theme);
    applyTheme(theme);
    localStorage.setItem('snakeTheme', theme);
    debugTheme();
}

// 应用主题
function applyTheme(theme) {
    currentTheme = theme;
    const container = document.querySelector('.game-container');
    // 移除所有主题类
    container.classList.remove('theme-classic', 'theme-blue', 'theme-purple', 'theme-orange');
    // 添加新主题类
    container.classList.add(`theme-${theme}`);

    // 立即重新绘制游戏以应用新主题
    if (snake.length > 0) {
        draw();
    }
}

// 初始化游戏
function initGame() {
    // 初始化蛇
    snake = [
        { x: 10, y: 15 },
        { x: 9, y: 15 },
        { x: 8, y: 15 }
    ];

    // 重置方向
    direction = 'right';

    // 生成食物
    generateFood();

    // 重置分数
    score = 0;
    scoreElement.textContent = score;

    // 隐藏游戏结束界面
    gameOverElement.classList.add('hidden');
    restartBtn.classList.add('hidden');

    // 开始游戏
    gameRunning = true;
    const initialSpeed = getIntervalFromSpeed(speedSlider.value);
    gameLoop = setInterval(updateGame, initialSpeed * 1.5); // 默认速度降低50%
}

// 生成食物
function generateFood() {
    do {
        food = {
            x: Math.floor(Math.random() * GRID_SIZE),
            y: Math.floor(Math.random() * GRID_SIZE)
        };
    } while (snake.some(segment => segment.x === food.x && segment.y === food.y));
}

// 绘制游戏
function draw() {
    // 清空画布
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const theme = themes[currentTheme];

    // 绘制蛇
    snake.forEach((segment, index) => {
        if (index === 0) {
            // 蛇头
            ctx.fillStyle = theme.snake;
        } else {
            // 蛇身
            ctx.fillStyle = theme.snakeDark;
        }
        ctx.fillRect(segment.x * CELL_SIZE, segment.y * CELL_SIZE, CELL_SIZE - 2, CELL_SIZE - 2);
    });

    // 绘制食物
    ctx.fillStyle = theme.food;
    ctx.fillRect(food.x * CELL_SIZE, food.y * CELL_SIZE, CELL_SIZE - 2, CELL_SIZE - 2);
}

// 更新游戏状态
function updateGame() {
    if (!gameRunning) return;

    // 计算新的蛇头位置
    const head = { ...snake[0] };

    switch (direction) {
        case 'up':
            head.y--;
            break;
        case 'down':
            head.y++;
            break;
        case 'left':
            head.x--;
            break;
        case 'right':
            head.x++;
            break;
    }

    // 检查碰撞
    if (head.x < 0 || head.x >= GRID_SIZE || head.y < 0 || head.y >= GRID_SIZE) {
        gameOver();
        return;
    }

    // 检查是否撞到自己
    if (snake.some(segment => segment.x === head.x && segment.y === head.y)) {
        gameOver();
        return;
    }

    // 添加新蛇头
    snake.unshift(head);

    // 检查是否吃到食物
    if (head.x === food.x && head.y === food.y) {
        score += 10;
        scoreElement.textContent = score;

        // 更新最高分
        if (score > highScore) {
            highScore = score;
            highScoreElement.textContent = highScore;
            localStorage.setItem('snakeHighScore', highScore);
        }

        // 生成新食物
        generateFood();

        // 根据当前速度设置更新游戏速度
        clearInterval(gameLoop);
        const currentSpeed = getIntervalFromSpeed(speedSlider.value);
        gameLoop = setInterval(updateGame, currentSpeed);
    } else {
        // 移除蛇尾
        snake.pop();
    }

    // 重新绘制
    draw();
}

// 游戏结束
function gameOver() {
    gameRunning = false;
    clearInterval(gameLoop);

    // 显示游戏结束界面
    const theme = themes[currentTheme];
    gameOverElement.style.backgroundColor = theme.game_over;
    finalScoreElement.textContent = score;
    gameOverElement.classList.remove('hidden');
    restartBtn.classList.remove('hidden');
}

// 键盘控制
document.addEventListener('keydown', (e) => {
    if (!gameRunning && e.key === ' ') {
        initGame();
        return;
    }

    if (!gameRunning) return;

    switch (e.key) {
        case 'ArrowUp':
            if (direction !== 'down') direction = 'up';
            break;
        case 'ArrowDown':
            if (direction !== 'up') direction = 'down';
            break;
        case 'ArrowLeft':
            if (direction !== 'right') direction = 'left';
            break;
        case 'ArrowRight':
            if (direction !== 'left') direction = 'right';
            break;
    }
});

// 重新开始按钮
restartBtn.addEventListener('click', initGame);

// 初始化并开始游戏
initGame();
draw();