import { Link } from "react-router-dom";
import { Briefcase } from "lucide-react";
import { Button } from "../components/ui/button";
import { MomentumStripHero } from "../components/MomentumStrip";
import isAuth from "../lib/isAuth";

const Welcome = () => {
  return (
    <div className="flex min-h-[93vh] w-full flex-col">
      <section className="flex flex-1 flex-col items-center justify-center gap-10 bg-ink px-6 py-20 text-center text-parchment">
        <span className="inline-flex items-center gap-2 rounded-full border border-parchment/20 px-4 py-1.5 font-mono text-xs uppercase tracking-wide text-marigold">
          <Briefcase className="h-3.5 w-3.5" />
          For applicants & recruiters
        </span>
        <h1 className="max-w-2xl font-display text-4xl font-medium leading-tight sm:text-5xl">
          Your next offer starts here
        </h1>
        <p className="max-w-md text-parchment/70">
          Track every application from first click to signed offer — one
          pipeline, always visible.
        </p>
        <div className="flex gap-3">
          {isAuth() ? (
            <Button asChild size="lg">
              <Link to="/home">Browse jobs</Link>
            </Button>
          ) : (
            <>
              <Button asChild size="lg">
                <Link to="/signup">Get started</Link>
              </Button>
              <Button asChild variant="secondary" size="lg" className="border-parchment/40 text-parchment hover:bg-white/10">
                <Link to="/login">Log in</Link>
              </Button>
            </>
          )}
        </div>
        <div className="mt-6 w-full max-w-xl">
          <MomentumStripHero activeIndex={2} />
        </div>
      </section>
    </div>
  );
};

export const ErrorPage = () => (
  <div className="flex min-h-[93vh] w-full flex-col items-center justify-center gap-4 px-6 text-center">
    <span className="font-mono text-sm uppercase tracking-wide text-coral">Error 404</span>
    <h1 className="font-display text-4xl font-medium text-ink">
      This page hasn't been posted yet
    </h1>
    <Button asChild className="mt-4">
      <Link to="/">Back to HireHub</Link>
    </Button>
  </div>
);

export default Welcome;
