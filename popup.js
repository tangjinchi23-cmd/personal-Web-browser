document.addEventListener('DOMContentLoaded', () => {
  const messageEl = document.getElementById('message');
  const refreshBtn = document.getElementById('refreshBtn');

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function updatePageInfo() {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const tab = tabs[0];
      if (!tab) {
        messageEl.innerHTML = '无法读取当前页面。';
        return;
      }

      const title = tab.title || '无标题';
      const url = tab.url || '无地址';
      messageEl.innerHTML = `
        <strong>标题：</strong>${escapeHtml(title)}<br />
        <strong>地址：</strong>${escapeHtml(url)}
      `;
    });
  }

  refreshBtn.addEventListener('click', updatePageInfo);
  updatePageInfo();
});
