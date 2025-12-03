import type { PricingEstimates } from '../types/aws';

interface Props {
  open: boolean;
  serviceName: string;
  pricingNotes: string;
  pricingEstimates?: PricingEstimates | null;
  onClose: () => void;
}

export function PricingModal({ open, serviceName, pricingNotes, pricingEstimates, onClose }: Props) {
  if (!open) return null;

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal">
        <header className="modal-header">
          <h2>Pricing notes — {serviceName}</h2>
          <button onClick={onClose} aria-label="Close pricing notes">
            ✕
          </button>
        </header>
        <div className="modal-body">
          <p>{pricingNotes}</p>
          {pricingEstimates && (
            <section className="pricing-estimates">
              {pricingEstimates.example_scenarios && (
                <>
                  <h3>Example scenarios</h3>
                  <ul>
                    {Object.entries(pricingEstimates.example_scenarios).map(([label, desc]) => (
                      <li key={label}>
                        <strong>{label}:</strong> {desc}
                      </li>
                    ))}
                  </ul>
                </>
              )}
              {pricingEstimates.notes && (
                <p className="pricing-notes-extra">{pricingEstimates.notes}</p>
              )}
            </section>
          )}
        </div>
        <footer className="modal-footer">
          <button onClick={onClose}>Close</button>
        </footer>
      </div>
    </div>
  );
}
