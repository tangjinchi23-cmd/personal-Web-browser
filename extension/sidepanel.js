const taskInput = document.getElementById('taskInput');
const startBtn = document.getElementById('startBtn');
const stopBtn = document.getElementById('stopBtn');
const stepList = document.getElementById('stepList');
const resultBox = document.getElementById('resultBox');

let isRunning = false;
let stepCounter = 0;

function appendStep(text, type = 'info') {
  stepCounter += 1;
  const item = document.createElement('li');
  item.textContent = `[${stepCounter}] ${text}`;
  item.dataset.type = type;
  stepList.appendChild(item);
}

function setBusy(value) {
  startBtn.disabled = value;
  stopBtn.disabled = !value;
  startBtn.textContent = value ? '执行中...' : '开始执行';
}

async function runTask() {
  const task = taskInput.value.trim();
  if (!task) {
    resultBox.textContent = '请输入任务描述。';
    return;
  }

  if (isRunning) {
    return;
  }

  isRunning = true;
  setBusy(true);
  stepList.innerHTML = '';
  stepCounter = 0;
  resultBox.textContent = '正在处理...';

  appendStep(`收到任务: ${task}`);
  appendStep('正在连接本地 Agent 服务...');

  try {
    const response = await fetch('http://127.0.0.1:3001/execute', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ task, source: 'sidepanel' })
    });

    if (!response.ok) {
      throw new Error(`服务返回错误: ${response.status}`);
    }

    const data = await response.json();
    appendStep('服务已返回结果');
    resultBox.textContent = JSON.stringify(data, null, 2);
  } catch (error) {
    appendStep(`执行失败: ${error.message}`, 'error');
    resultBox.textContent = `执行失败: ${error.message}`;
  } finally {
    isRunning = false;
    setBusy(false);
  }
}

stopBtn.addEventListener('click', () => {
  if (!isRunning) {
    return;
  }

  isRunning = false;
  appendStep('任务已停止', 'warning');
  setBusy(false);
});

startBtn.addEventListener('click', runTask);

setBusy(false);
appendStep('插件骨架已就绪，等待任务输入。');
