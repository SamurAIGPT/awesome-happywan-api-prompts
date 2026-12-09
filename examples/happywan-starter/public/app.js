const form = document.querySelector('#job');
const status = document.querySelector('#status');
const video = document.querySelector('#video');
const submit = form.querySelector('button');
const resume = document.querySelector('#resume');
const active = new Set(['queued', 'pending', 'processing']);
let requestId;

async function callApi(path, options = {}) {
  const headers = new Headers(options.headers);
  if (form.elements.token.value) headers.set('authorization', 'Bearer ' + form.elements.token.value);
  const response = await fetch('/api/happywan' + path, { ...options, headers });
  const body = await response.json();
  if (!response.ok) throw new Error(body.error || 'Request failed.');
  return body;
}

async function poll() {
  for (let attempt = 0; attempt < 60; attempt += 1) {
    await new Promise((resolve) => setTimeout(resolve, 5000));
    const job = await callApi('?request_id=' + encodeURIComponent(requestId));
    status.textContent = 'Job ' + requestId + ' · ' + job.status;
    if (active.has(job.status)) continue;
    if (job.mock && job.status === 'completed') {
      status.textContent = 'Mock job completed. No video was generated.';
    } else if (job.status === 'completed') {
      video.src = job.outputs[0];
      video.hidden = false;
    }
    requestId = undefined;
    return;
  }
  status.textContent = 'The job is still running. Check again to continue polling.';
}

async function run(operation) {
  submit.disabled = true;
  resume.hidden = true;
  try {
    await operation();
  } catch (error) {
    status.textContent = error.message;
  } finally {
    resume.hidden = !requestId;
    submit.disabled = Boolean(requestId);
  }
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  run(async () => {
    video.hidden = true;
    video.removeAttribute('src');
    video.load();
    status.textContent = 'Submitting…';
    const fields = new FormData(form);
    const job = await callApi('', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        prompt: fields.get('prompt'),
        duration: Number(fields.get('duration')),
        resolution: fields.get('resolution'),
        audio: fields.has('audio'),
      }),
    });
    requestId = job.request_id;
    status.textContent = 'Job ' + requestId + ' · ' + job.status;
    await poll();
  });
});

resume.addEventListener('click', () => run(poll));
