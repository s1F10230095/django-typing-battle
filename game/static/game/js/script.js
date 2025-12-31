/* game/static/game/js/script.js */

// ==========================================
// 変数定義
// ==========================================
const displayArea = document.getElementById('display-area');
const myBar = document.getElementById('my-bar');
const opponentBar = document.getElementById('opponent-bar');

// ゲーム進行用
let currentProblemIndex = 0; // 現在の問題番号
let problemText = "";        // 現在のお題
const totalProblems = problemList.length; // 全問題数
let currentIndex = 0;        // 現在の文字位置

// ユーザーID（HTMLから渡されたユーザー名を使用）
const myPlayerId = playerNameFromDjango;


// ==========================================
// 1. WebSocket通信のセットアップ
// ==========================================
const roomName = roomNameFromDjango;
const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
const chatSocket = new WebSocket(
    protocol + '//' + window.location.host + '/ws/game/' + roomName + '/'
);

chatSocket.onopen = function(e) {
    console.log("Connected to WebSocket");
};

// メッセージ受信時の処理
chatSocket.onmessage = function(e) {
    const data = JSON.parse(e.data);
    const message = data.message;

    // A. ゲーム終了通知（勝敗判定）
    if (message.type === 'game_over') {
        const winnerId = message.winnerId;
        
        // 操作を無効化
        document.removeEventListener('keydown', handleKeydown);

        // 結果表示用オーバーレイの構築
        const overlay = document.getElementById('result-overlay');
        const messageBox = document.getElementById('result-message');

        if (winnerId === myPlayerId) {
            messageBox.textContent = "YOU WIN!! 🏆";
            messageBox.style.color = "#ffc107"; // Gold
        } else {
            messageBox.textContent = "YOU LOSE... 😭";
            messageBox.style.color = "#dc3545"; // Red
        }
        
        overlay.style.display = "block";
        return;
    }

    // B. 進捗同期（相手のバー更新）
    // 自分以外のメッセージで、かつ進捗データが含まれている場合
    if (message.playerId !== myPlayerId) {
        if (message.progress !== undefined) {
            const progressPercent = message.progress; 
            opponentBar.style.width = progressPercent + '%';
            opponentBar.textContent = Math.round(progressPercent) + '%';
        }
    }
};

chatSocket.onclose = function(e) {
    console.error('WebSocket closed unexpectedly');
};


// ==========================================
// 2. ゲームロジック
// ==========================================

// 問題の表示と初期化
function initGame() {
    if (currentProblemIndex >= totalProblems) return;

    // リストからお題を取得
    problemText = problemList[currentProblemIndex];
    currentIndex = 0;

    // 画面のクリアと描画（1文字ずつspanタグにする）
    displayArea.innerHTML = '';
    for (let i = 0; i < problemText.length; i++) {
        const span = document.createElement('span');
        span.textContent = problemText[i];
        span.classList.add('untouched');
        if (i === 0) span.classList.add('cursor');
        displayArea.appendChild(span);
    }

    // カウンター更新
    const counter = document.getElementById('question-counter');
    if (counter) {
        counter.textContent = `第 ${currentProblemIndex + 1} / ${totalProblems} 問`;
    }
}

// キー入力イベントハンドラ
const handleKeydown = (event) => {
    if (currentProblemIndex >= totalProblems) return;

    const key = event.key;
    const targetChar = problemText[currentIndex];

    // 正解判定
    if (key === targetChar) {
        // 見た目の更新（色変え・カーソル移動）
        const spans = displayArea.children;
        spans[currentIndex].classList.remove('untouched', 'cursor');
        spans[currentIndex].classList.add('correct');
        currentIndex++;

        if (currentIndex < problemText.length) {
            spans[currentIndex].classList.add('cursor');
        } else {
            // ★ 1問クリア時の処理
            currentProblemIndex++;

            if (currentProblemIndex >= totalProblems) {
                // 全問クリア（ゴール）
                updateMyProgress(100);
                
                // 相手に進捗100%を送信
                sendProgress(100);
                
                // 勝利宣言を送信
                chatSocket.send(JSON.stringify({
                    'message': { 'type': 'game_over', 'winnerId': myPlayerId }
                }));
                return;
            } else {
                // 次の問題へ
                initGame();
            }
        }

        // 全体の進捗率計算
        const currentProblemProgress = currentIndex / problemText.length;
        const totalPercent = ((currentProblemIndex + currentProblemProgress) / totalProblems) * 100;

        updateMyProgress(totalPercent);
        sendProgress(totalPercent);
    }
};

// 自分のバー更新ヘルパー
function updateMyProgress(percent) {
    if (percent > 100) percent = 100;
    myBar.style.width = percent + '%';
    myBar.textContent = Math.round(percent) + '%';
}

// 進捗送信ヘルパー
function sendProgress(percent) {
    if (chatSocket.readyState === WebSocket.OPEN) {
        chatSocket.send(JSON.stringify({
            'message': {
                'playerId': myPlayerId,
                'progress': percent
            }
        }));
    }
}

// ==========================================
// 3. 初期化実行
// ==========================================
document.addEventListener('keydown', handleKeydown);

if (typeof problemList !== 'undefined' && problemList.length > 0) {
    initGame();
} else {
    displayArea.textContent = "ERROR: お題データを読み込めませんでした。";
}