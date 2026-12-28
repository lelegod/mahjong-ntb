// Spreads jobs over the CPU cores. Each job is one round and carries its own seed, so results do not depend on core count.
import { Worker } from 'node:worker_threads';
import { availableParallelism } from 'node:os';
export const cores = () => Math.max(1, Math.min(+process.env.CORES || availableParallelism(), 16));
export function pool(jobs, onResult) {
  return new Promise((resolve, reject) => {
    const n = Math.min(cores(), jobs.length); let next = 0, done = 0;
    if (!jobs.length) return resolve();
    const workers = Array.from({ length: n }, () => {
      const w = new Worker(new URL('./worker.js', import.meta.url));
      const feed = () => { const batch = jobs.slice(next, next += 8); if (batch.length) w.postMessage(batch); };
      w.on('message', out => { for (const r of out) onResult(r); done += out.length; if (done === jobs.length) { workers.forEach(x => x.terminate()); resolve(); } else feed(); });
      w.on('error', e => { workers.forEach(x => x.terminate()); reject(e); });
      feed(); return w;
    });
  });
}
