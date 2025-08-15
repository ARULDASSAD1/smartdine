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
import { Textarea } from '@/components/ui/textarea';
import {
  optimizeTableArrangements,
  OptimizeTableArrangementsOutput,
} from '@/ai/flows/optimize-table-arrangements';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Sparkles } from 'lucide-react';
import { Progress } from '@/components/ui/progress';

export function OptimizationTool() {
  const [reservationData, setReservationData] = useState('');
  const [historicalData, setHistoricalData] = useState('');
  const [result, setResult] = useState<OptimizeTableArrangementsOutput | null>(null);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleOptimize = async () => {
    if (!reservationData || !historicalData) {
      toast({
        title: 'Error',
        description: 'Please fill in both reservation and historical data.',
        variant: 'destructive',
      });
      return;
    }
    setLoading(true);
    setResult(null);
    try {
      const output = await optimizeTableArrangements({
        reservationData: reservationData,
        historicalOccupancyData: historicalData,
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
            Provide reservation and historical occupancy data in JSON format to get optimization suggestions.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="reservation-data">Reservation Data</Label>
            <Textarea
              id="reservation-data"
              placeholder='e.g., [{"tableSize": 4, "arrivalTime": "19:00"}, ...]'
              value={reservationData}
              onChange={(e) => setReservationData(e.target.value)}
              className="min-h-[150px]"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="historical-data">Historical Occupancy Data</Label>
            <Textarea
              id="historical-data"
              placeholder='e.g., {"peakHours": ["19:00", "20:00"], "avgPartySize": 2.5, ...}'
              value={historicalData}
              onChange={(e) => setHistoricalData(e.target.value)}
              className="min-h-[150px]"
            />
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
