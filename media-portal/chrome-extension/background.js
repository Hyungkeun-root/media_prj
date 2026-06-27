const TAB_TIMEOUT_MS = 15000;
const TAB_STABLE_DELAY_MS = 700;

function waitForTabComplete(tabId) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      chrome.tabs.onUpdated.removeListener(listener);
      reject(new Error("Tab load timed out"));
    }, TAB_TIMEOUT_MS);

    function listener(updatedTabId, info) {
      if (updatedTabId !== tabId || info.status !== "complete") return;
      clearTimeout(timer);
      chrome.tabs.onUpdated.removeListener(listener);
      resolve();
    }

    chrome.tabs.onUpdated.addListener(listener);
  });
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function createTab(url) {
  return new Promise((resolve, reject) => {
    chrome.tabs.create({ url, active: false }, (tab) => {
      const err = chrome.runtime.lastError;
      if (err) reject(new Error(err.message));
      else resolve(tab);
    });
  });
}

async function executeInTab(tabId, func, args = []) {
  const frames = await chrome.scripting.executeScript({
    target: { tabId },
    func,
    args
  });
  return frames && frames[0] ? frames[0].result : null;
}

async function closeTab(tabId) {
  try {
    await chrome.tabs.remove(tabId);
  } catch (_) {
  }
}

async function runTask(task) {
  let tab;
  const result = { id: task.id, ok: false };
  try {
    const method = (task.method || "GET").toUpperCase();
    tab = await createTab(method === "POST" ? new URL(task.url).origin : task.url);
    await waitForTabComplete(tab.id);
    await delay(TAB_STABLE_DELAY_MS);

    if (method === "POST") {
      const postResult = await executeInTab(tab.id, async (url, headers, body) => {
        const response = await fetch(url, {
          method: "POST",
          headers: headers || {},
          body,
          credentials: "include",
          cache: "no-store",
          redirect: "follow"
        });
        return {
          status: response.status,
          finalUrl: response.url,
          body: await response.text(),
          ok: response.ok
        };
      }, [task.url, task.headers || {}, task.body || null]);
      Object.assign(result, postResult);
    } else {
      const pageResult = await executeInTab(tab.id, () => ({
        status: 200,
        finalUrl: location.href,
        body: document.documentElement.outerHTML,
        ok: true
      }));
      Object.assign(result, pageResult);
    }
  } catch (error) {
    result.error = String(error && error.message ? error.message : error);
  } finally {
    if (tab && tab.id) await closeTab(tab.id);
  }
  return result;
}

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (!message || message.type !== "mp-run-task" || !message.task) return false;
  runTask(message.task).then(sendResponse).catch((error) => {
    sendResponse({
      id: message.task.id,
      ok: false,
      error: error && error.message ? error.message : String(error)
    });
  });
  return true;
});
