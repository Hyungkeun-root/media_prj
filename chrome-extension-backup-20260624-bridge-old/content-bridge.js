const MP_SERVER = "http://127.0.0.1:9110";

async function mpPoll() {
  try {
    const res = await fetch(`${MP_SERVER}/api/bridge/poll`, { cache: "no-store" });
    const data = await res.json();
    if (data.task) await mpRunTask(data.task);
  } catch (_) {
  } finally {
    setTimeout(mpPoll, 500);
  }
}

async function mpRunTask(task) {
  let result = { id: task.id, ok: false };
  try {
    result = await chrome.runtime.sendMessage({ type: "mp-run-task", task });
  } catch (error) {
    result.error = String(error && error.message ? error.message : error);
  }
  await fetch(`${MP_SERVER}/api/bridge/result`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(result)
  });
}

mpPoll();
