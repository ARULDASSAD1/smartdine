'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { predictWaitTime, PredictWaitTimeOutput } from '@/ai/flows/predict-wait-time';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Wand } from 'lucide-react';
import type { Table } from '@/lib/types';

interface WaitTimePredictorProps {
    tables: Table[];
}

export function WaitTimePredictor({ tables }: WaitTimePredictorProps) {
  const [partySize, setPartySize] = useState(2);
  const [result, setResult] = useState<PredictWaitTimeOutput | null>(null);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handlePredict = async () => {
    if (partySize <= 0) {
      toast({
        title: 'Invalid Party Size',
        description: 'Please enter a party size greater than 0.',
        variant: 'destructive',
      });
      return;
    }
    setLoading(true);
    setResult(null);
    try {
      const tablesData = JSON.stringify(tables);
      const reservations = tables.filter(t => t.status === 'Reserved').map(t => t.reservation);
      const reservationsData = JSON.stringify(reservations);
      
      const output = await predictWaitTime({
        partySize,
        tablesData,
        reservationsData,
      });
      setResult(output);
    } catch (error) {
      console.error(error);
      toast({
        title: 'Prediction Failed',
        description: 'An error occurred while generating the wait time prediction.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <CardTitle>Wait Time Predictor</CardTitle>
        <CardDescription>
          Enter a party size to get an AI-powered wait time estimation.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-end gap-4">
            <div className="flex-1 space-y-2">
                <Label htmlFor="party-size">Party Size</Label>
                <Input
                id="party-size"
                type="number"
                value={partySize}
                onChange={(e) => setPartySize(Number(e.target.value))}
                placeholder="e.g., 4"
                />
            </div>
            <Button onClick={handlePredict} disabled={loading}>
                {loading ? <Loader2 className="animate-spin" /> : <Wand className="mr-2 h-4 w-4" />}
                {loading ? 'Predicting...' : 'Predict Wait Time'}
            </Button>
        </div>

        {result && (
          <div className="pt-4 space-y-2">
            <h4 className="font-semibold">Prediction Result:</h4>
            <p className="text-3xl font-bold text-accent">{result.predictedWaitTime} minutes</p>
            <p className="text-sm text-muted-foreground p-3 bg-secondary rounded-md mt-2">
              <strong>Rationale:</strong> {result.rationale}
            </p>
          </div>
        )}
         {loading && !result && (
            <div className="flex items-center justify-center h-24">
                <Loader2 className="w-8 h-8 animate-spin text-accent" />
            </div>
        )}
      </CardContent>
    </Card>
  );
}
