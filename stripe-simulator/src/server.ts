import { buildSimulator } from './simulator.ts';

const port = Number(process.env.SIMULATOR_PORT ?? 4242);
await buildSimulator().app.listen({ host: '127.0.0.1', port });
console.log(`Simulated Stripe ready on http://127.0.0.1:${port}. It is not Stripe: nothing leaves this machine`);
