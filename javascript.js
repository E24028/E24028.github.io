let js = {
    version: 'v4.6',
    lastModified: '2026/12/28 15:50'
};

let DocAPI_1 = 'https://script.google.com/macros/s/AKfycbw9HNyXA1v8FhPQHQulED5OqrUTuiUTymUeKde_-H-0A4UPfTCtcHvm6Csvj6JqjVP7/exec?docId=';
let DocAPI_2 = 'https://script.google.com/macros/s/AKfycbzp8i6HxGNMibzkK4LH15gEmnvmYWjM2dvCZZin2UXVPBcGw8QGOU91xQZifr4Ea39S/exec?docId=';
let GroqAPI = 'https://script.google.com/macros/s/AKfycbxf8EyQ2GAhNC5gqlssmqBd-fDXIymbBAvO3pKqU6Pj_x5ucelEKiIeDqZ5nwm9-hOuHg/exec';
let defaultDocId = decodeURIComponent('%31%33%63%33%31%30%5F%63%6A%69%35%67%53%70%33%30%65%58%30%2D%4B%71%32%68%43%43%53%52%64%52%4F%64%59%6A%61%76%65%5A%68%46%59%4C%44%45');

// エンコードされない文字列
let encodeMap = {
    '!' : '%21',
    '\'' : '%27',
    '(' : '%28',
    ')' : '%29',
    '*' : '%2A',
    '-' : '%2D',
    '.' : '%2E',
    '0' : '%30',
    '1' : '%31',
    '2' : '%32',
    '3' : '%33',
    '4' : '%34',
    '5' : '%35',
    '6' : '%36',
    '7' : '%37',
    '8' : '%38',
    '9' : '%39',
    'A' : '%41',
    'B' : '%42',
    'C' : '%43',
    'D' : '%44',
    'E' : '%45',
    'F' : '%46',
    'G' : '%47',
    'H' : '%48',
    'I' : '%49',
    'J' : '%4A',
    'K' : '%4B',
    'L' : '%4C',
    'M' : '%4D',
    'N' : '%4E',
    'O' : '%4F',
    'P' : '%50',
    'Q' : '%51',
    'R' : '%52',
    'S' : '%53',
    'T' : '%54',
    'U' : '%55',
    'V' : '%56',
    'W' : '%57',
    'X' : '%58',
    'Y' : '%59',
    'Z' : '%5A',
    '_' : '%5F',
    'a' : '%61',
    'b' : '%62',
    'c' : '%63',
    'd' : '%64',
    'e' : '%65',
    'f' : '%66',
    'g' : '%67',
    'h' : '%68',
    'i' : '%69',
    'j' : '%6A',
    'k' : '%6B',
    'l' : '%6C',
    'm' : '%6D',
    'n' : '%6E',
    'o' : '%6F',
    'p' : '%70',
    'q' : '%71',
    'r' : '%72',
    's' : '%73',
    't' : '%74',
    'u' : '%75',
    'v' : '%76',
    'w' : '%77',
    'x' : '%78',
    'y' : '%79',
    'z' : '%7A',
    '~' : '%7E'
};

async function fetchDoc(secondAPI = false, docId = false)
{
    // デフォルトでSmartWorkspaceのデータをロード
    let API = '' + toggle(secondAPI, DocAPI_1, DocAPI_2) + (docId || defaultDocId);
    let jsonData = await API.fetch();
    let text = jsonData.parseJSON().text;
    return text;
}

async function saveDoc(payload, secondAPI = false, docId = false)
{
    // ⚠警告：デフォルトでSmartWorkspaceのデータを編集
    let API = '' + toggle(secondAPI, DocAPI_1, DocAPI_2) + (docId || defaultDocId);
    let payloadBody = { text: autoJSON(payload) };

    await API.fetch(
        {
            method: 'POST',
            headers: {
                'Content-Type': 'text/plain'
            },
            body: payloadBody.JSONstring(null, 4)
        }
    );

    return payload;
}

async function askAI(system, text, aiModel)
{
    // POSTで送信するパラメータを設定
    let params = new URLSearchParams();
    params.append("systemText", (system || '不明'));
    params.append("userInput", (text || '不明'));
    params.append("aiModel", (aiModel || 'openai/gpt-oss-120b'));

    try
    {
        // 独自拡張の String.prototype.fetch は直接テキストを返す
        const aiReply = await GroqAPI.fetch(
            {
                method: "POST",
                // headers: {
                    // "Content-Type": "text/plain",
                // },
                body: params
            }
        );

        return aiReply.replace(/\n\n/g, '\n');
    } catch (e) {
        throw new Error(`通信エラー：${e.message || e}`);
    }
}

function ifSmartWorkspaceLogin()
{
    return sw.login;
}

function setProperty(type, name, func)
{
    Object.defineProperty(type.prototype, name,
        {
            value: func,
            writable: true,
            configurable: true,
            enumerable: false
        }
    );
}

function defineGetter(type, name, getFunc, setFunc)
{
    Object.defineProperty(type.prototype, name,
        {
            get: getFunc,
            set: setFunc,
            configurable: true,
            enumerable: false
        }
    );
}

function q(query)
{
    return document.querySelector(query);
}

function qAll(query)
{
    return document.querySelectorAll(query);
}

function s(id)
{
    return document.getElementById(id);
}

function toggle(target, ifTrue = true, ifFalse = false)
{
    // 関数にも対応
    if (typeof ifTrue === 'function' && typeof ifFalse === 'function')
    {
        return (target ? ifTrue() : ifFalse());
    }

    if (typeof ifTrue === 'function')
    {
        return (target ? ifTrue() : ifFalse);
    }

    if (typeof ifFalse === 'function')
    {
        return (target ? ifTrue : ifFalse());
    }

    return (target ? ifTrue : ifFalse);
}

function callStr(...target)
{
    let result = [];

    target.forEach(
        (value, index) => {
            result.push(Object.prototype.toString.call(value));
        }
    );

    return (result.length === 1) ? result[0] : result;
}

function getRandom2(min, max, count = 1)
{
    let array = [];

    for (let i = 0; i < count; i++)
    {
        let Random = Math.random() * (max - min + 1);
        let result = Math.floor(Random + min);
        array.push(result);
    }

    return (array.length === 1) ? array[0] : array;
}

function newRandomKey(length = 5, option = '')
{
    let options = Array.from(option || '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ-_') || [];
    return options.getRandomElem(length).join('');
}

function getAllParams(type = 'obj')
{
    let params = new URLSearchParams(location.search);

    if (type.toLowerCase().includes('arr'))
    {
        // Array形式：[ ['key1', 'val1'], ['key2', 'val2'], ... ]
        return Array.from(params.entries());
    } else {
        // Object形式：{ key1: 'val1', key2: 'val2', ... }
        return Object.fromEntries(params.entries());
    }
}

