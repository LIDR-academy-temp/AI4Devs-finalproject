export interface Clock {
  id: string;
  object: 'test_helpers.test_clock';
  name: string | null;
  frozen_time: number;
  status: 'ready' | 'advancing';
  livemode: false;
}

type Task = { at: number; run: () => void };

/** A test clock: what is scheduled happens, in order, when the clock is moved past it. */
export class Timeline {
  readonly clock: Clock;
  #tasks: Task[] = [];
  constructor(clock: Clock) {
    this.clock = clock;
  }

  schedule(at: number, run: () => void): void {
    this.#tasks.push({ at, run });
    this.#tasks.sort((a, b) => a.at - b.at);
  }

  advance(to: number): void {
    while (this.#tasks[0] && this.#tasks[0].at <= to) {
      const task = this.#tasks.shift()!;
      this.clock.frozen_time = task.at;
      task.run();
    }
    this.clock.frozen_time = to;
  }
}

export const DAY = 86_400;

export function nextMonth(time: number): number {
  const date = new Date(time * 1000);
  const day = date.getUTCDate();
  date.setUTCDate(1);
  date.setUTCMonth(date.getUTCMonth() + 1);
  const lastDay = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)).getUTCDate();
  date.setUTCDate(Math.min(day, lastDay));
  return date.getTime() / 1000;
}
