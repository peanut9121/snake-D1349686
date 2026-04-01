// 常數定義
const GRID_SIZE = 30;
const CELL_SIZE = 20;

// 全局變量
let snake = [];
let direction = { x: 1, y: 0 };
let nextDirection = { x: 1, y: 0 };
let food = {};
let score = 0;
let speed = 200;
let gameInterval = null;
let isRunning = false;

// 初始化遊戲棋盤
function initBoard() {
    const gameBoard = document.getElementById('gameBoard');
    gameBoard.innerHTML = '';
    
    for (let i = 0; i < GRID_SIZE * GRID_SIZE; i++) {
        const cell = document.createElement('div');
        cell.className = 'cell';
        const x = i % GRID_SIZE;
        const y = Math.floor(i / GRID_SIZE);
        cell.setAttribute('data-x', x);
        cell.setAttribute('data-y', y);
        gameBoard.appendChild(cell);
    }
}

// 根據坐標獲取格子
function getCell(x, y) {
    return document.querySelector(`.cell[data-x="${x}"][data-y="${y}"]`);
}

// 處理邊界穿過
function wrapPosition(pos) {
    if (pos < 0) return GRID_SIZE - 1;
    if (pos >= GRID_SIZE) return 0;
    return pos;
}

// 隨機生成食物
function randomFood() {
    let newFood;
    let isOnSnake = true;
    
    while (isOnSnake) {
        newFood = {
            x: Math.floor(Math.random() * GRID_SIZE),
            y: Math.floor(Math.random() * GRID_SIZE)
        };
        
        isOnSnake = snake.some(segment => 
            segment.x === newFood.x && segment.y === newFood.y
        );
    }
    
    return newFood;
}

// 檢查碰撞（蛇頭碰到蛇身）
function isCollision(head) {
    // 從索引1開始檢查，跳過蛇頭本身
    for (let i = 1; i < snake.length; i++) {
        if (snake[i].x === head.x && snake[i].y === head.y) {
            return true;
        }
    }
    return false;
}

// 移動蛇
function moveSnake() {
    // 更新方向
    direction = nextDirection;
    
    // 計算新蛇頭位置
    const head = snake[0];
    const newHead = {
        x: wrapPosition(head.x + direction.x),
        y: wrapPosition(head.y + direction.y)
    };
    
    // 檢查碰撞
    if (isCollision(newHead)) {
        endGame();
        return;
    }
    
    // 添加新蛇頭
    snake.unshift(newHead);
    
    // 檢查是否吃到食物
    if (newHead.x === food.x && newHead.y === food.y) {
        handleFood();
    } else {
        // 沒有吃到食物，移除蛇尾
        snake.pop();
    }
}

// 處理食物
function handleFood() {
    score += 1;
    document.getElementById('score').textContent = score;
    
    // 生成新食物
    food = randomFood();
    
    // 加快速度
    speed = Math.max(10, speed - 2);
    clearInterval(gameInterval);
    gameInterval = setInterval(gameLoop, speed);
}

// 清空棋盤
function clearBoard() {
    const cells = document.querySelectorAll('.cell');
    cells.forEach(cell => {
        cell.classList.remove('snake', 'food');
    });
}

// 繪製食物
function drawFood() {
    const foodCell = getCell(food.x, food.y);
    if (foodCell) {
        foodCell.classList.add('food');
    }
}

// 繪製蛇
function drawSnake() {
    snake.forEach(segment => {
        const cell = getCell(segment.x, segment.y);
        if (cell) {
            cell.classList.add('snake');
        }
    });
}

// 更新遊戲狀態
function update() {
    moveSnake();
}

// 繪製遊戲畫面
function draw() {
    clearBoard();
    drawFood();
    drawSnake();
}

// 遊戲循環
function gameLoop() {
    if (!isRunning) return;
    
    update();
    draw();
}

// 開始遊戲
function startGame() {
    // 初始化蛇
    snake = [
        { x: 2, y: 0 },
        { x: 1, y: 0 },
        { x: 0, y: 0 }
    ];
    
    // 重置方向
    direction = { x: 1, y: 0 };
    nextDirection = { x: 1, y: 0 };
    
    // 生成食物
    food = randomFood();
    
    // 重置分數和速度
    score = 0;
    speed = 200;
    document.getElementById('score').textContent = score;
    
    // 清空舊的遊戲循環
    if (gameInterval) clearInterval(gameInterval);
    
    // 設置遊戲運行
    isRunning = true;
    gameInterval = setInterval(gameLoop, speed);
    
    // 繪製初始狀態
    draw();
}

// 結束遊戲
function endGame() {
    isRunning = false;
    clearInterval(gameInterval);
    alert(`遊戲結束！最終分數：${score}`);
}

// 暫停/繼續遊戲
function togglePause() {
    if (!isRunning && snake.length === 0) {
        // 如果遊戲未開始，無法暫停
        return;
    }
    
    if (isRunning) {
        // 暫停遊戲
        isRunning = false;
        clearInterval(gameInterval);
        document.getElementById('pauseBtn').textContent = '繼續';
    } else {
        // 繼續遊戲
        isRunning = true;
        gameInterval = setInterval(gameLoop, speed);
        document.getElementById('pauseBtn').textContent = '暫停';
    }
}

// 鍵盤控制
function handleKey(event) {
    if (!isRunning && snake.length === 0) return;
    
    let newDir = null;
    
    switch (event.key) {
        case 'ArrowUp':
            newDir = { x: 0, y: -1 };
            event.preventDefault();
            break;
        case 'ArrowDown':
            newDir = { x: 0, y: 1 };
            event.preventDefault();
            break;
        case 'ArrowLeft':
            newDir = { x: -1, y: 0 };
            event.preventDefault();
            break;
        case 'ArrowRight':
            newDir = { x: 1, y: 0 };
            event.preventDefault();
            break;
    }
    
    if (newDir) {
        // 禁止反向轉向
        if (newDir.x + direction.x !== 0 || newDir.y + direction.y !== 0) {
            nextDirection = newDir;
        }
    }
}

// 事件監聽
document.addEventListener('DOMContentLoaded', function() {
    initBoard();
    
    document.getElementById('startBtn').addEventListener('click', startGame);
    document.getElementById('pauseBtn').addEventListener('click', togglePause);
    document.addEventListener('keydown', handleKey);
});