function getParams2(key)
{
    let url = new URL(location.href);
    let params = url.searchParams;
    return params.get(key);
}

function setParams2(...args)
{
    let searchParams = new URLSearchParams(location.search);

    if (args.length === 1 && typeof args[0] === 'object' && !Array.isArray(args[0]) && args[0] !== null)
    {
        // 引数がオブジェクト形式の場合：setParams2({ key1: 'val1', key2: 'val2', ... })
        Object.entries(args[0]).forEach(
            ([key, value]) => {
                searchParams.set(key, value);
            }
        );
    } else {
        // 引数が配列形式の場合：setParams2(['key1', 'val1'], ['key2', 'val2'], ...)
        args.forEach(
            (pair) => {
                if (Array.isArray(pair) && pair.length === 2)
                {
                    let [key, value] = pair;
                    searchParams.set(key, value);
                } else {
                    throw new Error(`正しくない値です：${JSON.stringify(args)}`);
                }
            }
        );
    }

    // 新しいURLを作成し、履歴を更新
    let newURL = location.pathname + '?' + searchParams.toString() + location.hash;
    history.replaceState(null, '', newURL);

    return location.href;
}

function removeParams(...keys)
{
    let searchParams = new URLSearchParams(location.search);

    keys.forEach(
        (key) => {
            searchParams.delete(key);
        }
    );

    // 新しいURLを作成し、履歴を更新
    let newURL = location.pathname + '?' + searchParams.toString() + location.hash;
    history.replaceState(null, '', newURL);

    return location.href;
}

function installPWA(path = 'SmartWorkspace')
{
    if ('serviceWorker' in navigator)
    {
        navigator.serviceWorker.register(`/${path}/service-worker.js`).then(
            (reg) => console.log('Service Worker 登録成功:', reg.scope)
        ).catch(
            (err) => console.error('Service Worker 登録失敗:', err)
        );
    }
}

function joinStr(...entries)
{
    // `${variable}`と同じ操作を繰り返す
    return entries.map(
        (entry) => {
            return `${entry}`;
        }
    ).join('');
}

function getHash()
{
    // 「#」文字のみ除外
    return location.hash.slice(1);
}

function setHash(text)
{
    // let params = location.search ? ('?' + location.search) : '';
    let params = location.search;
    let hash = text ? ('#' + text) : '';

    // 新しいURLを作成し、履歴を更新
    let newURL = location.pathname + params + hash;
    history.replaceState(null, '', newURL);

    return location.href;
}

function makeDataURI(str, lang = 'html')
{
    let langList = ['js', 'javascript', 'css', 'svg', 'html', 'md', 'markdown'].newSort();
    let switcher = { js: 'javascript', md: 'markdown', svg: 'html' };
    let lowerCase = lang.toLowerCase();
    let encoded = encodeURIComponent(str);

    if (langList.includes(lowerCase))
    {
        let newLang = switcher.searchKey(lowerCase) || lowerCase;
        return `data:text/${newLang};charset=utf-8,${encoded}`;
    } else {
        throw new Error(`対応している形式は [${langList.join(', ')}] のみです`);
    }
}

function autoJSON(val, indent = 4)
{
    let types = ['[object String]', '[object Number]'];
    return types.includes(callStr(val)) ? val : val.JSONstring(null, indent);
}

function setFrame(iFrame, html)
{
    // iframe内のconsoleログを親ウィンドウへ送信するスクリプトを自動注入
    let generatedHTML = '';
    let inject = `<script>
(
    function() {
        let _log = console.log;
        let _error = console.error;
        let _warn = console.warn;
        let _info = console.info;

        function formatArg(arg)
        {
            if (arg === null)
            {
                return 'null';
            }

            if (arg === undefined)
            {
                return 'undefined';
            }

            if (typeof arg === 'object')
            {
                try
                {
                    return JSON.stringify(arg, null, 4);
                } catch(e) {
                    return String(arg);
                }
            }

            return String(arg);
        }

        function sendToParent(type, args)
        {
            try
            {
                const message = Array.from(args).map(formatArg).join(' ');

                window.parent.postMessage(
                    {
                        type: 'PREVIEW_CONSOLE_LOG',
                        logLevel: type,
                        text: message
                    }, '*'
                );
            } catch(e) {
                return "err";
            }
        }

        let _console = { ...console };

        console.log = function(...args) {
            args.forEach(
                (arg) => {
                    _console.log(arg);
                }
            );

            _log.apply(console, args);
            sendToParent('log', args);
        };

        console.error = function(...args) {
            args.forEach(
                (arg) => {
                    _console.error(arg);
                }
            );

            _error.apply(console, args);
            sendToParent('error', args);
        };

        console.warn = function(...args) {
            args.forEach(
                (arg) => {
                    _console.warn(arg);
                }
            );

            _warn.apply(console, args);
            sendToParent('warn', args);
        };

        console.info = function(...args) {
            args.forEach(
                (arg) => {
                    _console.info(arg);
                }
            );

            _info.apply(console, args);
            sendToParent('info', args);
        };

        console.clear = function() {
            _console.clear();

            window.parent.postMessage(
                {
                    type: 'PREVIEW_CONSOLE_CLEAR'
                }, '*'
            );
        };

        document.addEventListener('DOMContentLoaded',
            function(e, elem) {
                window.parent.postMessage(
                    {
                        type: 'PREVIEW_TITLE',
                        title: document.title
                    }, '*'
                );
            }
        );

        window.addEventListener('error',
            function(e) {
                sendToParent('error',
                    [e.message + ' (' + e.filename + ':' + e.lineno + ')']
                );
            }
        );
    }
)();
<\/script>`;

    if (html.includes('</body>'))
    {
        generatedHTML = html.replace('</body>', `${inject}\n</body>`);
    } else {
        generatedHTML = html + inject;
    }

    iFrame.srcdoc = generatedHTML;

    // メッセージイベント受信 (iframeからのログ)
    // 受け止める関数：renderConsole(clearConsole = false, logLevel = false, text = false)
    window.addEventListener('message',
        (event) => {
            if (!event.data)
            {
                return;
            }

            if (event.data.type === 'PREVIEW_CONSOLE_LOG' && typeof renderConsole !== 'undefined')
            {
                renderConsole(false, event.data.logLevel, event.data.text);
            } else if (event.data.type === 'PREVIEW_CONSOLE_CLEAR' && typeof renderConsole !== 'undefined') {
                renderConsole(true);
            } else if (event.data.type === 'PREVIEW_TITLE') {
                let pageTitle = event.data.title;

                if (!'title'.byQuery()) return;

                if (pageTitle)
                {
                    'title'.byQuery().innerText = `${pageTitle} - ${defaultTitle}`;
                } else {
                    'title'.byQuery().innerText = defaultTitle;
                }
            }
        }
    );

    return generatedHTML;
}

