'use client';

import { useState } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import {
  optimizeTableArrangements,
  OptimizeTableArrangementsOutput,
} from '@/ai/flows/optimize-table-arrangements';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Sparkles, PlusCircle, XCircle } from 'lucide-react';
import { Progress } from '@/components/ui/progress';

interface Reservation {
  tableSize: number;
  arrivalTime: string;
}

interface HistoricalData {
    peakHours: string[];
    avgPartySize: number;
}

export function OptimizationTool() {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [historicalData, setHistoricalData] = useState<HistoricalData>({ peakHours: [], avgPartySize: 0 });
  const [newReservation, setNewReservation] = useState<Reservation>({ tableSize: 2, arrivalTime: '19:00' });
  
  const [result, setResult] = useState<OptimizeTableArrangementsOutput | null>(null);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleAddReservation = () => {
    if (newReservation.tableSize > 0 && newReservation.arrivalTime) {
        setReservations([...reservations, newReservation]);
        setNewReservation({ tableSize: 2, arrivalTime: '19:00' }); // Reset for next entry
    }
  };

  const handleRemoveReservation = (index: number) => {
    setReservations(reservations.filter((_, i) => i !== index));
  };


  const handleOptimize = async () => {
    if (reservations.length === 0 || historicalData.avgPartySize <= 0 || historicalData.peakHours.length === 0) {
      toast({
        title: 'Error',
        description: 'Please provide valid reservation and historical data.',
        variant: 'destructive',
      });
      return;
    }
    setLoading(true);
    setResult(null);
    try {
      const output = await optimizeTableArrangements({
        reservationData: JSON.stringify(reservations),
        historicalOccupancyData: JSON.stringify(historicalData),
      });
      setResult(output);
    } catch (error) {
      console.error(error);
      toast({
        title: 'Optimization Failed',
        description: 'An error occurred while generating suggestions.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Input Data</CardTitle>
          <CardDescription>
            Provide reservation and historical occupancy data to get optimization suggestions.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-4">
            <Label className="text-base font-semibold">Upcoming Reservations</Label>
            <div className="space-y-2">
                {reservations.map((res, index) => (
                    <div key={index} className="flex items-center gap-2 p-2 bg-secondary rounded-md">
                        <p className="flex-1 text-sm">Party of {res.tableSize} at {res.arrivalTime}</p>
                        <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => handleRemoveReservation(index)}>
                            <XCircle className="text-destructive" />
                        </Button>
                    </div>
                ))}
            </div>
            <div className="flex items-end gap-2 p-2 border border-dashed rounded-md">
                <div className="flex-1 space-y-1">
                    <Label htmlFor="party-size" className="text-xs">Party Size</Label>
                    <Input 
                        id="party-size" 
                        type="number"
                        value={newReservation.tableSize}
                        onChange={(e) => setNewReservation({...newReservation, tableSize: parseInt(e.target.value) || 0})}
                        className="h-8"
                    />
                </div>
                 <div className="flex-1 space-y-1">
                    <Label htmlFor="arrival-time" className="text-xs">Arrival Time</Label>
                    <Input 
                        id="arrival-time" 
                        type="time"
                        value={newReservation.arrivalTime}
                        onChange={(e) => setNewReservation({...newReservation, arrivalTime: e.target.value})}
                        className="h-8"
                    />
                </div>
                <Button size="icon" className="h-8 w-8" onClick={handleAddReservation}>
                    <PlusCircle />
                </Button>
            </div>
          </div>
          <div className="space-y-4">
            <Label className="text-base font-semibold">Historical Data</Label>
            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="peak-hours">Peak Hours (comma-separated)</Label>
                    <Input
                    id="peak-hours"
                    placeholder='e.g., 19:00,20:00'
                    onChange={(e) => setHistoricalData({...historicalData, peakHours: e.target.value.split(',').map(h => h.trim())})}
                    />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="avg-party-size">Average Party Size</Label>
                    <Input
                        id="avg-party-size"
                        type="number"
                        step="0.1"
                        placeholder='e.g., 2.5'
                        onChange={(e) => setHistoricalData({...historicalData, avgPartySize: parseFloat(e.target.value) || 0})}
                    />
                </div>
            </div>
          </div>
        </CardContent>
        <CardFooter>
          <Button onClick={handleOptimize} disabled={loading}>
            {loading ? <Loader2 className="animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
            {loading ? 'Optimizing...' : 'Generate Suggestions'}
          </Button>
        </CardFooter>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Optimization Results</CardTitle>
          <CardDescription>
            AI-powered suggestions for optimal table arrangements.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {loading && (
             <div className="flex items-center justify-center h-full">
                <Loader2 className="w-12 h-12 animate-spin text-accent" />
             </div>
          )}
          {result ? (
            <div className="space-y-6">
              <div>
                <Label>Occupancy Score</Label>
                <Progress value={result.occupancyScore} className="w-full mt-2" />
                <p className="text-right font-bold text-accent text-lg">{result.occupancyScore}%</p>
              </div>
              
              <div>
                <Label>Rationale</Label>
                <p className="text-sm text-muted-foreground p-3 bg-secondary rounded-md mt-2">
                  {result.rationale}
                </p>
              </div>

              <div>
                <Label>Suggested Arrangements</Label>
                <pre className="text-sm p-3 bg-secondary rounded-md mt-2 overflow-x-auto">
                  <code>{JSON.stringify(JSON.parse(result.suggestedArrangements), null, 2)}</code>
                </pre>
              </div>
            </div>
          ) : (
            !loading && (
              <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground p-8 bg-secondary rounded-md">
                <Sparkles className="w-12 h-12 mb-4" />
                <p>Your optimization results will appear here.</p>
              </div>
            )
          )}
        </CardContent>
      </Card>
    </div>
  );
}
