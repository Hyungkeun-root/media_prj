import json
import threading
import time
import uuid


_tasks = []
_results = {}
_last_poll_at = 0.0
_completed_count = 0
_lock = threading.Lock()
_condition = threading.Condition(_lock)


def bridge_fetch(url, method="GET", headers=None, body=None, timeout=20.0):
    with _lock:
        if not _last_poll_at or time.time() - _last_poll_at > 10:
            raise RuntimeError("MediaPortal Bridge is not connected")

    task_id = uuid.uuid4().hex
    task = {
        "id": task_id,
        "url": url,
        "method": method,
        "headers": headers or {},
        "body": body.decode("utf-8") if isinstance(body, bytes) else body,
        "createdAt": time.time(),
    }
    deadline = time.time() + timeout
    with _condition:
        _tasks.append(task)
        _condition.notify_all()
        while time.time() < deadline:
            result = _results.pop(task_id, None)
            if result is not None:
                if result.get("ok"):
                    return result.get("body", "")
                raise RuntimeError(result.get("error") or "Bridge fetch failed")
            _condition.wait(timeout=0.5)
    raise TimeoutError("MediaPortal Bridge timed out")


def handle_bridge_api(handler, parsed_url):
    if parsed_url.path == "/api/bridge/poll":
        global _last_poll_at
        with _condition:
            _last_poll_at = time.time()
            task = _tasks.pop(0) if _tasks else None
        _send_json(handler, 200, {"task": task})
        return True

    if parsed_url.path == "/api/bridge/result":
        global _completed_count
        length = int(handler.headers.get("Content-Length", "0") or "0")
        payload = json.loads(handler.rfile.read(length).decode("utf-8") or "{}")
        task_id = payload.get("id")
        if not task_id:
            _send_json(handler, 400, {"error": "Missing task id"})
            return True
        with _condition:
            _results[task_id] = payload
            _completed_count += 1
            _condition.notify_all()
        _send_json(handler, 200, {"ok": True})
        return True

    if parsed_url.path == "/api/bridge/status":
        with _lock:
            pending = len(_tasks)
            last_poll_at = _last_poll_at
            completed = _completed_count
        _send_json(handler, 200, {
            "ok": True,
            "pending": pending,
            "completed": completed,
            "bridgeConnected": last_poll_at > 0 and time.time() - last_poll_at < 10,
            "lastPollAgoSec": round(time.time() - last_poll_at, 1) if last_poll_at else None,
        })
        return True

    return False


def _send_json(handler, status, payload):
    data = json.dumps(payload, ensure_ascii=False).encode("utf-8")
    handler.send_response(status)
    handler.send_header("Content-Type", "application/json; charset=utf-8")
    handler.send_header("Access-Control-Allow-Origin", "*")
    handler.end_headers()
    handler.wfile.write(data)
