import type { GetPageContextMessage, MessageResponse, PageContext } from './types';

function sanitizeText(value: string): string {
  return value.replace(/\s+/g, ' ').trim();
}

chrome.runtime.onMessage.addListener((message: unknown, _sender, sendResponse: (response: MessageResponse<PageContext>) => void) => {
  if (!message || typeof message !== 'object') {
    sendResponse({ ok: false, error: '无效消息' });
    return true;
  }

  const typedMessage = message as GetPageContextMessage;
  if (typedMessage.type !== 'GET_PAGE_CONTEXT') {
    sendResponse({ ok: false, error: '不支持的消息类型' });
    return true;
  }

  try {
    const selection = window.getSelection?.()?.toString() ?? '';
    const body = document.body;
    const bodyText = body?.innerText ?? '';
    const text = sanitizeText(bodyText).slice(0, 5000);

    const pageContext: PageContext = {
      title: document.title || '无标题',
      url: window.location.href,
      selection: sanitizeText(selection).slice(0, 2000),
      text: text || '当前页面没有可读取的正文内容。'
    };

    sendResponse({ ok: true, data: pageContext });
  } catch (error) {
    const messageText = error instanceof Error ? error.message : '读取页面上下文失败';
    sendResponse({ ok: false, error: messageText });
  }

  return true;
});