// タイムアウト関数を上書き
let allTimeouts = {};
let originalSetTimeout = window.setTimeout.bind(window);
let originalClearTimeout = window.clearTimeout.bind(window);

let callOriginalSetTimeout = (
    (handler, timeout, argsArr) => {
        return originalSetTimeout(handler, timeout, ...argsArr);
    }
);

let callOriginalClearTimeout = (
    (id) => {
        return originalClearTimeout(id);
    }
);

window.setTimeout = (
    (func, interval = 10, ...args) => {
        let timeoutId = callOriginalSetTimeout(func, interval, args);
        allTimeouts[timeoutId] = new Timeout(timeoutId, func, Date.now(), interval, args);
        return timeoutId;
    }
);

window.clearTimeout = (
    (id = 0) => {
        let clearId = callOriginalClearTimeout(id);
        delete allTimeouts[id];
        return clearId;
    }
);

window.clearAllTimeout = (
    () => {
        Object.keys(allTimeouts).forEach(
            (id) => {
                originalClearTimeout.call(window, Number(id));
                delete allTimeouts[id];
            }
        );

        console.log('すべてのタイマーを粉砕しました💣💥');
    }
);

setProperty(String, 'encode',
    function() {
        // 全ての文字を encodeMap に基づいて置換、なければ encodeURIComponent
        return Array.from(this).map(
            (char) => {
                return encodeMap.searchKey(char) || encodeURIComponent(char);
            }
        ).join('');
    }
);

setProperty(String, 'decode',
    function() {
        return decodeURIComponent(this);
    }
);

setProperty(String, 'toBraille',
    function() {
        let string = this.encode().replace(/%/g, ' ').trim();
        let value = '';

        if (string === '')
        {
            value = '';
        } else {
            value = string.split(' ').map(
                (str) => {
                    const charCode = 0x2800 + parseInt(str, 16);
                    return String.fromCharCode(charCode);
                }
            ).join('');
        }

        return value;
    }
);

setProperty(String, 'parseBraille',
    function() {
        let value = this.replace(/[^\u2800-\u28FF]/g, '');

        return value.split('').map(
            (char) => {
                return '%' + (char.charCodeAt(0) - 0x2800).toString(16).toUpperCase().padStart(2, '0');
            }
        ).join('').decode();
    }
);

setProperty(String, 'reverse',
    function() {
        return Array.from(this).reverse().join('');
    }
);

setProperty(String, 'splitAndLog',
    function(str) {
        this.split(str || '\n').forEach(
            (line, index) => {
                console.log(line);
            }
        );
    }
);

setProperty(String, 'fetch',
    async function(option = {}) {
        let response = await fetch(this.toString(), option);

        if (response.ok)
        {
            let text = await response.text();
            return text; // .trimCenter(20);
        } else {
            throw new Error('リクエストに失敗しました');
        }
    }
);

setProperty(String, 'replaceToURL',
    function() {
        try
        {
            history.replaceState(null, '', this);
        } catch (e) {
            throw new Error(`エラー：${e.message || e}`);
        }

        return location.href;
    }
);

setProperty(String, 'clipboard',
    function() {
        // 一時的な textarea 要素を作成
        let textarea = document.body.addElem('textarea',
            {
                value: this.toString(),
                style: {
                    position: 'fixed',
                    left: '-9999px',
                    top: '-9999px'
                }
            }
        );

        // 選択してコピー実行
        textarea.select();
        let success = document.execCommand('copy');

        // 要素を削除
        textarea.remove();

        if (success)
        {
            return this.trimCenter(20);
        } else {
            throw new Error('コピー失敗...');
        }
    }
);

setProperty(String, 'trimCenter',
    function(before, after = before, center = '...') {
        if (this.length > (before + after))
        {
            return this.slice(0, before) + center + this.slice(-after);
        } else {
            return this.toString();
        }
    }
);

setProperty(String, 'searchStorage',
    function() {
        return localStorage[this] || null;
    }
);

setProperty(String, 'byQuery',
    function() {
        return document.querySelector(this.toString());
    }
);

setProperty(String, 'byQueryAll',
    function() {
        return document.querySelectorAll(this.toString());
    }
);

setProperty(String, 'byId',
    function() {
        let id = this.toString().startsWith('#') ? this.slice(1) : this.toString();
        return document.getElementById(id);
    }
);

setProperty(String, 'toURL',
    function() {
        return (new URL(this.toString()));
    }
);

setProperty(String, 'setToHash',
    function() {
        // let params = location.search ? ('?' + location.search) : '';
        let params = location.search;
        let hash = this.toString() ? ('#' + this.toString()) : '';

        // 新しいURLを作成し、履歴を更新
        let newURL = location.pathname + params + hash;
        history.replaceState(null, 0, newURL);

        return location.href;
    }
);

setProperty(String, 'HEXtoRGB',
    function(type = 'str') {
        if (!this.startsWith('#'))
        {
            throw new Error('#ffffff形式で入力してください');
        }

        let r = '00';
        let g = '00';
        let b = '00';
        let a = 'ff';

        if (this.length === 9)
        {
            r = this[1] + this[2];
            g = this[3] + this[4];
            b = this[5] + this[6];
            a = this[7] + this[8];
        } else if (this.length === 7) {
            r = this[1] + this[2];
            g = this[3] + this[4];
            b = this[5] + this[6];
        } else if (this.length === 5) {
            r = this[1] + this[1];
            g = this[2] + this[2];
            b = this[3] + this[3];
            a = this[4] + this[4];
        } else if (this.length === 4) {
            r = this[1] + this[1];
            g = this[2] + this[2];
            b = this[3] + this[3];
        } else {
            throw new Error('正しくない形式です');
        }

        let decodedR = r.hexDecode();
        let decodedG = g.hexDecode();
        let decodedB = b.hexDecode();
        let decodedA = a.hexDecode();

        if (type.toLowerCase().includes('obj'))
        {
            return { red: decodedR, green: decodedG, blue: decodedB, alpha: decodedA };
        } else {
            let alpha = (decodedA / 255 * 100).toFixed(1);
            return `rgba(${decodedR}, ${decodedG}, ${decodedB}, ${alpha}%)`;
        }
    }
);

setProperty(String, 'parseJSON',
    function() {
        let str = this.toString();

        if (str.includes('}{') || str.includes(']['))
        {
            // 重なったときのフォールバック
            str = '[' + str.replace(/\}\{/, '}, {').replace(/\]\[/, '], [') + ']';
            let arr = JSON.parse(str);
            return arr[arr.length - 1];
        } else {
            return JSON.parse(str);
        }
    }
);

