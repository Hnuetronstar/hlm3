const lessonRoot = new URL('./', import.meta.url);
let student = null;
let confirmed = false;
let generation = 0;
let pending = null;
let snapshotKey;
const listeners = new Set();

function notify() {
  for (const listener of listeners) {
    try { listener(getIdentity()); } catch (error) { console.error(error); }
  }
}

export function getIdentity() {
  return { confirmed, student: student ? structuredClone(student) : null };
}

export function subscribeIdentity(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export async function refreshIdentity() {
  const current = ++generation;
  pending?.abort();
  const controller = new AbortController();
  pending = controller;
  student = null;
  confirmed = false;
  notify();
  try {
    const response = await fetch(new URL('_identity', lessonRoot), {
      credentials: 'same-origin',
      cache: 'no-store',
      signal: controller.signal
    });
    if (!response.ok) throw new Error('身份读取失败：' + response.status);
    const identity = await response.json();
    if (current !== generation) return getIdentity();
    student = identity.student ?? null;
    confirmed = true;
    notify();
  } catch (error) {
    if (current === generation && error.name !== 'AbortError') {
      student = null;
      confirmed = false;
      notify();
    }
  } finally {
    if (current === generation) pending = null;
  }
  return getIdentity();
}

export function requestLessonLogin() {
  const frame = window.frameElement;
  if (!frame) return false;
  frame.dispatchEvent(new CustomEvent('rdfz:lesson-identity'));
  return true;
}

function stable(value) {
  if (Array.isArray(value)) return value.map(stable);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.keys(value).sort().map(key => [key, stable(value[key])]));
  }
  return value;
}

window.addEventListener('message', event => {
  if (event.source !== window.parent || event.origin !== location.origin) return;
  if (event.data?.type !== 'rdfz:lesson-identity-changed') return;
  const key = JSON.stringify(stable(event.data.student ?? null));
  if (key === snapshotKey) return;
  snapshotKey = key;
  void refreshIdentity();
});

// 先安装监听，再异步确认；身份读取和快照均不会打开登录框。
void refreshIdentity();
