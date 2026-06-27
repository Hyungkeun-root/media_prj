const MP_SERVER = "http://127.0.0.1:9110";
const POLL_DELAY_MS = 500;
const ERROR_DELAY_MS = 1500;
let busy = false;

function setStatus(text) {
  const el = document.getElementById("status");
  if (el) el.textContent = text;
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function pollLoop() {
  if (busy) {
    setTimeout(pollLoop, POLL_DELAY_MS);
    return;
  }
  try {
    const res = await fetch(`${MP_SERVER}/api/bridge/poll`, { cache: "no-store" });
    const data = await res.json();
    if (data.task) {
      busy = true;
      await runTaskAndPost(data.task);
      busy = false;
      setTimeout(pollLoop, 100);
      return;
    }
    setStatus(`연결됨 ${new Date().toLocaleTimeString()}`);
    setTimeout(pollLoop, POLL_DELAY_MS);
  } catch (error) {
    setStatus(`서버 연결 실패: ${error && error.message ? error.message : error}`);
    setTimeout(pollLoop, ERROR_DELAY_MS);
  }
}

async function runTaskAndPost(task) {
  let result = { id: task && task.id, ok: false };
  try {
    setStatus(`처리 중: ${task.url}`);
    result = await chrome.runtime.sendMessage({ type: "mp-run-task", task });
    if (!result) {
      result = { id: task.id, ok: false, error: "No result returned from background" };
    }
  } catch (error) {
    result = {
      id: task && task.id,
      ok: false,
      error: error && error.message ? error.message : String(error)
    };
  }

  try {
    await fetch(`${MP_SERVER}/api/bridge/result`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(result)
    });
    setStatus(result.ok ? "완료" : `실패: ${result.error || "unknown"}`);
  } catch (error) {
    setStatus(`결과 전송 실패: ${error && error.message ? error.message : error}`);
  }
}

pollLoop();
