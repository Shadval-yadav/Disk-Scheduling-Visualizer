import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { HardDrive, Play, Info } from 'lucide-react';
import { motion } from 'framer-motion';

const Home = ({ setPresentationMode }) => {
  const navigate = useNavigate();

  const handleStartSimulation = () => {
    setPresentationMode(false);
    navigate('/simulator');
  };

  const handlePresentationDemo = () => {
    setPresentationMode(true);
    navigate('/simulator');
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="max-w-4xl mx-auto space-y-8 py-8"
    >
      <div className="text-center space-y-4">
        <div className="inline-flex items-center justify-center p-4 bg-primary/10 rounded-full mb-4">
          <HardDrive className="text-primary w-12 h-12" />
        </div>
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight">Disk Scheduling Visualizer</h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Interactive and animated visualization of operating system disk scheduling algorithms. 
          Compare performance, analyze head movement, and understand internal mechanisms.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6 mt-12">
        <Card className="hover:shadow-lg transition-shadow border-primary/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Play className="w-5 h-5 text-emerald-500" />
              Interactive Simulator
            </CardTitle>
            <CardDescription>
              Test different algorithms with custom inputs and watch the disk head move step by step.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button className="w-full" size="lg" onClick={handleStartSimulation}>
              Start Simulation
            </Button>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Info className="w-5 h-5 text-blue-500" />
              Presentation Mode
            </CardTitle>
            <CardDescription>
              Clean UI optimized for college vivas and demonstrations. Auto-plays with large visuals.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="secondary" className="w-full" size="lg" onClick={handlePresentationDemo}>
              Launch Presentation
            </Button>
          </CardContent>
        </Card>
      </div>

      <div className="pt-12">
        <h2 className="text-2xl font-bold mb-6">Supported Algorithms</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { name: 'FCFS', desc: 'First Come First Serve - Simplest sequential processing' },
            { name: 'SSTF', desc: 'Shortest Seek Time First - Minimizes immediate head movement' },
            { name: 'SCAN', desc: 'Elevator Algorithm - Sweeps across the disk then reverses' },
            { name: 'C-SCAN', desc: 'Circular SCAN - Sweeps one way, then jumps to start' },
          ].map((algo) => (
            <Card key={algo.name} className="bg-card/50">
              <CardHeader className="p-4">
                <CardTitle className="text-lg">{algo.name}</CardTitle>
                <CardDescription className="text-xs">{algo.desc}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      </div>
    </motion.div>
  );
};

export default Home;
