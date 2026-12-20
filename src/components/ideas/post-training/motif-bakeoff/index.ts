// Defer imports too. Static image imports emit the pilot artwork even when the draft is excluded.
export const MotifPilots = import.meta.env.DEV && (await import("./Scenes.astro")).default;
export const WateringPilot = import.meta.env.DEV && (await import("./Pots.astro")).default;
