export const scan = (requests, initialHead, diskSize, direction) => {
  let sequence = [initialHead];
  let totalSeekTime = 0;
  let steps = [];
  
  let left = [], right = [];
  
  for (let req of requests) {
    if (req < initialHead) left.push(req);
    else right.push(req);
  }
  
  left.sort((a, b) => a - b);
  right.sort((a, b) => a - b);
  
  let currentHead = initialHead;
  let runSequence = [];
  
  if (direction === "Left") {
    left.reverse();
    runSequence = [...left];
    if (left.length > 0 || right.length > 0) runSequence.push(0);
    runSequence.push(...right);
  } else {
    runSequence = [...right];
    if (left.length > 0 || right.length > 0) runSequence.push(diskSize - 1);
    left.reverse();
    runSequence.push(...left);
  }
  
  for (let nextHead of runSequence) {
    sequence.push(nextHead);
    const distance = Math.abs(currentHead - nextHead);
    totalSeekTime += distance;
    steps.push({ from: currentHead, to: nextHead, distance, stepCount: sequence.length - 1 });
    currentHead = nextHead;
  }
  
  return { sequence, totalSeekTime, steps };
};
