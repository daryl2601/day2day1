import type { Gate } from '../../lib/gate';

/** A quiet note for guests. Tools are free; an account only saves and syncs personal data. */
export default function GateNote({ gate }: { gate: Gate }) {
  if (!gate.ready || gate.signedIn) return null;
  return <p className="gate gate--free" role="note">Free to use, no account needed. Your work stays on this device. <a href="/login/">Log in</a> if you want it saved to your account.</p>;
}
