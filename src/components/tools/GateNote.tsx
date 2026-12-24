import type { Gate } from '../../lib/gate';

/** Tells a visitor about their one free try, or invites them to sign up once it is used. */
export default function GateNote({ gate }: { gate: Gate }) {
  if (!gate.ready || gate.signedIn || !gate.gated) return null;
  if (gate.canUse) return <p className="gate gate--free" role="status"><b>1 free try.</b> No sign-up needed for your first one. A free account unlocks unlimited use.</p>;
  return (
    <div className="gate gate--lock" role="alert">
      <p><b>Your free try is used.</b> Create a free account to keep using every tool, and keep your files and settings.</p>
      <div className="gate__go"><a className="btn" href="/#join">Sign up free</a><a className="btn btn--ghost" href="/login/">Log in</a></div>
    </div>
  );
}