setProperty(String, 'insertToTextArea',
    function(textarea, moveRight = 0) {
        let start = textarea.selectionStart;
        let end = textarea.selectionEnd;
        let val = textarea.value;

        // 値を更新
        textarea.value = val.substring(0, start) + this + val.substring(end);

        // 挿入した文字の直後にカーソルを移動
        textarea.selectionStart = start + this.length + moveRight;
        textarea.selectionEnd = start + this.length + moveRight;

        // フォーカスを戻す
        textarea.focus();
        return textarea.value;
    }
);

setProperty(String, 'toDataURI',
    function(lang = 'html') {
        let langList = ['js', 'javascript', 'css', 'svg', 'html', 'md', 'markdown'].newSort();
        let switcher = { js: 'javascript', md: 'markdown', svg: 'html' };
        let lowerCase = lang.toLowerCase();
        let encoded = encodeURIComponent(this.toString());

        if (langList.includes(lowerCase))
        {
            let newLang = switcher.searchKey(lowerCase) || lowerCase;
            return `data:text/${newLang};charset=utf-8,${encoded}`;
        } else {
            throw new Error(`対応している形式は [${langList.join(', ')}] のみです`);
        }
    }
);

setProperty(String, 'hexDecode',
    function() {
        return parseInt(this, 16);
    }
);

setProperty(Number, 'hexDecode',
    function() {
        return this.toString().hexDecode();
    }
);

setProperty(Number, 'toHex',
    function() {
        return this.toString(16);
    }
);

setProperty(Number, 'insertToTextArea',
    function(textarea, moveRight = 0) {
        return this.toString().insertToTextArea(textarea, moveRight);
    }
);

setProperty(Number, 'clipboard',
    function() {
        return this.toString().clipboard();
    }
);

setProperty(Number, 'encode',
    function() {
        return this.toString().encode();
    }
);

setProperty(Number, 'toBraille',
    function() {
        return this.toString().toBraille();
    }
);

setProperty(Array, 'getRandom2',
    function(count = 1) {
        if (this.length !== 2)
        {
            throw new Error('2つの数値を配列として入力してください');
        }

        let min = this[0];
        let max = this[1];

        if (typeof min === 'number' && typeof max === 'number')
        {
            return getRandom2(min, max, count);
        } else {
            throw new Error('数値で入力してください');
        }
    }
);

setProperty(Array, 'getRandomElem',
    function(count = 1) {
        let result = [];

        for (let i = 0; i < count; i++)
        {
            let index = getRandom2(1, this.length) - 1;
            result.push(this[index]);
        }

        return result; // .newSort();
    }
);

setProperty(Array, 'newSort',
    function() {
        let target = this;

        // 破壊的ソート
        target.sort(
            (str1, str2) => {
                let keyA = autoJSON(str1).encode();
                let keyB = autoJSON(str2).encode();
                return keyA.localeCompare(keyB);
            }
        );

        return target;
    }
);

setProperty(Array, 'autoToStr',
    function() {
        return (this.length === 1) ? this[0] : this;
    }
);

setProperty(Array, 'JSONstring',
    function(replacer = null, indent = null) {
        return JSON.stringify(this, replacer, indent);
    }
);

setProperty(Array, 'joinStr',
    function() {
        // `${variable}`と同じ操作を繰り返す
        return this.map(
            (entry) => {
                return `${entry}`;
            }
        ).join('');
    }
);

setProperty(Array, 'setToStorage',
    function() {
        // [key, value] でも [{key1: value1}, {key2: value2}, ...] でも叩ける設計ｗｗｗ
        if (Array.isArray(this[0]))
        {
            this.forEach(
                (pair) => {
                    if (Array.isArray(pair) && pair.length === 2)
                    {
                        let [key, value] = pair;
                        localStorage.setItem(key, autoJSON(value));
                    } else {
                        throw new Error(`正しくない値です：${JSON.stringify(pair)}`);
                    }
                }
            );
        } else if (typeof this[0] === 'string' && this.length === 2) {
            let [key, value] = this;
            localStorage.setItem(key, autoJSON(value));
        } else {
            throw new Error(`正しくない値です：${JSON.stringify(this)}`);
        }

        return localStorage;
    }
);

setProperty(Array, 'setToParams',
    function() {
        // [key, value] でも [{key1: value1}, {key2: value2}, ...] でも叩ける設計ｗｗｗ
        if (Array.isArray(this[0]))
        {
            this.forEach(
                (pair) => {
                    if (Array.isArray(pair) && pair.length === 2)
                    {
                        let [key, value] = pair;
                        setParams2([key, autoJSON(value)]);
                    } else {
                        throw new Error(`正しくない値です：${JSON.stringify(pair)}`);
                    }
                }
            );
        } else if (typeof this[0] === 'string' && this.length === 2) {
            let [key, value] = this;
            setParams2([key, autoJSON(value)]);
        } else {
            throw new Error(`正しくない値です：${JSON.stringify(this)}`);
        }

        return location.href;
    }
);

setProperty(Object, 'setToParams',
    function() {
        Object.entries(this).forEach(
            ([key, value]) => {
                setParams2([key, value]);
            }
        );

        return location.href;
    }
);

setProperty(Object, 'setToStorage',
    function() {
        Object.entries(this).forEach(
            ([key, value]) => {
                localStorage.setItem(key, autoJSON(value));
            }
        );

        return localStorage;
    }
);

setProperty(Object, 'JSONstring',
    function(replacer = null, indent = null) {
        return JSON.stringify(this, replacer, indent);
    }
);

setProperty(Object, 'newSort',
    function() {
        let keys = Object.keys(this).newSort();
        let output = {};

        // 判定に使う型
        let types1 = ['[object String]', '[object Number]'];
        let types2 = ['[object Array]', '[object Object]'];

        keys.forEach(
            (key, index) => {
                let value = this[key];

                if (types1.includes(callStr(value)))
                {
                    output[key] = value;
                } else if (types2.includes(callStr(value))) {
                    output[key] = value.newSort();
                } else {
                    throw new Error(`型エラー：${value}`);
                }
            }
        );

        return output;
    }
);

setProperty(Object, 'RGBtoHEX',
    function() {
        let r = this.red || 0;
        let g = this.green || 0;
        let b = this.blue || 0;
        let a = this.alpha || 255;
        let hexArray = [
            r.toHex().padStart(2, '0'),
            g.toHex().padStart(2, '0'),
            b.toHex().padStart(2, '0'),
            a.toHex().padStart(2, '0')
        ];

        return '#' + hexArray.join('');
    }
);

setProperty(Object, 'saveToDoc',
    async function(secondAPI = false, docId = false) {
        let API = '' + toggle(secondAPI, DocAPI_1, DocAPI_2) + (docId || defaultDocId);
        let payloadBody = { text: autoJSON(this) };

        await API.fetch(
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'text/plain'
                },
                body: payloadBody.JSONstring(null, 4)
            }
        );

        return this;
    }
);

setProperty(Object, 'setToProperty',
    function(targetElement) {
        // プロパティを要素に適用
        targetElement.setProperty(this);

        return targetElement;
    }
);

