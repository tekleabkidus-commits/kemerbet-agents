interface Props {
  displayNumber: number;
  telegramUsername: string;
}

function pad(n: number): string {
  return String(n).padStart(2, '0');
}

export default function DisabledCard({ displayNumber, telegramUsername }: Props) {
  return (
    <section className="o2-card o2-disabled-card" aria-label="Account disabled">
      <h2>Account disabled</h2>
      <p>
        Agent #{pad(displayNumber)} (@{telegramUsername}) — your account has been disabled. Please
        contact admin.
      </p>
    </section>
  );
}
