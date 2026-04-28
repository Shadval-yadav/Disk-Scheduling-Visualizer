export const sstf = (requests, initialHead) => {
  let sequence = [initialHead];
  let totalSeekTime = 0;
  let steps = [];
  let currentHead = initialHead;
  
  let remainingRequests = [...requests];
  
  while (remainingRequests.length > 0) {
    let closestIndex = 0;
    let minDistance = Math.abs(currentHead - remainingRequests[0]);
    
    for (let i = 1; i < remainingRequests.length; i++) {
      const distance = Math.abs(currentHead - remainingRequests[i]);
      if (distance < minDistance) {
        minDistance = distance;
        closestIndex = i;
      }
    }
    
    const nextHead = remainingRequests[closestIndex];
    sequence.push(nextHead);
    totalSeekTime += minDistance;
    steps.push({ from: currentHead, to: nextHead, distance: minDistance, stepCount: sequence.length - 1 });
    
    currentHead = nextHead;
    remainingRequests.splice(closestIndex, 1);
  }
  
  return { sequence, totalSeekTime, steps };
};