setProperty(Object, 'callStr',
    function() {
        return Object.prototype.toString.call(this);
    }
);

setProperty(Object, 'getLength',
    function() {
        return Object.entries(this).length;
    }
);

setProperty(Object, 'getRandomKey',
    function(count = 1) {
        let result = [];

        for (let i = 0; i < count; i++)
        {
            let index = getRandom2(1, this.getLength()) - 1;
            let elem = Object.keys(this)[index];
            result.push(elem);
        }

        return result.newSort();
    }
);

setProperty(Object, 'getRandomValue',
    function(count = 1) {
        let result = [];

        for (let i = 0; i < count; i++)
        {
            let index = getRandom2(1, this.getLength()) - 1;
            let elem = Object.values(this)[index];
            result.push(elem);
        }

        return result.newSort();
    }
);

setProperty(Object, 'getRandomPair',
    function(count = 1) {
        let result = [];

        for (let i = 0; i < count; i++)
        {
            let index = getRandom2(1, this.getLength()) - 1;
            let elem = Object.entries(this)[index];
            result.push(elem);
        }

        return result.newSort();
    }
);

setProperty(Object, 'searchKey',
    function(key) {
        // obj['key'] ／ obj.key
        let result = Object.entries(this).filter(
            (arr) => {
                return (arr[0] === key);
            }
        );

        return result[0] ? result[0][1] : null;
    }
);

setProperty(Object, 'searchValue',
    function(value) {
        let result = Object.entries(this).filter(
            (arr) => {
                return (arr[1] === value);
            }
        );

        return result[0] ? result[0][0] : null;
    }
);

setProperty(Object, 'arrayFrom',
    function() {
        if (!this.length && typeof this === 'object')
        {
            // lengthを補う
            this.length = Object.keys(this).length;
        }

        return Array.from(this);
    }
);

defineGetter(Window, 'hashValue',
    function() { return getHash(); },
    function(text) { return setHash(text); }
);

setProperty(URL, 'replaceToURL',
    function() {
        return this.toString().replaceToURL();
    }
);

setProperty(URL, 'getAllParams',
    function(type = 'obj') {
        let params = new URLSearchParams(this.search);

        if (type.toLowerCase().includes('arr'))
        {
            // Array形式
            // [ ['key1', 'val1'], ['key2', 'val2'], ... ]
            return Array.from(params.entries());
        } else {
            // Object形式
            // { key1: 'val1', key2: 'val2', ... }
            return Object.fromEntries(params.entries());
        }
    }
);

setProperty(URL, 'getParams2',
    function(key) {
        let url = this;
        let params = url.searchParams;
        return params.get(key);
    }
);

setProperty(URL, 'setParams2',
    function(...args) {
        let searchParams = this.searchParams;

        if (args.length === 1 && typeof args[0] === 'object' && !Array.isArray(args[0]) && args[0] !== null)
        {
            // 引数がオブジェクト形式の場合：setParams({ key1: 'val1', key2: 'val2', ... })
            Object.entries(args[0]).forEach(
                ([key, value]) => {
                    searchParams.set(key, value);
                }
            );
        } else {
            // 引数が配列形式の場合：setParams(['key1', 'val1'], ['key2', 'val2'], ...)
            args.forEach(
                (pair) => {
                    if (Array.isArray(pair) && pair.length === 2)
                    {
                        let [key, value] = pair;
                        searchParams.set(key, value);
                    } else {
                        throw new Error(`正しくない値です：${JSON.stringify(pair)}`);
                    }
                }
            );
        }

        // URLを編集
        this.search = searchParams.toString();
        return this;
    }
);

setProperty(URL, 'getHash',
    function() {
        let hash = this.hash;
        return (hash.startsWith('#') ? hash.slice(1) : hash);
    }
);

setProperty(URL, 'setHash',
    function(text) {
        // let params = this.search ? ('?' + this.search) : '';
        let params = this.search;
        let hash = text ? ('#' + text) : '';

        // URLを編集
        this.hash = hash;
        return this;
    }
);

defineGetter(URL, 'hashValue',
    function() { return this.getHash(); },
    function(text) { return this.setHash(text) }
);

setProperty(HTMLElement, 'addElem',
    function(tagName, optionObj = {}, isNs = false, nsURL = 'http://www.w3.org/2000/svg') {
        let elem = toggle(
            isNs,
            document.createElementNS(nsURL, tagName),
            document.createElement(tagName)
        );

        // optionObj のプロパティを要素に適用
        elem.setProperty(optionObj);

        this.appendChild(elem);
        return elem;
    }
);

setProperty(HTMLElement, 'setProperty',
    function(obj) {
        // プロパティを要素に適用
        Object.entries(obj).forEach(
            ([key, value]) => {
                if (key === 'style' && typeof value === 'object')
                {
                    // style オブジェクトの場合 (例：{ color: 'red', fontSize: '14px' })
                    Object.assign(this.style, value);
                } else if (key === 'dataset' && typeof value === 'object') {
                    // dataset オブジェクトの場合 (例：{ id: '123' })
                    Object.assign(this.dataset, value);
                } else if (key.startsWith('on') && typeof value === 'function') {
                    // イベントハンドラの場合 (例：onclick: () => {})
                    this.addEventListener(key.slice(2).toLowerCase(), value);
                } else if (['innerText', 'innerHTML', 'textContent', 'className', 'id', 'value'].indexOf(key) !== -1) {
                    // 直接プロパティー (innerText, className, id など)
                    this[key] = value;
                } else {
                    // 属性値
                    this.setAttribute(key, value);
                }
            }
        );

        return this;
    }
);

setProperty(HTMLElement, 'getPx',
    function(type = 'obj') {
        let style = getComputedStyle(this);
        let xPx = style.width;
        let yPx = style.height;
        let x = Number(xPx.replace(/px/g, ''));
        let y = Number(yPx.replace(/px/g, ''));

        if (type.toLowerCase().includes('arr'))
        {
            return [x, y];
        } else {
            return { width: x, height: y };
        }
    }
);

setProperty(HTMLElement, 'setPx',
    function(width = false, height = false) {
        let x = width || this.getPx().width;
        let y = height || this.getPx().height;
        this.style.width = x.toString() + 'px';
        this.style.height = y.toString() + 'px';

        return this;
    }
);

