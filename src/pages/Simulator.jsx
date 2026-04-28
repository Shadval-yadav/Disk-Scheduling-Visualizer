import React, { useState, useEffect, useRef } from 'react';
import toast from 'react-hot-toast';
import { Play, Pause, RotateCcw, FastForward, Activity, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Select } from '../components/ui/select';
import DiskChart from '../components/charts/DiskChart';
import { fcfs } from '../algorithms/fcfs';
import { sstf } from '../algorithms/sstf';
import { scan } from '../algorithms/scan';
import { cscan } from '../algorithms/cscan';
import { calculateMetrics, parseRequests } from '../utils/calculations';

const algorithms = {
  FCFS: fcfs,
  SSTF: sstf,
  SCAN: scan,
  'C-SCAN': cscan
};

const algoDescriptions = {
  FCFS: "Processes requests in the exact order they arrive, regardless of distance. Simple, but can lead to long seek times.",
  SSTF: "Always selects the pending request closest to the current head position. Reduces seek time but can cause starvation for distant requests.",
  SCAN: "The disk arm sweeps to one end of the disk servicing requests, and then reverses direction (Elevator Algorithm).",
  'C-SCAN': "Sweeps in one direction. Upon reaching the end, it jumps immediately to the beginning without servicing requests on the return trip."
};

