// 状態管理
const state = {
    ac: false,
    op: '',
    value: 0,
    base: 0,
    ans: [],
    ix: 0
};

const headerLabel = document.getElementById('headerLabel');
const footerLabel = document.getElementById('footerLabel');
const inputLabel = document.getElementById('inputLabel');
const appTitle = document.getElementById('app-title');

// テーマ切り替え
const themeToggle = document.getElementById('theme-toggle');
themeToggle.addEventListener('click', () => {
    document.body.classList.toggle('dark-mode');
    themeToggle.innerText = document.body.classList.contains('dark-mode') ? '🌙' : '☀';
});

const resetVar = () => {
    state.ac = true;
    state.op = '';
};

const pushBtn = (pushed) => {
    let valStr = inputLabel.innerHTML;

    if (pushed === 'AC') {
        headerLabel.innerHTML = '';
        footerLabel.innerHTML = '';
        inputLabel.innerHTML = '0';
        resetVar();
    } else if (pushed === 'BackSpace') {
        if (state.ac) {
            pushBtn('AC');
        } else {
            inputLabel.innerHTML = valStr.length > 1 ? valStr.slice(0, -1) : '0';
        }
    } else if (['sin', 'cos', 'tan', 'exp', 'log10', 'ln', '√'].includes(pushed)) {
        const num = frac2float(valStr);
        headerLabel.innerHTML = `${pushed}(${valStr})`;

        if (pushed === 'sin') state.value = Math.sin(num * Math.PI / 180);
        else if (pushed === 'cos') state.value = Math.cos(num * Math.PI / 180);
        else if (pushed === 'tan') state.value = Math.tan(num * Math.PI / 180);
        else if (pushed === 'exp') state.value = Math.exp(num);
        else if (pushed === 'log10') state.value = Math.log10(num);
        else if (pushed === 'ln') state.value = Math.log(num);
        else if (pushed === '√') state.value = Math.sqrt(num);

        state.value = nRound(state.value, 7);
        execApprox();
        resetVar();
    } else if (['+', '-', '×', '÷', '^'].includes(pushed)) {
        if (state.op === '') {
            headerLabel.innerHTML = valStr;
            state.value = frac2float(valStr);
            inputLabel.innerHTML = '0';
        }
        state.op = pushed;
    } else if (pushed === '=') {
        const currentVal = frac2float(valStr);
        headerLabel.innerHTML += state.op + valStr;

        if (state.op === '^') state.value = Math.pow(state.value, currentVal);
        else if (state.op === '+') state.value = Number(state.value) + Number(currentVal);
        else if (state.op === '-') state.value = Number(state.value) - Number(currentVal);
        else if (state.op === '×') state.value = state.value * currentVal;
        else if (state.op === '÷') state.value = state.value / currentVal;
        else state.value = currentVal;

        state.value = nRound(state.value, 7);
        execApprox();
        resetVar();
    } else if (pushed === '.') {
        if (state.ac) inputLabel.innerHTML = '0.';
        else if (!inputLabel.innerHTML.includes('.')) inputLabel.innerHTML += '.';
        state.ac = false;
    } else if (pushed === 'e' || pushed === 'π') {
        inputLabel.innerHTML = pushed;
        state.ac = false;
    } else {
        // 数字入力
        if (state.ac || inputLabel.innerHTML === '0') {
            if (state.op === '') headerLabel.innerHTML = '';
            footerLabel.innerHTML = '';
            inputLabel.innerHTML = pushed;
            state.ac = false;
        } else {
            if (inputLabel.innerHTML.length < 12) inputLabel.innerHTML += pushed;
        }
    }
};

// 分数近似ロジック (継承)
function execApprox() {
    if (isNaN(state.value)) return;
    let tempValue = state.value;
    state.base = 0;
    while (tempValue !== 0 && Math.abs(tempValue) < 0.1) {
        tempValue *= 10;
        state.base += 1;
    }
    const xi = Math.floor(tempValue);
    const xf = tempValue - xi;
    let error_max = 0.05;

    state.ans = [];
    for (let b = 1; b <= 30; b++) {
        const af = Math.round(xf * b);
        const error = Math.abs(1 - (xi + af / b) / tempValue);
        if (error < error_max) {
            state.ans.push([xi * b + af, b]);
            error_max = error;
        }
    }
    state.ix = 0;
    if (appTitle.innerText === '電卓') headerLabel.innerHTML += ' = ' + nRound(state.value, 7);
    showAns();
}

function showAns() {
    if (!state.ans.length) return;
    let [a, b] = state.ans[state.ix];
    const factor = nRound(100 * state.value / (a / b / Math.pow(10, state.base)) - 100, 2);
    let strError = ` (${factor > 0 ? '-' : '+'}${Math.abs(factor)}%)`;
    if (factor === 0) strError = ' (±0%)';

    b *= Math.pow(10, state.base);
    const g = gcd(Math.abs(a), Math.abs(b));
    a /= g; b /= g;

    inputLabel.innerHTML = b === 1 ? a : `${a}/${b}`;
    footerLabel.innerHTML = strError;
}

// ユーティリティ
const nRound = (v, b) => Math.round(v * Math.pow(10, b)) / Math.pow(10, b);
const gcd = (a, b) => b === 0 ? a : gcd(b, a % b);
const frac2float = (v) => {
    if (v === 'e') return 2.71828182;
    if (v === 'π') return 3.14159265;
    const parts = v.split('/');
    return parts.length === 1 ? Number(v) : parts[0] / parts[1];
};

function toggleTitle() {
    appTitle.innerText = appTitle.innerText === '電卓' ? 'ほぼ電卓' : '電卓';
}

// イベントリスナー
document.querySelectorAll('.btn').forEach(btn => {
    btn.addEventListener('click', () => pushBtn(btn.dataset.val));
});

document.getElementById('prev-btn').addEventListener('click', () => {
    if (state.ix > 0) { state.ix--; showAns(); }
});

document.getElementById('next-btn').addEventListener('click', () => {
    if (state.ix < state.ans.length - 1) { state.ix++; showAns(); }
});

// キーボード
document.onkeydown = (e) => {
    const table = {
        '8': 'BackSpace', '13': '=', 'Escape': 'AC',
        '48':'0','49':'1','50':'2','51':'3','52':'4','53':'5','54':'6','55':'7','56':'8','57':'9',
        '106':'×', '107':'+', '109':'-', '111':'÷', '190':'.', '191':'÷'
    };
    const key = e.keyCode ? e.keyCode.toString() : '';
    if (table[key]) pushBtn(table[key]);
    else if (e.key === '+') pushBtn('+');
    else if (e.key === '-') pushBtn('-');
    else if (e.key === '*') pushBtn('×');
    else if (e.key === '/') pushBtn('÷');
    else if (e.key >= '0' && e.key <= '9') pushBtn(e.key);
};