setProperty(HTMLElement, 'showInfo',
    function() {
        let output = {};
        let style = getComputedStyle(this);

        output.style = {
            'animation': style.animation,
            'background-color': style.backgroundColor,
            'border': style.border,
            'border-radius': style.borderRadius,
            'border-width': style.borderWidth,
            'box-shadow': style.boxShadow,
            'color': style.color,
            'display': style.display,
            'flex': style.flex,
            'font-size': style.fontSize,
            'font-style': style.fontStyle,
            'font-family': style.fontFamily,
            'font-weight': style.fontWeight,
            'height': style.height,
            'left': style.left,
            'margin': style.margin,
            'opacity': style.opacity,
            'overflow': style.overflow,
            'padding': style.padding,
            'pointer-events': style.pointerEvents,
            'position': style.position,
            'text-align': style.textAlign,
            'text-decoration': style.textDecoration,
            'text-overflow': style.textOverflow,
            'text-shadow': style.textShadow,
            'top': style.top,
            'transform': style.transform,
            'transition': style.transition,
            'user-select': style.userSelect,
            'width': style.width
        };

        output.innerHTML = this.innerHTML.trimCenter(50);
        output.tagName = this.tagName.toLowerCase();
        output.value = this.value || '';

        output.attributes = {};

        Object.values(this.attributes).forEach(
            (key, index) => {
                output.attributes[key.localName] = key.value;
            }
        );

        // 無効なキーを削除
        Object.keys(output).forEach(
            (key) => {
                if (output[key] === '')
                {
                    delete output[key];
                }
            }
        );

        Object.keys(output.style).forEach(
            (key) => {
                if (output.style[key] === '')
                {
                    delete output.style[key];
                }
            }
        );

        return output;
    }
);

setProperty(HTMLElement, 'byQuery',
    function(query) {
        return this.querySelector(query);
    }
);

setProperty(HTMLElement, 'byQueryAll',
    function(query) {
        return this.querySelectorAll(query);
    }
);

setProperty(HTMLElement, 'byId',
    function(id) {
        let _id = id.startsWith('#') ? id.slice(1) : id;
        return this.getElementById(_id);
    }
);

setProperty(HTMLSelectElement, 'selectedOpt',
    function() {
        return this.byQuery(`[value="${this.value}"]`);
    }
);

setProperty(HTMLSelectElement, 'selectedText',
    function() {
        let all = this.byQueryAll(`[value="${this.value}"]`);
        let textList = [];

        all.forEach(
            (elem, index) => {
                textList.push(elem.innerText);
            }
        );

        return (textList.length === 1) ? textList[0] : textList;
    }
);

setProperty(HTMLTextAreaElement, 'insertText',
    function(insert, moveRight = 0) {
        let start = this.selectionStart;
        let end = this.selectionEnd;
        let val = this.value;

        // 値を更新
        this.value = val.substring(0, start) + insert + val.substring(end);

        // 挿入した文字の直後にカーソルを移動
        this.selectionStart = start + insert.length + moveRight;
        this.selectionEnd = start + insert.length + moveRight;

        // フォーカスを戻す
        this.focus();

        return this.value;
    }
);

setProperty(HTMLInputElement, 'insertText',
    function(insert, moveRight = 0) {
        let start = this.selectionStart;
        let end = this.selectionEnd;
        let val = this.value;

        // 値を更新
        this.value = val.substring(0, start) + insert + val.substring(end);

        // 挿入した文字の直後にカーソルを移動
        this.selectionStart = start + insert.length + moveRight;
        this.selectionEnd = start + insert.length + moveRight;

        // フォーカスを戻す
        this.focus();

        return this.value;
    }
);

setProperty(HTMLTextAreaElement, 'getSelection',
    function() {
        let start = this.selectionStart;
        let end = this.selectionEnd;

        let left = this.value.substring(0, start);
        let center = this.value.slice(start, end);
        let right = this.value.substring(end);
        return [left, center, right];
    }
);

setProperty(HTMLTextAreaElement, 'setSelection',
    function(before, center, after) {
        // 引数が配列単体の場合にも対応
        if (Array.isArray(before))
        {
            [before, center, after] = before;
        }

        this.value = before + center + after;
        this.selectionStart = before.length;
        this.selectionEnd = before.length + center.length;
        this.focus();
    }
);

setProperty(HTMLInputElement, 'getSelection',
    function() {
        let start = this.selectionStart;
        let end = this.selectionEnd;

        let left = this.value.substring(0, start);
        let center = this.value.slice(start, end);
        let right = this.value.substring(end);
        return [left, center, right];
    }
);

setProperty(HTMLInputElement, 'setSelection',
    function(before, center, after) {
        // 引数が配列単体の場合にも対応
        if (Array.isArray(before))
        {
            [before, center, after] = before;
        }

        this.value = before + center + after;
        this.selectionStart = before.length;
        this.selectionEnd = before.length + center.length;
        this.focus();

        return this.value;
    }
);

defineGetter(HTMLTextAreaElement, 'selectionBefore',
    function() { return this.getSelection()[0]; },
    function(text) { return this.setSelection(text, this.selection, this.selectionAfter); }
);

defineGetter(HTMLTextAreaElement, 'selection',
    function() { return this.getSelection()[1]; },
    function(text) { return this.setSelection(this.selectionBefore, text, this.selectionAfter); }
);

defineGetter(HTMLTextAreaElement, 'selectionAfter',
    function() { return this.getSelection()[1]; },
    function(text) { return this.setSelection(this.selectionBefore, this.selection, text); }
);

defineGetter(HTMLInputElement, 'selectionBefore',
    function() { return this.getSelection()[0]; },
    function(text) { return this.setSelection(text, this.selection, this.selectionAfter); }
);

defineGetter(HTMLInputElement, 'selection',
    function() { return this.getSelection()[1]; },
    function(text) { return this.setSelection(this.selectionBefore, text, this.selectionAfter); }
);

defineGetter(HTMLInputElement, 'selectionAfter',
    function() { return this.getSelection()[1]; },
    function(text) { return this.setSelection(this.selectionBefore, this.selection, text); }
);

// カスタムクラス（＆幾何学図形シミュレーション）
class Typeof extends String
{
    constructor(argument)
    {
        super(argument);
        return typeof argument;
    }
}

class NullPointerException extends TypeError
{
    constructor(message = 'ぬるぽ！ｶﾞｯ！')
    {
        super(message);

        // Cannot read properties of null (reading 'toString')
        this.name = 'NullPointerException';
    }
}

class URLAllParams
{
    constructor(url = location.href)
    {
        this.url = url;
        let allParams = (this.url === location.href) ? getAllParams('arr') : this.url.getAllParams('arr');

        allParams.forEach(
            ([key, value]) => {
                this[key] = new URLParamContent(key, this.url);
            }
        );
    }

    add(...item)
    {
        (this.url === location.href) ? setParams2(...item) : this.url.setParams2(...item);
        return this.updateAll;
    }

    get updateAll()
    {
        let allParams = (this.url === location.href) ? getAllParams('arr') : this.url.getAllParams('arr');

        allParams.forEach(
            ([key, value]) => {
                this[key] = new URLParamContent(key, this.url);
            }
        );

        return this;
    }