const Simulator = ({ presentationMode, setPresentationMode }) => {
  const [algo, setAlgo] = useState('FCFS');
  const [diskSize, setDiskSize] = useState(200);
  const [initialHead, setInitialHead] = useState(50);
  const [requestsStr, setRequestsStr] = useState('82, 170, 43, 140, 24, 16, 190');
  const [direction, setDirection] = useState('Right');
  
  const [result, setResult] = useState(null);
  const [chartData, setChartData] = useState([]);
  
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1000);

  const playTimerRef = useRef(null);

  const handleRun = () => {
    const requests = parseRequests(requestsStr);
    if (requests.length === 0) {
      toast.error('Please enter valid requests.');
      return;
    }
    if (requests.some(r => r >= diskSize)) {
      toast.error('Requests cannot exceed disk size.');
      return;
    }
    if (initialHead >= diskSize || initialHead < 0) {
      toast.error('Invalid initial head position.');
      return;
    }

    const algorithmFn = algorithms[algo];
    const res = algorithmFn(requests, parseInt(initialHead, 10), parseInt(diskSize, 10), direction);
    
    const metrics = calculateMetrics(res.sequence, res.totalSeekTime);
    setResult({ ...res, ...metrics });
    
    const cData = res.sequence.map((track, idx) => ({ step: idx, track }));
    setChartData(cData);
    setCurrentStepIndex(0);
    setIsPlaying(true);
  };

  const handleReset = () => {
    setIsPlaying(false);
    setCurrentStepIndex(0);
    setResult(null);
    setChartData([]);
  };

  useEffect(() => {
    if (isPlaying && result) {
      if (currentStepIndex < chartData.length - 1) {
        playTimerRef.current = setTimeout(() => {
          setCurrentStepIndex(prev => prev + 1);
        }, playbackSpeed);
      } else {
        setIsPlaying(false);
        if (presentationMode) {
          toast.success('Simulation Completed', { icon: '🎉', style: { borderRadius: '10px', background: '#333', color: '#fff' } });
        }
      }
    }
    return () => clearTimeout(playTimerRef.current);
  }, [isPlaying, currentStepIndex, chartData, playbackSpeed, result, presentationMode]);

  useEffect(() => {
    if (presentationMode) {
      handleRun();
    }
  }, [presentationMode]);

  return (
    <div className="h-full flex flex-col space-y-6">
      <AnimatePresence>
        {presentationMode && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="flex justify-between items-center bg-primary/10 p-4 rounded-xl border border-primary/20 backdrop-blur-md shadow-lg"
          >
            <div className="flex items-center gap-3 text-primary font-bold text-2xl">
              <Activity className="animate-pulse w-8 h-8 text-emerald-500" /> Presentation Mode
            </div>
            <Button variant="outline" className="border-primary/30 hover:bg-primary/20" onClick={() => setPresentationMode(false)}>Exit Presentation</Button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className={`grid gap-6 h-full ${presentationMode ? 'grid-cols-1 lg:grid-cols-[1fr_3fr]' : 'grid-cols-1 lg:grid-cols-12'}`}>
        
        {/* Left Panel: Controls */}
        <motion.div 
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ type: "spring", stiffness: 100, damping: 20 }}
          className={`flex flex-col gap-6 ${presentationMode ? 'hidden lg:flex' : 'col-span-1 lg:col-span-4'}`}
        >
          <Card className={`flex flex-col ${presentationMode ? 'border-none shadow-none bg-transparent' : 'bg-card/60 backdrop-blur-xl border-primary/10 shadow-2xl shadow-black/40'}`}>
            <CardHeader>
              <CardTitle className="text-xl">Configuration</CardTitle>
              <CardDescription>Setup disk parameters and request queue.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5 flex-1 overflow-auto">
              <div className="space-y-2">
                <Label className="text-muted-foreground font-semibold">Algorithm</Label>
                <Select value={algo} onChange={(e) => setAlgo(e.target.value)} className="bg-background/50 border-white/10">
                  {Object.keys(algorithms).map(a => <option key={a} value={a} className="bg-card">{a}</option>)}
                </Select>
              </div>
              
              <AnimatePresence mode="wait">
                <motion.div 
                  key={algo}
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="bg-blue-500/10 border border-blue-500/20 p-3 rounded-lg flex gap-3 items-start"
                >
                  <Info className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
                  <p className="text-sm text-blue-200/80 leading-relaxed">{algoDescriptions[algo]}</p>
                </motion.div>
              </AnimatePresence>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-muted-foreground font-semibold">Disk Size</Label>
                  <Input type="number" value={diskSize} onChange={e => setDiskSize(e.target.value)} className="bg-background/50 border-white/10" />
                </div>
                <div className="space-y-2">
                  <Label className="text-muted-foreground font-semibold">Initial Head</Label>
                  <Input type="number" value={initialHead} onChange={e => setInitialHead(e.target.value)} className="bg-background/50 border-white/10" />
                </div>
              </div>

              <AnimatePresence>
                {(algo === 'SCAN' || algo === 'C-SCAN') && (
                  <motion.div 
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="space-y-2 overflow-hidden"
                  >
                    <Label className="text-muted-foreground font-semibold">Direction</Label>
                    <Select value={direction} onChange={(e) => setDirection(e.target.value)} className="bg-background/50 border-white/10">
                      <option value="Right" className="bg-card">Right (Upwards)</option>
                      <option value="Left" className="bg-card">Left (Downwards)</option>
                    </Select>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="space-y-2">
                <Label className="text-muted-foreground font-semibold">Requests (comma separated)</Label>
                <Input value={requestsStr} onChange={e => setRequestsStr(e.target.value)} placeholder="e.g., 82, 170, 43..." className="bg-background/50 border-white/10" />
              </div>

              <div className="pt-2 grid grid-cols-2 gap-3">
                <Button onClick={handleRun} className="w-full bg-emerald-500 hover:bg-emerald-600 text-white shadow-lg shadow-emerald-500/20"><Play className="w-4 h-4 mr-2" /> Run</Button>
                <Button variant="outline" onClick={handleReset} className="border-white/10 hover:bg-white/5"><RotateCcw className="w-4 h-4 mr-2" /> Reset</Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Right Panel: Visualization & Results */}
        <motion.div 
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ type: "spring", stiffness: 100, damping: 20, delay: 0.1 }}
          className={`flex flex-col gap-6 ${presentationMode ? 'lg:col-span-1' : 'col-span-1 lg:col-span-8'}`}
        >
          <Card className="flex-1 flex flex-col min-h-[400px] bg-card/60 backdrop-blur-xl border-primary/10 shadow-2xl shadow-black/40 relative overflow-hidden">
            {/* Animated Glow in Background */}
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 via-transparent to-primary/5 pointer-events-none" />
            
            <CardHeader className="flex flex-row items-center justify-between pb-3 border-b border-white/5 relative z-10">
              <div>
                <CardTitle>Visualization</CardTitle>
                <CardDescription>Real-time head movement chart.</CardDescription>
              </div>
              
              <AnimatePresence>
                {result && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="flex items-center gap-4 bg-background/50 border border-white/10 px-4 py-2 rounded-xl backdrop-blur-md shadow-inner"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Speed</span>
                      <input 
                        type="range" 
                        min="100" max="2000" step="100" 
                        value={2100 - playbackSpeed} 
                        onChange={(e) => setPlaybackSpeed(2100 - e.target.value)}
                        className="w-24 accent-emerald-500 cursor-pointer"
                      />
                    </div>
                    <div className="w-px h-6 bg-white/10 mx-1" />
                    <Button size="icon" variant="ghost" onClick={() => setIsPlaying(!isPlaying)} className="hover:bg-white/10 hover:text-emerald-400">
                      {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                    </Button>
                    <Button size="icon" variant="ghost" onClick={() => setCurrentStepIndex(chartData.length - 1)} className="hover:bg-white/10">
                      <FastForward className="w-5 h-5" />
                    </Button>
                  </motion.div>
                )}
              </AnimatePresence>
            </CardHeader>
            <CardContent className="flex-1 p-6 relative z-10">
              {chartData.length > 0 ? (
                <DiskChart data={chartData} maxTrack={parseInt(diskSize, 10) - 1} currentStepIndex={currentStepIndex} />
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-muted-foreground space-y-4 opacity-50">
                  <Activity className="w-16 h-16" />
                  <p className="text-lg">Run the simulation to see the visualization.</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Results Summary */}
          <AnimatePresence>
            {result && (
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 30 }}
                transition={{ type: "spring", stiffness: 100, damping: 20 }}
              >
                <Card className="bg-gradient-to-r from-card/80 to-card/40 backdrop-blur-xl border border-emerald-500/20 shadow-[0_0_30px_rgba(16,185,129,0.1)] relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-1 h-full bg-emerald-500 shadow-[0_0_15px_rgba(16,185,129,1)]" />
                  <CardContent className="p-6 md:p-8 grid grid-cols-2 md:grid-cols-4 gap-6">
                    <div className="space-y-2">
                      <p className="text-sm text-emerald-400 font-semibold tracking-wider uppercase">Total Seek Time</p>
                      <motion.p 
                        key={result.totalSeekTime}
                        initial={{ scale: 1.5, color: '#10b981' }}
                        animate={{ scale: 1, color: 'hsl(var(--foreground))' }}
                        className="text-4xl md:text-5xl font-black drop-shadow-sm"
                      >
                        {result.totalSeekTime}
                      </motion.p>
                    </div>
                    <div className="space-y-2">
                      <p className="text-sm text-muted-foreground font-semibold tracking-wider uppercase">Avg Seek Time</p>
                      <p className="text-3xl font-bold">{result.averageSeekTime}</p>
                    </div>
                    <div className="space-y-2">
                      <p className="text-sm text-muted-foreground font-semibold tracking-wider uppercase">Throughput</p>
                      <p className="text-3xl font-bold">{result.throughput}</p>
                    </div>
                    <div className="space-y-2">
                      <p className="text-sm text-muted-foreground font-semibold tracking-wider uppercase">Current Track</p>
                      <motion.p 
                        key={chartData[currentStepIndex]?.track}
                        initial={{ opacity: 0.5, y: -5 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-3xl font-bold text-cyan-400 drop-shadow-[0_0_8px_rgba(34,211,238,0.5)]"
                      >
                        {chartData[currentStepIndex]?.track ?? '-'}
                      </motion.p>
                    </div>
                  </CardContent>
                  <div className="px-6 md:px-8 pb-8 pt-0">
                    <p className="text-sm text-muted-foreground font-semibold mb-4 tracking-wider uppercase">Seek Sequence Progress</p>
                    <div className="flex flex-wrap gap-2.5">
                      {result.sequence.map((pos, idx) => {
                        const isActive = idx === currentStepIndex;
                        const isPast = idx < currentStepIndex;
                        return (
                          <motion.span 
                            key={idx}
                            animate={{
                              scale: isActive ? 1.2 : 1,
                              opacity: isPast || isActive ? 1 : 0.4
                            }}
                            transition={{ type: "spring", stiffness: 300, damping: 20 }}
                            className={`px-3 py-1.5 rounded-lg text-sm font-bold transition-all duration-300 relative ${
                              isActive 
                                ? 'bg-emerald-500 text-white shadow-[0_0_15px_rgba(16,185,129,0.6)] z-10' 
                                : isPast
                                  ? 'bg-primary/30 text-primary-foreground border border-primary/20'
                                  : 'bg-muted/50 text-muted-foreground border border-white/5'
                            }`}
                          >
                            {pos}
                          </motion.span>
                        );
                      })}
                    </div>
                  </div>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
};

export default Simulator;
