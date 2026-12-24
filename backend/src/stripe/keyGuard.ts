import { invalid } from '../domain/errors.ts';

/** Test keys only. Everything else is rejected before any request is made. */
export function assertTestKey(key: string): void {
  if (!/^(sk|rk)_test_[A-Za-z0-9_]+$/.test(key)) {
    throw invalid('Only Stripe test keys are accepted: they start with sk_test_ or rk_test_');
  }
}
