chrome.runtime.onInstalled.addListener(() => {
  void chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true }).catch((error: unknown) => {
    console.error('Failed to set side panel behavior', error);
  });
});

chrome.action.onClicked.addListener(async (tab) => {
  try {
    await chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true });
    if (typeof tab.id === 'number' && typeof tab.windowId === 'number') {
      await chrome.sidePanel.open({ tabId: tab.id, windowId: tab.windowId });
    } else if (typeof tab.id === 'number') {
      await chrome.sidePanel.open({ tabId: tab.id });
    }
  } catch (error) {
    console.error('Failed to open side panel', error);
  }
});
