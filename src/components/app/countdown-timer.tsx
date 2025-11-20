
"use client";

import { useState, useEffect, useRef } from "react";
import * as Tone from "tone";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AlertTriangle, Play, TimerIcon, TimerReset, RotateCw } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function CountdownTimer() {
  const [minutes, setMinutes] = useState("");
  const [seconds, setSeconds] = useState("");
  const [initialTime, setInitialTime] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const [isTimeUp, setIsTimeUp] = useState(false);
  const [showWarning, setShowWarning] = useState(false);
  
  const synth = useRef<Tone.Synth | null>(null);
  const alarmInterval = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      synth.current = new Tone.Synth().toDestination();
    }
  }, []);

  const playAlarm = () => {
    if (synth.current) {
      synth.current.triggerAttackRelease("C5", "0.2s", Tone.now());
    }
  };

  const startAlarmSequence = () => {
    let count = 0;
    playAlarm();
    alarmInterval.current = setInterval(() => {
      count++;
      if (count < 10) {
        playAlarm();
      } else {
        if (alarmInterval.current) clearInterval(alarmInterval.current);
      }
    }, 500);
  };

  const stopAlarm = () => {
    if (alarmInterval.current) {
      clearInterval(alarmInterval.current);
      alarmInterval.current = null;
    }
  };

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;

    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prevTime) => {
          const newTimeLeft = prevTime - 1;
          
          if (initialTime > 0) {
            const shouldWarn = newTimeLeft / initialTime <= 0.2;
            setShowWarning(shouldWarn);
          }
          
          return newTimeLeft;
        });
      }, 1000);
    } else if (timeLeft === 0 && isActive) {
      setIsActive(false);
      setIsTimeUp(true);
      setShowWarning(false);
      startAlarmSequence();
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isActive, timeLeft, initialTime]);

  const handleStart = () => {
    const totalSeconds = (Number(minutes) || 0) * 60 + (Number(seconds) || 0);
    if (totalSeconds > 0) {
      setInitialTime(totalSeconds);
      setTimeLeft(totalSeconds);
      setIsActive(true);
      setIsTimeUp(false);
      setShowWarning(false);
      stopAlarm();
    }
  };

  const handleStartAgain = () => {
    if(initialTime > 0) {
      setTimeLeft(initialTime);
      setIsActive(true);
      setIsTimeUp(false);
      setShowWarning(false);
      stopAlarm();
    }
  };

  const handleReset = () => {
    setIsActive(false);
    setIsTimeUp(false);
    setShowWarning(false);
    setTimeLeft(0);
    setInitialTime(0);
    setMinutes("");
    setSeconds("");
    stopAlarm();
  };

  const formatTime = (timeInSeconds: number) => {
    const mins = Math.floor(timeInSeconds / 60).toString().padStart(2, "0");
    const secs = (timeInSeconds % 60).toString().padStart(2, "0");
    return `${mins}:${secs}`;
  };

  const isStartDisabled = (Number(minutes) <= 0 && Number(seconds) <= 0) || Number(minutes) < 0 || Number(seconds) < 0;

  const handleNumericInput = (setter: (value: string) => void, value: string, max?: number) => {
    const numericValue = value.replace(/[^0-9]/g, '');
    if (max !== undefined && Number(numericValue) > max) {
      setter(max.toString());
    } else {
      setter(numericValue);
    }
  }

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'Enter' && !isStartDisabled) {
      handleStart();
    }
  };

  return (
    <>
      {isTimeUp && <div className="time-up-blink fixed inset-0 z-50 pointer-events-none" />}
      <Card className="w-full max-w-md bg-card/80 backdrop-blur-sm shadow-2xl border-2">
        <CardHeader>
          <CardTitle className="flex items-center justify-center gap-2 text-xl font-headline">
            <TimerIcon className="h-6 w-6 text-primary" />
            <span>Set Your Countdown</span>
          </CardTitle>
          {!isActive && !isTimeUp && <CardDescription className="text-center">Enter the time and press start.</CardDescription>}
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-6">
          {!isActive && !isTimeUp ? (
            <div className="flex items-center gap-2 sm:gap-4" onKeyDown={handleKeyDown}>
              <div className="flex flex-col items-center">
                <Input
                  type="text"
                  pattern="[0-9]*"
                  inputMode="numeric"
                  placeholder="00"
                  value={minutes}
                  onChange={(e) => handleNumericInput(setMinutes, e.target.value)}
                  className="w-24 h-24 text-center text-5xl font-mono"
                  aria-label="Minutes"
                />
                <label className="text-xs text-muted-foreground mt-2">Minutes</label>
              </div>
              <span className="text-5xl font-mono text-muted-foreground pb-6">:</span>
              <div className="flex flex-col items-center">
                <Input
                  type="text"
                  pattern="[0-9]*"
                  inputMode="numeric"
                  placeholder="00"
                  value={seconds}
                  onChange={(e) => handleNumericInput(setSeconds, e.target.value, 59)}
                  className="w-24 h-24 text-center text-5xl font-mono"
                  aria-label="Seconds"
                />
                <label className="text-xs text-muted-foreground mt-2">Seconds</label>
              </div>
            </div>
          ) : (
            <div className="text-7xl md:text-8xl font-black font-mono text-primary tracking-tighter my-8">
              {formatTime(timeLeft)}
            </div>
          )}

          {showWarning && isActive && (
            <div className="flex items-center gap-2 text-warning p-2 rounded-md bg-warning/10 border border-warning/20">
              <AlertTriangle className="h-5 w-5 animate-pulse" />
              <p className="font-semibold text-sm">Time is short, hurry up!</p>
            </div>
          )}

          {!isActive && !isTimeUp ? (
            <Button onClick={handleStart} disabled={isStartDisabled} size="lg" className="w-full font-bold text-lg bg-accent hover:bg-accent/90 text-accent-foreground shadow-lg transition-all hover:scale-105">
              <Play className="mr-2" /> Start
            </Button>
          ) : !isActive && isTimeUp ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
              <Button onClick={handleStartAgain} size="lg" className="w-full font-bold text-lg bg-accent hover:bg-accent/90 text-accent-foreground shadow-lg transition-all hover:scale-105">
                <RotateCw className="mr-2" /> Start Again
              </Button>
              <Button onClick={handleReset} variant="outline" size="lg" className="w-full font-bold text-lg shadow-lg transition-all hover:scale-105">
                <TimerReset className="mr-2" /> Reset
              </Button>
            </div>
          ) : (
            <Button onClick={handleReset} variant="outline" size="lg" className="w-full font-bold text-lg shadow-lg transition-all hover:scale-105">
              <TimerReset className="mr-2" /> Reset
            </Button>
          )}
        </CardContent>
      </Card>
    </>
  );
}
