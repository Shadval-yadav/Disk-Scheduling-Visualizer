export const fcfs = (requests, initialHead) => {
  let sequence = [initialHead, ...requests];
  let totalSeekTime = 0;
  let steps = [];

  for (let i = 0; i < requests.length; i++) {
    const from = sequence[i];
    const to = sequence[i + 1];
    const distance = Math.abs(to - from);
    totalSeekTime += distance;
    steps.push({ from, to, distance, stepCount: i + 1 });
  }

  return { sequence, totalSeekTime, steps };
};
