export const calculateMetrics = (sequence, totalSeekTime) => {
  const averageSeekTime = sequence.length > 1 ? (totalSeekTime / (sequence.length - 1)).toFixed(2) : 0;
  // Throughput: Assuming 1 step = 1 unit of time for simplicity, 
  // Throughput = (number of requests) / (total seek time) 
  // (In a real disk, throughput depends on rotational latency etc., we'll just use a basic metric here)
  const throughput = totalSeekTime > 0 ? ((sequence.length - 1) / totalSeekTime).toFixed(4) : 0;

  return { averageSeekTime, throughput };
};

export const parseRequests = (reqString) => {
  if (!reqString.trim()) return [];
  const reqs = reqString.split(',').map(s => parseInt(s.trim(), 10)).filter(n => !isNaN(n) && n >= 0);
  return reqs;
};
