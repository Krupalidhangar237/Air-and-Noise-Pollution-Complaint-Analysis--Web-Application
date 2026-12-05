import React from 'react';
import { Send, MapPin, Cpu, CheckCircle2, AlertCircle, Shield, HelpCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function HowItWorksPage() {
  return (
    <div className="container" style={{ paddingTop: '2.5rem', paddingBottom: '3.5rem', maxWidth: '880px' }}>
      
      <div style={{ marginBottom: '2rem' }}>
        <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--color-accent-dark)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
          Citizen Guidance & Regulatory Standards
        </span>
        <h1 style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--color-primary)', marginTop: '0.25rem', marginBottom: '0.75rem' }}>
          How the Pollution Complaint Process Works
        </h1>
        <p style={{ fontSize: '1rem', color: 'var(--color-text-secondary)', lineHeight: 1.6 }}>
          Learn how to file an effective environmental complaint, understand the statutory lifecycle, and explore statutory noise and air regulations.
        </p>
      </div>

      {/* Workflow Steps */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', marginBottom: '3rem' }}>
        
        <div className="card" style={{ display: 'flex', gap: '1.25rem', alignItems: 'flex-start' }}>
          <div style={{ backgroundColor: 'var(--color-primary)', color: '#ffffff', width: '40px', height: '40px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, flexShrink: 0 }}>
            1
          </div>
          <div>
            <h3 style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--color-primary)', marginBottom: '0.35rem' }}>
              Create and Verify Citizen Account
            </h3>
            <p style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)', lineHeight: 1.5 }}>
              Register using your name and valid email address. Enter the 6-digit one-time password (OTP) sent to your inbox to activate your account.
              Account verification prevents frivolous and duplicate bot submissions.
            </p>
          </div>
        </div>

        <div className="card" style={{ display: 'flex', gap: '1.25rem', alignItems: 'flex-start' }}>
          <div style={{ backgroundColor: 'var(--color-primary)', color: '#ffffff', width: '40px', height: '40px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, flexShrink: 0 }}>
            2
          </div>
          <div>
            <h3 style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--color-primary)', marginBottom: '0.35rem' }}>
              Submit Grievance with Incident Location
            </h3>
            <p style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)', lineHeight: 1.5 }}>
              Describe the pollution incident in English (e.g., location, time of day, emission color, persistent machinery noise).
              Use the GPS "Detect Location" button or click on the interactive map to pin the exact coordinates.
              Photos or audio clips are not accepted on the portal to prevent data tampering.
            </p>
          </div>
        </div>

        <div className="card" style={{ display: 'flex', gap: '1.25rem', alignItems: 'flex-start' }}>
          <div style={{ backgroundColor: 'var(--color-primary)', color: '#ffffff', width: '40px', height: '40px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, flexShrink: 0 }}>
            3
          </div>
          <div>
            <h3 style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--color-primary)', marginBottom: '0.35rem' }}>
              Automated NLP Analysis & Departmental Routing
            </h3>
            <p style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)', lineHeight: 1.5 }}>
              The NLP model reads your complaint and predicts:
              <br />
              1. <strong>Pollution Type:</strong> Air or Noise.<br />
              2. <strong>Source Category:</strong> (e.g., Vehicle Exhaust, Industrial Fumes, DJ Loudspeakers, Demolition Dust).<br />
              3. <strong>Severity Level:</strong> Low, Medium, or High.<br />
              A designated statutory authority (MPCB, Municipal Health Cell, or Traffic Police) is recommended by the routing engine.
            </p>
          </div>
        </div>

        <div className="card" style={{ display: 'flex', gap: '1.25rem', alignItems: 'flex-start' }}>
          <div style={{ backgroundColor: 'var(--color-primary)', color: '#ffffff', width: '40px', height: '40px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, flexShrink: 0 }}>
            4
          </div>
          <div>
            <h3 style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--color-primary)', marginBottom: '0.35rem' }}>
              Investigation & Resolution Confirmation
            </h3>
            <p style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)', lineHeight: 1.5 }}>
              Authorities review the complaint, confirm department assignment, and dispatch field inspectors.
              When marked Resolved, you receive an alert. You must then confirm whether the pollution has ceased.
              If the problem continues, you can report it directly on your dashboard to return the case to Under Review.
            </p>
          </div>
        </div>

      </div>

      {/* Permissible Ambient Noise Standards */}
      <section style={{ marginBottom: '3rem' }}>
        <h2 style={{ fontSize: '1.375rem', fontWeight: 700, color: 'var(--color-primary)', marginBottom: '0.75rem' }}>
          Statutory Ambient Noise Standards (CPCB)
        </h2>
        <p style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)', marginBottom: '1rem' }}>
          Prescribed under the Noise Pollution (Regulation and Control) Rules, 2000 for day (06:00 to 22:00) and night (22:00 to 06:00):
        </p>

        <div className="table-container">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Area Code</th>
                <th>Category of Area / Zone</th>
                <th>Day Limit (Leq dB(A))</th>
                <th>Night Limit (Leq dB(A))</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>(A)</td>
                <td>Industrial Area</td>
                <td>75 dB(A)</td>
                <td>70 dB(A)</td>
              </tr>
              <tr>
                <td>(B)</td>
                <td>Commercial Area</td>
                <td>65 dB(A)</td>
                <td>55 dB(A)</td>
              </tr>
              <tr>
                <td>(C)</td>
                <td>Residential Area</td>
                <td>55 dB(A)</td>
                <td>45 dB(A)</td>
              </tr>
              <tr>
                <td>(D)</td>
                <td>Silence Zone (100m around Hospitals, Courts, Schools)</td>
                <td>50 dB(A)</td>
                <td>40 dB(A)</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p style={{ fontSize: '0.75rem', color: 'var(--color-text-subtle)', marginTop: '0.5rem' }}>
          * Operation of loudspeakers and high-decibel music systems in residential or silence zones past 10:00 PM is strictly prohibited without magistrate permission.
        </p>
      </section>

      {/* FAQs */}
      <section>
        <h2 style={{ fontSize: '1.375rem', fontWeight: 700, color: 'var(--color-primary)', marginBottom: '1rem' }}>
          Frequently Asked Questions (FAQ)
        </h2>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="card">
            <h4 style={{ fontSize: '0.9375rem', fontWeight: 700, color: 'var(--color-primary)', marginBottom: '0.35rem' }}>
              Can other citizens see my personal complaint or address?
            </h4>
            <p style={{ fontSize: '0.8125rem', color: 'var(--color-text-secondary)', lineHeight: 1.5 }}>
              No. The public map and public APIs only show district-level statistics. Only you and authorized state administrators can see your exact coordinates and complaint description.
            </p>
          </div>

          <div className="card">
            <h4 style={{ fontSize: '0.9375rem', fontWeight: 700, color: 'var(--color-primary)', marginBottom: '0.35rem' }}>
              What happens if the AI predicts the wrong pollution category?
            </h4>
            <p style={{ fontSize: '0.8125rem', color: 'var(--color-text-secondary)', lineHeight: 1.5 }}>
              On your complaint tracking page, you will find a "Feedback on Prediction" button. You can propose the correct category. Administrators review citizen feedback and can apply authoritative corrections.
            </p>
          </div>

          <div className="card">
            <h4 style={{ fontSize: '0.9375rem', fontWeight: 700, color: 'var(--color-primary)', marginBottom: '0.35rem' }}>
              Can I withdraw or edit my complaint after submitting?
            </h4>
            <p style={{ fontSize: '0.8125rem', color: 'var(--color-text-secondary)', lineHeight: 1.5 }}>
              Once submitted, complaints are registered into an immutable state ledger to maintain legal integrity. Any clarifications should be communicated during the resolution confirmation step.
            </p>
          </div>
        </div>
      </section>

    </div>
  );
}
