// One task at a time; schedule the next attempt only after this attempt completes.
export function startSchedule(task: () => Promise<void>, interval: number, onError: () => void) {
  let stopped = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const run = async () => {
    try {await task();} catch {onError();}
    if (!stopped) timer = setTimeout(() => {void run();}, interval);
  };
  timer = setTimeout(() => {void run();}, interval);
  return () => {stopped = true; if (timer) clearTimeout(timer);};
}
