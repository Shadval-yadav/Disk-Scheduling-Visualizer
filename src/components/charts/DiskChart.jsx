import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceDot } from 'recharts';

const DiskChart = ({ data, maxTrack, currentStepIndex }) => {
  // data is an array of { step: i, track: pos }
  
  // To animate, we slice the data up to the currentStepIndex
  const visibleData = data.slice(0, currentStepIndex + 1);
  
  const currentPos = visibleData.length > 0 ? visibleData[visibleData.length - 1] : null;

  return (
    <div className="w-full h-full min-h-[400px]">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={visibleData}
          margin={{ top: 20, right: 30, left: 0, bottom: 20 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--muted-foreground)/0.2)" />
          <XAxis 
            dataKey="step" 
            type="number" 
            domain={[0, data.length - 1]} 
            tickCount={data.length}
            stroke="hsl(var(--muted-foreground))"
            label={{ value: 'Steps', position: 'insideBottom', offset: -10, fill: 'hsl(var(--muted-foreground))' }}
          />
          <YAxis 
            domain={[0, maxTrack]} 
            stroke="hsl(var(--muted-foreground))"
            label={{ value: 'Track Number', angle: -90, position: 'insideLeft', fill: 'hsl(var(--muted-foreground))' }}
          />
          <Tooltip 
            contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', color: 'hsl(var(--foreground))', borderRadius: '8px' }}
            formatter={(value, name, props) => [`Track ${value}`, 'Position']}
            labelFormatter={(label) => `Step ${label}`}
          />
          <Line 
            type="linear" 
            dataKey="track" 
            stroke="hsl(var(--primary))" 
            strokeWidth={3}
            dot={{ r: 4, fill: "hsl(var(--background))", stroke: "hsl(var(--primary))", strokeWidth: 2 }}
            activeDot={{ r: 6, fill: "hsl(var(--primary))" }}
            isAnimationActive={true}
            animationDuration={500}
          />
          {currentPos && (
            <ReferenceDot x={currentPos.step} y={currentPos.track} r={8} fill="#10b981" stroke="none" />
          )}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default DiskChart;
