import { invalid } from './errors.ts';

const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]']);

/** Local receivers are free. Any other host needs HTTPS and an explicit confirmation. */
export function assertReceiverUrl(value: string, allowRemote: boolean): void {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw invalid('receiverUrl is not a valid URL');
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') throw invalid('receiverUrl must use http or https');
  if (url.username || url.password) throw invalid('receiverUrl must not contain credentials');
  if (LOCAL_HOSTS.has(url.hostname) || url.hostname.endsWith('.localhost')) return;
  if (!allowRemote) throw invalid('A receiver outside this machine needs allowRemote: confirm it is not production');
  if (url.protocol !== 'https:') throw invalid('A receiver outside this machine must use https');
}