    toString()
    {
        this.updateAll;
        let allParams = (this.url === location.href) ? getAllParams('arr') : this.url.getAllParams('arr');

        allParams = allParams.map(
            ([key, value]) => {
                return `${key}=${value}`;
            }
        );

        return '?' + allParams.join('&');
    }
}

class URLParamContent
{
    constructor(key, url = location.href)
    {
        this.key = key;
        this.url = new URL(url);
    }

    remove()
    {
        removeParams(this.key);
    }

    rename(newKey)
    {
        this.remove();
        this.key = newKey;
        return (this.url === location.href) ? setParams2([this.key, this.value]) : this.url.setParams2([this.key, this.value]);
    }

    duplicate(newKey)
    {
        return (this.url === location.href) ? setParams2([newKey, this.value]) : this.url.setParams2([newKey, this.value]);
    }

    toReplaced(search, replacer)
    {
        this.value = this.value.replace(search, replacer);
    }

    get value()
    {
        return (this.url === location.href) ? getParams2(this.key) : this.url.getParams2(this.key);
    }

    set value(newVal)
    {
        return (this.url === location.href) ? setParams2([this.key, newVal]) : this.url.setParams2([this.key, newVal]);
    }

    toString()
    {
        return `${this.key}=${this.value}`;
    }
}

class SmartWorkspaceStatus
{
    constructor()
    {
        this.name = this.userData.name;
        this.email = this.userData.email;
        this.notification = this.userData.notification;
        this.login = this.userData.login;
    }

    get isLogin()
    {
        // 経過時間を計算し、有効期限を超えているか判定
        if (this.expireNum < 0)
        {
            // 必要に応じて古いデータをクリア
            localStorage.removeItem('workspace_lastLoginTime');
            return false;
        }

        return true;
    }

    get convertedLastLogin()
    {
        let date = new Date(this.lastLogin);
        return `${date.getMonth() + 1} 月 ${date.getDate()} 日 ${date.getHours()} 時 ${date.getMinutes()} 分`;
    }

    get convertedExpireNum()
    {
        let expireMs = this.expireNum;

        // 切り捨てで変換
        let weeks = Math.floor(expireMs / 168 / 3600000);
        let days = Math.floor(expireMs / 24 / 3600000) % 7;
        let hours = Math.floor(expireMs / 3600000) % 24;
        let minutes = Math.floor(expireMs / 60000) % 60;
        let seconds = Math.floor(expireMs / 1000) % 60;
        let ms = expireMs % 1000;

        return `${weeks} 週 ${days} 日 ${hours} 時間 ${minutes} 分 ${seconds} 秒 ${ms}`;
    }

    get convertedExpireTime()
    {
        let date = new Date(this.expireTime);
        return `${date.getMonth() + 1} 月 ${date.getDate()} 日 ${date.getHours()} 時 ${date.getMinutes()} 分`;
    }

    get lastLogin()
    {
        // localStorage から最終ログイン日時（文字列）を取得
        let lastLoginStr = localStorage.getItem('workspace_lastLoginTime');

        // データがない場合は未ログイン
        if (!lastLoginStr)
        {
            return 0;
        }

        // 数値（タイムスタンプ）に変換
        return parseInt(lastLoginStr, 10);
    }

    get expireNum()
    {
        // 正の場合はログイン済み、負の場合はセッション切れ
        return this.expireTime - Date.now();
    }

    get expireTime()
    {
        // セッション有効期限（例：7日間 = 7 × 24 × 3,600,000 ミリ秒）
        let SESSION_TIME = 7 * 24 * 3600000;

        // 最終ログインのタイムスタンプがない場合は未ログインと判定
        if (!this.lastLogin)
        {
            return 0;
        }

        // セッション切れのタイムスタンプを返す
        return this.lastLogin + SESSION_TIME;
    }

    get userData()
    {
        let json = localStorage.getItem('chat_user') || '{}';
        let jsonData = json.parseJSON();
        let notifBool = (jsonData.notification === 'true' || jsonData.notification === true) ? true : false;

        return {
            name: jsonData.name || false,
            email: jsonData.email || false,
            notification: notifBool || false,
            login: this.isLogin
        };
    }

    redirect(to = 'home')
    {
        let redirectTo = to;

        if (!this.isLogin) redirectTo = 'login';

        history.replaceState('', null,
            `https://e24028.github.io/SmartWorkspace/${redirectTo || 'home'}/?room=${getParams2('room') || ''}&chatInput=${getParams2('chatInput') || ''}&selectName=${getParams2('selectName') || ''}&quiz=${getParams2('quiz') || ''}&memo=${getParams2('memo') || ''}`
        );

        setTimeout(
            function() {
                location.reload();
            }, 800
        );
    }
}

class Bomb
{
    constructor(weight)
    {
        this.weight = weight;
        console.log(`${weight}kgの爆弾を生成しました。`);
    }

    async explode(interval = 10, onTickMessage, onExplodedMessage)
    {
        console.log(onTickMessage || '💣爆弾を起爆中...');

        let blast = {
            weight: this.weight,
            message: '🎉💣ﾄﾞｯｶｰｰｰﾝ💥：' + (onExplodedMessage || `${this.weight}kgの爆弾が、${interval / 1000}秒で爆発しました。`),
            explodedAt: Date.now()
        };

        await new Promise(
            (resolve) => {
                setTimeout(
                    () => {
                        console.log(blast.message);
                        resolve(blast);
                    }, interval
                );
            }
        );

        return blast;
    }
}

class Timeout
{
    constructor(id, func, timeNum, interval = 10, argsArr)
    {
        this.id = id;
        this.func = func;
        this.startsTime = timeNum;
        this.interval = interval;
        this.args = argsArr;
    }

    toString()
    {
        return `タイマー（ID：${this.id} ･ ${this.status}）`;
    }

    clear()
    {
        return clearTimeout(this.id);
    }

    get status()
    {
        let nowTime = Date.now();
        let startsTime = this.startsTime;
        let finishTime = this.startsTime + this.interval;
        let startsStr = `あと ${(startsTime - nowTime) / 1000} 秒で開始`;
        let finishStr = `あと ${(finishTime - nowTime) / 1000} 秒で終了`;

        if (nowTime > startsTime)
        {
            startsStr = `${(nowTime - startsTime) / 1000} 秒前に開始済み`;
        }

        if (nowTime > finishTime)
        {
            finishStr = `${(nowTime - finishTime) / 1000} 秒前に終了済み`;
        }

        return `${startsStr} ･ ${finishStr}`;
    }
}

class Space extends Array
{
    constructor(...elements)
    {
        super(...elements);
    }

    toString()
    {
        if (this.length === 0)
        {
            return '作業平面';
        } else {
            return `作業平面[[${this.join('], [')}]]`;
        }
    }
}

class Point extends Array
{
    constructor(xPos, yPos, customName)
    {
        super(xPos, yPos, customName);
    }

