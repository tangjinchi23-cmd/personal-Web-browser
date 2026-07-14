import React, { useEffect, useMemo, useState } from 'react';
import ReactDOM from 'react-dom/client';
import './styles.css';
import type { PageContext, TaskLog, TaskStatus } from './types';

const DEFAULT_ERROR = '当前页面不支持扩展读取，请打开一个普通的 HTTP 或 HTTPS 网页。';

function SidePanelApp() {
  const [pageContext, setPageContext] = useState<PageContext | null>(null);
  const [task, setTask] = useState('');
  const [status, setStatus] = useState<TaskStatus>('idle');
  const [logs, setLogs] = useState<TaskLog[]>([]);
  const [error, setError] = useState('');

  const previewText = useMemo(() => {
    if (!pageContext?.text) {
      return '暂无内容';
    }
    return pageContext.text.length > 800 ? `${pageContext.text.slice(0, 800)}…` : pageContext.text;
  }, [pageContext]);

  const addLog = (text: string) => {
    setLogs((current) => [...current, { id: Date.now() + Math.random(), text }]);
  };

  const readPageContext = async () => {
    setError('');
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (!tab?.id) {
        setPageContext(null);
        setError('未找到当前标签页。');
        return false;
      }

      const url = tab.url || '';
      if (!url || /^chrome:\/\//.test(url) || /^chrome-extension:\/\//.test(url) || url.includes('chrome.google.com/webstore')) {
        setPageContext(null);
        setError(DEFAULT_ERROR);
        return false;
      }

      const response = await new Promise<unknown>((resolve) => {
        chrome.tabs.sendMessage(tab.id!, { type: 'GET_PAGE_CONTEXT' }, (result) => {
          if (chrome.runtime.lastError) {
            resolve({ ok: false, error: chrome.runtime.lastError.message || '内容脚本未响应。' });
            return;
          }
          resolve(result);
        });
      });

      const payload = response as { ok?: boolean; data?: PageContext; error?: string };
      if (!payload || !payload.ok || !payload.data) {
        throw new Error(payload?.error || '内容脚本未返回有效数据。');
      }

      setPageContext(payload.data);
      addLog('已获取页面上下文');
      return true;
    } catch (runtimeError) {
      const message = runtimeError instanceof Error ? runtimeError.message : '读取页面失败';
      setPageContext(null);
      setError(message || DEFAULT_ERROR);
      return false;
    }
  };

  useEffect(() => {
    void readPageContext();
  }, []);

  const handleRunDemo = async () => {
    if (!task.trim()) {
      setStatus('error');
      setError('请输入任务描述。');
      return;
    }

    setStatus('running');
    setError('');
    setLogs([]);
    addLog('正在读取当前页面');
    const ok = await readPageContext();
    if (!ok) {
      setStatus('error');
      return;
    }
    addLog('已获取页面上下文');
    addLog('MVP 演示完成，尚未接入模型');
    setStatus('success');
  };

  return (
    <div className="panel">
      <header className="header">
        <div>
          <h1>AI Browser Agent</h1>
          <div className="pill">MVP</div>
        </div>
        <p>读取当前网页，并为后续 Agent 执行提供上下文。</p>
      </header>

      <section className="card">
        <div className="card-header">
          <h2>当前页面</h2>
          <button type="button" onClick={() => void readPageContext()}>
            重新读取页面
          </button>
        </div>
        {error ? <div className="error">{error}</div> : null}
        {pageContext ? (
          <div className="context-list">
            <div><strong>标题</strong><div>{pageContext.title}</div></div>
            <div><strong>URL</strong><div className="break-word">{pageContext.url}</div></div>
            <div><strong>选中内容</strong><div className="break-word">{pageContext.selection || '未选中任何文字'}</div></div>
            <div><strong>正文预览</strong><div className="break-word">{previewText}</div></div>
          </div>
        ) : (
          <div className="empty">暂无页面上下文</div>
        )}
      </section>

      <section className="card">
        <h2>Agent 任务</h2>
        <textarea
          value={task}
          onChange={(event) => setTask(event.target.value)}
          placeholder="例如：总结当前页面，或者提取页面中的产品名称和价格"
          rows={4}
        />
        <button type="button" className="primary" onClick={() => void handleRunDemo()} disabled={status === 'running'}>
          运行演示
        </button>
      </section>

      <section className="card">
        <div className="card-header">
          <h2>执行状态</h2>
          <div className={`status ${status}`}>{statusText(status)}</div>
        </div>
        <ul className="logs">
          {logs.length === 0 ? <li>等待任务...</li> : logs.map((log) => <li key={log.id}>{log.text}</li>)}
        </ul>
        {pageContext ? (
          <div className="result-box">
            <div><strong>任务</strong><div>{task || '未输入任务'}</div></div>
            <div><strong>页面标题</strong><div>{pageContext.title}</div></div>
            <div><strong>页面 URL</strong><div className="break-word">{pageContext.url}</div></div>
            <div><strong>正文字符数</strong><div>{pageContext.text.length}</div></div>
          </div>
        ) : null}
      </section>
    </div>
  );
}

function statusText(status: TaskStatus): string {
  switch (status) {
    case 'running':
      return '执行中';
    case 'success':
      return '已完成';
    case 'error':
      return '执行失败';
    default:
      return '等待任务';
  }
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <SidePanelApp />
  </React.StrictMode>
);
