import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { HardDrive, Play, Info } from 'lucide-react';
import { motion } from 'framer-motion';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: { 
    opacity: 1, 
    y: 0,
    transition: { type: "spring", stiffness: 100, damping: 15 }
  }
};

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
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="max-w-5xl mx-auto space-y-12 py-12 relative z-10"
    >
      <motion.div variants={itemVariants} className="text-center space-y-6">
        <motion.div 
          whileHover={{ scale: 1.1, rotate: 360 }}
          transition={{ duration: 0.8, type: "spring" }}
          className="inline-flex items-center justify-center p-5 bg-gradient-to-tr from-primary/20 to-emerald-500/20 rounded-full shadow-[0_0_40px_rgba(16,185,129,0.3)] backdrop-blur-xl mb-4 border border-emerald-500/30"
        >
          <HardDrive className="text-emerald-500 w-16 h-16" />
        </motion.div>
        
        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-foreground to-muted-foreground drop-shadow-sm">
          Disk Scheduling <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-500">Visualizer</span>
        </h1>
        <p className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
          An interactive, animated exploration of operating system disk scheduling algorithms. 
          Analyze head movements in real-time and compare algorithm performance.
        </p>
      </motion.div>

      <motion.div variants={containerVariants} className="grid md:grid-cols-2 gap-8 mt-16 px-4">
        <motion.div variants={itemVariants} whileHover={{ y: -5, scale: 1.02 }} transition={{ type: "spring", stiffness: 300 }}>
          <Card className="h-full bg-card/60 backdrop-blur-2xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] border border-primary/20 hover:border-primary/50 transition-all duration-300">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-3 text-2xl">
                <div className="p-2 bg-emerald-500/10 rounded-lg">
                  <Play className="w-6 h-6 text-emerald-500" fill="currentColor" />
                </div>
                Interactive Simulator
              </CardTitle>
              <CardDescription className="text-base mt-2">
                Experiment with custom disk sizes and request queues. Watch the head move step by step through each algorithm.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button className="w-full text-lg h-12 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 shadow-lg shadow-emerald-500/25 border-0" onClick={handleStartSimulation}>
                Start Simulation
              </Button>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={itemVariants} whileHover={{ y: -5, scale: 1.02 }} transition={{ type: "spring", stiffness: 300 }}>
          <Card className="h-full bg-card/60 backdrop-blur-2xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] border border-blue-500/20 hover:border-blue-500/50 transition-all duration-300">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-3 text-2xl">
                <div className="p-2 bg-blue-500/10 rounded-lg">
                  <Info className="w-6 h-6 text-blue-500" />
                </div>
                Presentation Mode
              </CardTitle>
              <CardDescription className="text-base mt-2">
                A clean, distraction-free UI optimized for college vivas and large-screen demonstrations. Auto-plays with large visuals.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant="outline" className="w-full text-lg h-12 border-blue-500/30 hover:bg-blue-500/10 hover:text-blue-400 transition-colors" onClick={handlePresentationDemo}>
                Launch Presentation
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>

      <motion.div variants={itemVariants} className="pt-16 px-4">
        <h2 className="text-3xl font-bold mb-8 text-center">Supported Algorithms</h2>
        <motion.div variants={containerVariants} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { name: 'FCFS', desc: 'First Come First Serve - Simplest sequential processing, processes in arrival order.' },
            { name: 'SSTF', desc: 'Shortest Seek Time First - Minimizes immediate head movement by picking closest request.' },
            { name: 'SCAN', desc: 'Elevator Algorithm - Sweeps across the disk in one direction, then reverses.' },
            { name: 'C-SCAN', desc: 'Circular SCAN - Sweeps one way, jumps back to start, and repeats.' },
          ].map((algo) => (
            <motion.div key={algo.name} variants={itemVariants} whileHover={{ scale: 1.05 }} className="h-full">
              <Card className="h-full bg-background/40 backdrop-blur-md border border-white/5 hover:border-primary/30 transition-colors shadow-lg">
                <CardHeader className="p-5">
                  <CardTitle className="text-xl mb-2 text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-400">{algo.name}</CardTitle>
                  <CardDescription className="text-sm leading-relaxed">{algo.desc}</CardDescription>
                </CardHeader>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      </motion.div>
    </motion.div>
  );
};

export default Home;
