import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center bg-background px-6 py-16 text-center text-foreground">
      <div className="flex max-w-md flex-col items-center gap-4">
        <h1 className="text-4xl font-semibold tracking-tight">SafeCare</h1>
        <p className="text-lg text-muted-foreground">
          Telehealth &amp; Specialist Care Booking Platform
        </p>
        <p className="text-sm text-muted-foreground">
          Setup complete - features coming in the next steps.
        </p>
        <div className="pt-2">
          <Button type="button" size="lg">
            Setup Complete
          </Button>
        </div>
      </div>
    </main>
  );
}