    toString()
    {
        let nameFormat = this[2] || '点';
        return `${nameFormat}(${this[0]}, ${this[1]})`;
    }
}

class Line
{
    constructor(p1, p2, customName)
    {
        this.p1 = p1;
        this.p2 = p2;
        this.customName = customName;
    }

    toString()
    {
        return this.直線式.toString();
    }

    get 長さ()
    {
        let [x1, y1] = this.p1;
        let [x2, y2] = this.p2;
        let xDiff = x2 - x1;
        let yDiff = y2 - y1;

        return Math.sqrt((xDiff * xDiff) + (yDiff * yDiff));
    }

    get 中点()
    {
        let [x1, y1] = this.p1;
        let [x2, y2] = this.p2;
        let xPos = (x1 + x2) / 2;
        let yPos = (y1 + y2) / 2;

        return new Point(xPos, yPos, 'M');
    }

    get 直線式()
    {
        let [x1, y1] = this.p1;
        let [x2, y2] = this.p2;

        // y軸に平行な直線（x = [一定]）の場合
        if (x1 === x2)
        {
            throw new Error("y軸に平行な直線のため、傾きとy切片を定義できません。");
        }

        let a = (y2 - y1) / (x2 - x1);
        let b = y1 - a * x1;

        return new Formula(0, a, b, this.customName);
    }

    分点(num1 = 0, num2 = 0)
    {
        let [x1, y1] = this.p1;
        let [x2, y2] = this.p2;

        if (num1 + num2 === 0)
        {
            throw new Error("0除算エラー");
        }

        let percent = num1 / (num1 + num2);
        let xDiff = x2 - x1;
        let yDiff = y2 - y1;
        let x = x1 + (xDiff * percent);
        let y = y1 + (yDiff * percent);

        return new Point(x, y, 'P');
    }
}

class Angle
{
    constructor(p1, center, p2)
    {
        this.p1 = p1;
        this.center = center;
        this.p2 = p2;
    }

    toString()
    {
        return this.角度;
    }

    get 角度()
    {
        let [x1, y1] = this.p1;
        let [xd, yd] = this.center;
        let [x2, y2] = this.p2;

        // center から p1, p2 へのベクトルを計算
        let v1x = x1 - xd;
        let v1y = y1 - yd;
        let v2x = x2 - xd;
        let v2y = y2 - yd;

        // ベクトルの角度差（度数法）を即座に計算
        let diffDeg = (Math.atan2(v2y, v2x) - Math.atan2(v1y, v1x)) * (180 / Math.PI);

        // 剰余を使って -180度〜180度の範囲に変換
        return ((diffDeg + 180) % 360 + 360) % 360 - 180;
    }
}

class Triangle
{
    constructor(p1, p2, p3)
    {
        this.p1 = p1;
        this.p2 = p2;
        this.p3 = p3;
    }

    toString()
    {
        return `三角形[[${this.p1}], [${this.p2}], [${this.p3}]]`;
    }

    get isLine()
    {
        let [x1, y1] = this.p1;
        let [x2, y2] = this.p2;
        let [x3, y3] = this.p3;

        // 3点が同一直線上にあるか判定（外積 = 0）
        let area2 = x1 * (y2 - y3) + x2 * (y3 - y1) + x3 * (y1 - y2);

        return (Math.abs(area2) < 1e-9);
    }

    get 垂心()
    {
        let [x1, y1] = this.p1;
        let [x2, y2] = this.p2;
        let [x3, y3] = this.p3;

        if (this.isLine)
        {
            throw new Error("直線です。");
        }

        // AからBCへの垂線：(x3 - x2)(x - x1) + (y3 - y2)(y - y1) = 0
        // BからCAへの垂線：(x1 - x3)(x - x2) + (y1 - y3)(y - y2) = 0
        let a1 = x3 - x2;
        let b1 = y3 - y2;
        let c1 = a1 * x1 + b1 * y1;
        let a2 = x1 - x3;
        let b2 = y1 - y3;
        let c2 = a2 * x2 + b2 * y2;
        let det = a1 * b2 - a2 * b1;
        let xPos = (c1 * b2 - c2 * b1) / det;
        let yPos = (a1 * c2 - a2 * c1) / det;

        return new Point(xPos, yPos, 'H');
    }

    get 重心()
    {
        let [x1, y1] = this.p1;
        let [x2, y2] = this.p2;
        let [x3, y3] = this.p3;

        if (this.isLine)
        {
            throw new Error("直線です。");
        }

        let xPos = (x1 + x2 + x3) / 3;
        let yPos = (y1 + y2 + y3) / 3;

        return new Point(xPos, yPos, 'O');
    }

    get 角()
    {
        return [
            new Angle(this.p1, this.p2, this.p3),
            new Angle(this.p2, this.p1, this.p3),
            new Angle(this.p1, this.p3, this.p2)
        ];
    }

    get 辺()
    {
        return [
            new Line(this.p1, this.p2),
            new Line(this.p2, this.p3),
            new Line(this.p3, this.p1)
        ];
    }

    get 点()
    {
        return [this.p1, this.p2, this.p3];
    }

    get 面積()
    {
        let [L1, L2, L3] = this.辺.map((line) => line.長さ);

        if (this.isLine)
        {
            throw new Error("直線です。");
        }

        // P2とP3を結ぶ線分を底辺に、高さを求める
        if (L2 === 0 || L1 + L3 <= L2 || L1 + L2 <= L3 || L2 + L3 <= L1)
        {
            return 0;
        }

        let x = (L1 * L1 - L3 * L3 + L2 * L2) / (2 * L2);
        let h = Math.sqrt(Math.max(0, L1 * L1 - x * x));
        return (L2 * h) / 2;
    }
}

class Formula
{
    constructor(x2, x, num, customName)
    {
        this.x2 = x2;
        this.x = x;
        this.num = num;
        this.customName = customName;
    }

    toString()
    {
        let arr = [];

        if (this.x2 !== 0)
        {
            if (this.x2 === 1)
            {
                arr.push("x²");
            } else if (this.x2 === -1) {
                arr.push("-x²");
            } else {
                arr.push(`${this.x2}x²`);
            }
        }

        if (this.x !== 0)
        {
            if (this.x === 1)
            {
                arr.push("x");
            } else if (this.x === -1) {
                arr.push("-x");
            } else {
                arr.push(`${this.x}x`);
            }
        }

        if (this.num !== 0 || arr.length === 0)
        {
            arr.push(this.num);
        }

        let nameFormat = this.customName ? `${this.customName}: ` : '';
        return nameFormat + "y = " + arr.join(" + ").replace(/\+ \-/g, "- ");
    }
}

let 作業平面 = new Space();
let sw = new SmartWorkspaceStatus();
let paramsManager = new URLAllParams(location.href);
console.log(`javascript.js（${js.version}）が読み込まれました！`);
