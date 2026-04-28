import React, { useState, useEffect, useRef } from 'react';
import toast from 'react-hot-toast';
import { Play, Pause, RotateCcw, FastForward, Activity } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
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
  const [playbackSpeed, setPlaybackSpeed] = useState(1000); // ms per step

  const playTimerRef = useRef(null);

  // Run calculation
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

  // Playback logic
  useEffect(() => {
    if (isPlaying && result) {
      if (currentStepIndex < chartData.length - 1) {
        playTimerRef.current = setTimeout(() => {
          setCurrentStepIndex(prev => prev + 1);
        }, playbackSpeed);
      } else {
        setIsPlaying(false);
        if (presentationMode) {
          toast.success('Simulation Completed', { icon: '🎉' });
        }
      }
    }
    return () => clearTimeout(playTimerRef.current);
  }, [isPlaying, currentStepIndex, chartData, playbackSpeed, result, presentationMode]);

  // Handle presentation mode toggle effect
  useEffect(() => {
    if (presentationMode) {
      handleRun();
    }
  }, [presentationMode]);

  return (
    <div className="h-full flex flex-col space-y-6 animate-in fade-in duration-500">
      {presentationMode && (
        <div className="flex justify-between items-center bg-primary/10 p-4 rounded-xl border border-primary/20">
          <div className="flex items-center gap-2 text-primary font-bold text-xl">
            <Activity className="animate-pulse" /> Presentation Mode
          </div>
          <Button variant="outline" onClick={() => setPresentationMode(false)}>Exit Presentation</Button>
        </div>
      )}

      <div className={`grid gap-6 h-full ${presentationMode ? 'grid-cols-1 lg:grid-cols-[1fr_3fr]' : 'grid-cols-1 lg:grid-cols-12'}`}>
        
        {/* Left Panel: Controls */}
        <Card className={`flex flex-col ${presentationMode ? 'hidden lg:flex border-none shadow-none bg-transparent' : 'col-span-1 lg:col-span-4'}`}>
          <CardHeader>
            <CardTitle>Configuration</CardTitle>
            <CardDescription>Setup disk parameters and request queue.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 flex-1 overflow-auto">
            <div className="space-y-2">
              <Label>Algorithm</Label>
              <Select value={algo} onChange={(e) => setAlgo(e.target.value)}>
                {Object.keys(algorithms).map(a => <option key={a} value={a}>{a}</option>)}
              </Select>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Disk Size</Label>
                <Input type="number" value={diskSize} onChange={e => setDiskSize(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Initial Head</Label>
                <Input type="number" value={initialHead} onChange={e => setInitialHead(e.target.value)} />
              </div>
            </div>

            {(algo === 'SCAN' || algo === 'C-SCAN') && (
              <div className="space-y-2 animate-in slide-in-from-top-2">
                <Label>Direction</Label>
                <Select value={direction} onChange={(e) => setDirection(e.target.value)}>
                  <option value="Right">Right (Upwards)</option>
                  <option value="Left">Left (Downwards)</option>
                </Select>
              </div>
            )}

            <div className="space-y-2">
              <Label>Requests (comma separated)</Label>
              <Input value={requestsStr} onChange={e => setRequestsStr(e.target.value)} placeholder="e.g., 82, 170, 43..." />
            </div>

            <div className="pt-4 grid grid-cols-2 gap-2">
              <Button onClick={handleRun} className="w-full"><Play className="w-4 h-4 mr-2" /> Run</Button>
              <Button variant="outline" onClick={handleReset}><RotateCcw className="w-4 h-4 mr-2" /> Reset</Button>
            </div>
          </CardContent>
        </Card>

        {/* Right Panel: Visualization & Results */}
        <div className={`flex flex-col gap-6 ${presentationMode ? 'lg:col-span-1' : 'col-span-1 lg:col-span-8'}`}>
          <Card className="flex-1 flex flex-col min-h-[400px]">
            <CardHeader className="flex flex-row items-center justify-between pb-2 border-b">
              <div>
                <CardTitle>Visualization</CardTitle>
                <CardDescription>Head movement over time.</CardDescription>
              </div>
              
              {result && (
                <div className="flex items-center gap-4 bg-muted px-4 py-2 rounded-lg">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">Speed:</span>
                    <input 
                      type="range" 
                      min="100" max="2000" step="100" 
                      value={2100 - playbackSpeed} 
                      onChange={(e) => setPlaybackSpeed(2100 - e.target.value)}
                      className="w-24 accent-primary"
                    />
                  </div>
                  <Button size="icon" variant="ghost" onClick={() => setIsPlaying(!isPlaying)}>
                    {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  </Button>
                  <Button size="icon" variant="ghost" onClick={() => setCurrentStepIndex(chartData.length - 1)}>
                    <FastForward className="w-4 h-4" />
                  </Button>
                </div>
              )}
            </CardHeader>
            <CardContent className="flex-1 p-4 relative">
              {chartData.length > 0 ? (
                <DiskChart data={chartData} maxTrack={parseInt(diskSize, 10) - 1} currentStepIndex={currentStepIndex} />
              ) : (
                <div className="h-full flex items-center justify-center text-muted-foreground">
                  Run the simulation to see the visualization.
                </div>
              )}
            </CardContent>
          </Card>

          {/* Results Summary */}
          {result && (
            <Card className="bg-primary/5 border-primary/20 animate-in slide-in-from-bottom-4">
              <CardContent className="p-6 grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground font-medium">Total Seek Time</p>
                  <p className="text-3xl font-bold text-primary">{result.totalSeekTime}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground font-medium">Avg Seek Time</p>
                  <p className="text-3xl font-bold">{result.averageSeekTime}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground font-medium">Throughput</p>
                  <p className="text-3xl font-bold">{result.throughput}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground font-medium">Current Track</p>
                  <p className="text-3xl font-bold text-emerald-500">
                    {chartData[currentStepIndex]?.track ?? '-'}
                  </p>
                </div>
              </CardContent>
              <div className="px-6 pb-6 pt-0">
                <p className="text-sm text-muted-foreground font-medium mb-2">Seek Sequence</p>
                <div className="flex flex-wrap gap-2">
                  {result.sequence.map((pos, idx) => (
                    <span 
                      key={idx} 
                      className={`px-2 py-1 rounded-md text-sm font-medium transition-colors ${
                        idx === currentStepIndex 
                          ? 'bg-emerald-500 text-white shadow-md' 
                          : idx < currentStepIndex
                            ? 'bg-primary/20 text-foreground'
                            : 'bg-muted text-muted-foreground'
                      }`}
                    >
                      {pos}
                    </span>
                  ))}
                </div>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

export default Simulator;
