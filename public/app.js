import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js';
import { getDatabase, onValue, ref } from 'https://www.gstatic.com/firebasejs/10.12.5/firebase-database.js';

const firebaseConfig = {
  apiKey: 'AIzaSyAvo2-aTHpDdnzNvD4aOp5o16KBQaR9OlU',
  authDomain: 'yikai-shared.firebaseapp.com',
  databaseURL: 'https://yikai-shared-default-rtdb.asia-southeast1.firebasedatabase.app',
  projectId: 'yikai-shared',
  storageBucket: 'yikai-shared.firebasestorage.app',
  messagingSenderId: '798549808274',
  appId: '1:798549808274:web:ef37e35a097fd46405c24b'
};

const EXPIRY_MS = 15 * 60 * 1000;

const app = initializeApp(firebaseConfig);
const database = getDatabase(app);
const codeRef = ref(database, '/netflix/code');

const codeValue = document.querySelector('#codeValue');
const timeValue = document.querySelector('#timeValue');
const statusValue = document.querySelector('#statusValue');
const copyButton = document.querySelector('#copyButton');
const toast = document.querySelector('#toast');

let currentCode = '';
let currentTime = 0;
let toastTimer = null;

onValue(
  codeRef,
  function (snapshot) {
    const data = snapshot.val();

    if (!data || !data.code || !data.time) {
      setEmptyState();
      return;
    }

    currentCode = String(data.code);
    currentTime = Number(data.time);
    renderCode();
  },
  function () {
    codeValue.textContent = '------';
    timeValue.textContent = '讀取失敗';
    statusValue.textContent = '請檢查 Firebase Rules';
    statusValue.classList.add('expired');
  }
);

copyButton.addEventListener('click', async function () {
  if (!currentCode || isExpired()) {
    return;
  }

  try {
    await navigator.clipboard.writeText(currentCode);
    showToast('已複製');
  } catch (error) {
    fallbackCopy(currentCode);
    showToast('已複製');
  }
});

setInterval(function () {
  if (currentCode && currentTime) {
    renderCode();
  }
}, 10000);

function renderCode() {
  codeValue.textContent = currentCode;
  timeValue.textContent = formatTime(currentTime);

  if (isExpired()) {
    statusValue.textContent = '已過期';
    statusValue.classList.add('expired');
    copyButton.setAttribute('aria-label', '驗證碼已過期');
    return;
  }

  statusValue.textContent = '按一下即可複製';
  statusValue.classList.remove('expired');
  copyButton.setAttribute('aria-label', '複製驗證碼 ' + currentCode);
}

function setEmptyState() {
  currentCode = '';
  currentTime = 0;
  codeValue.textContent = '------';
  timeValue.textContent = '尚未收到';
  statusValue.textContent = '等待 Netflix 驗證信';
  statusValue.classList.remove('expired');
}

function isExpired() {
  return Date.now() - currentTime > EXPIRY_MS;
}

function formatTime(time) {
  return new Intl.DateTimeFormat('zh-TW', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  }).format(new Date(time));
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');

  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(function () {
    toast.classList.remove('show');
  }, 1400);
}

function fallbackCopy(text) {
  const input = document.createElement('textarea');
  input.value = text;
  input.setAttribute('readonly', '');
  input.style.position = 'fixed';
  input.style.opacity = '0';
  document.body.appendChild(input);
  input.select();
  document.execCommand('copy');
  document.body.removeChild(input);
}
