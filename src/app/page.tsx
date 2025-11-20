import CountdownTimer from "@/components/app/countdown-timer";

export default function Home() {
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center p-4 overflow-hidden bg-gradient-to-br from-background to-secondary">
      <div className="text-center mb-8">
        <h1 className="text-5xl md:text-7xl font-black text-primary font-headline tracking-tighter">
          Countdown Timer
        </h1>
      </div>
      <CountdownTimer />
    </main>
  );
}
