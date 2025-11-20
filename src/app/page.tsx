import CountdownTimer from "@/components/app/countdown-timer";

export default function Home() {
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center p-4 overflow-hidden bg-background">
      <div className="absolute inset-0 z-0">
        <div className="wave"></div>
        <div className="wave"></div>
        <div className="wave"></div>
      </div>
      <div className="relative z-10 text-center mb-8">
        <h1 className="text-5xl md:text-7xl font-black text-primary font-headline tracking-tighter">
          Countdown Timer
        </h1>
      </div>
      <CountdownTimer />
    </main>
  );
}
