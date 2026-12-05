import React from 'react';
import { Shield, BookOpen, Cpu, CheckCircle2, Award, FileText, Database, Lock, BarChart3, Check } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="container" style={{ paddingTop: '2.5rem', paddingBottom: '3.5rem', maxWidth: '860px' }}>
      
      <div style={{ marginBottom: '2rem' }}>
        <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--color-accent-dark)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
          Platform Overview & Architecture
        </span>
        <h1 style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--color-primary)', marginTop: '0.25rem', marginBottom: '0.75rem', letterSpacing: '-0.02em' }}>
          About ParyavaranX
        </h1>
        <p style={{ fontSize: '1rem', color: 'var(--color-text-secondary)', lineHeight: 1.6 }}>
          An intelligent environmental incident management and automated AI classification platform connecting citizens with statutory enforcement authorities.
        </p>
      </div>

      <div className="card" style={{ marginBottom: '2rem', borderLeft: '4px solid var(--color-primary)', backgroundColor: 'var(--color-bg-warm)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
          <Shield size={18} color="var(--color-primary)" />
          <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--color-primary)' }}>
            Mission & Core Purpose
          </h3>
        </div>
        <p style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)', lineHeight: 1.6, marginBottom: '0.75rem' }}>
          ParyavaranX modernizes environmental grievance redressal by combining calibrated machine learning with spatial verification. The platform automates complaint categorization, detects anomaly patterns, routes issues to designated municipal and state enforcement departments, and ensures closed-loop accountability with citizen verification.
        </p>
        <p style={{ fontSize: '0.8125rem', color: 'var(--color-text-subtle)' }}>
          Engineered for high-volume complaint intake, automated triage, and transparent statutory dispatch.
        </p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        
        {/* Section 1: Problem & Objective */}
        <section>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-primary)', marginBottom: '0.75rem' }}>
            1. Problem Statement & Motivation
          </h2>
          <p style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)', lineHeight: 1.6, marginBottom: '0.75rem' }}>
            Traditional environmental monitoring systems rely predominantly on stationary ambient air quality stations and sound level meters.
            While valuable, these sensor arrays fail to capture dynamic citizen grievances such as localized open garbage fires, midnight loudspeaker violations, intermittent factory smoke plumes, and neighborhood demolition drilling.
          </p>
          <p style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)', lineHeight: 1.6 }}>
            Conversely, conventional municipal grievance portals suffer from misrouted complaints, citizen fatigue, delayed response times, and an absence of automated intelligence.
            ParyavaranX bridges that gap with automated NLP classification, confidence-calibrated routing, and rapid authority dispatch.
          </p>
        </section>

        {/* Section 2: Dataset & Label Mapping */}
        <section>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-primary)', marginBottom: '0.75rem' }}>
            2. Physical Source Mapping Strategy
          </h2>
          <p style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)', lineHeight: 1.6, marginBottom: '0.75rem' }}>
            The classification engine maps raw complaint narratives into physical emission sources and associates them with designated enforcement bodies:
          </p>
          <div className="table-container" style={{ marginBottom: '1rem' }}>
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Grievance Category</th>
                  <th>Physical Source Mapping</th>
                  <th>Primary Responsible Department</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Air Pollution - PM2.5</td>
                  <td>Vehicle exhaust / Diesel emissions</td>
                  <td>Transport Office & Pollution Control Board</td>
                </tr>
                <tr>
                  <td>Air Pollution - PM10</td>
                  <td>Construction dust / Loose road dust</td>
                  <td>Municipal Corporation Building Cell</td>
                </tr>
                <tr>
                  <td>Air Pollution - SO2 / CO</td>
                  <td>Factory boiler emissions / Industrial combustion</td>
                  <td>Industrial Vigilance Wing</td>
                </tr>
                <tr>
                  <td>Air Pollution - NH3</td>
                  <td>Garbage burning / Waste decomposition</td>
                  <td>Municipal Solid Waste Management</td>
                </tr>
                <tr>
                  <td>Loudspeaker / DJ Noise</td>
                  <td>Night amplified sound / Unlicensed sound systems</td>
                  <td>Police Environmental & Noise Cell (112)</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* Section 3: Measured Model Performance */}
        <section>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-primary)', marginBottom: '0.75rem' }}>
            3. AI Classification Architecture & Benchmarks
          </h2>
          <p style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)', lineHeight: 1.6, marginBottom: '0.75rem' }}>
            The system employs multi-task classification heads with calibrated probability distributions, benchmarked against rigorous held-out test splits:
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1rem' }}>
            <div className="card" style={{ padding: '1rem' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--color-text-subtle)', fontWeight: 600 }}>Task 1: Pollution Type</span>
              <h3 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--color-primary)' }}>100.0%</h3>
              <span style={{ fontSize: '0.6875rem', color: '#15803d' }}>Air vs. Noise (Macro-F1: 1.00)</span>
            </div>
            <div className="card" style={{ padding: '1rem' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--color-text-subtle)', fontWeight: 600 }}>Task 2: Source Category</span>
              <h3 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--color-primary)' }}>94.86%</h3>
              <span style={{ fontSize: '0.6875rem', color: '#15803d' }}>21 classes (Macro-F1: 0.947)</span>
            </div>
            <div className="card" style={{ padding: '1rem' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--color-text-subtle)', fontWeight: 600 }}>Task 3: Severity</span>
              <h3 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--color-primary)' }}>95.23%</h3>
              <span style={{ fontSize: '0.6875rem', color: '#15803d' }}>Low / Med / High (Macro-F1: 0.952)</span>
            </div>
          </div>
        </section>

        {/* Section 4: Uncertainty & Privacy */}
        <section>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-primary)', marginBottom: '0.75rem' }}>
            4. Uncertainty Handling & Privacy Architecture
          </h2>
          <p style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)', lineHeight: 1.6, marginBottom: '0.75rem' }}>
            <strong>Uncertainty Review:</strong> When model calibrated confidence is below 65% for any task, the system automatically flags <code>requires_manual_review = true</code>, routing the grievance to an administrator verification queue before dispatch.
          </p>
          <p style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)', lineHeight: 1.6 }}>
            <strong>Data Privacy & Security:</strong> In accordance with statutory cybersecurity standards, citizen identities, contact numbers, and precise GPS incident coordinates are NEVER exposed through public APIs or maps. Only aggregate district centroid data is surfaced publicly.
          </p>
        </section>

      </div>

    </div>
  );
}
