import { useState, useMemo, useRef, useEffect, useId } from 'react';

export const fonts = [
  'https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700&family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap',
];

export const css = `
:scope {
  box-sizing: border-box;
  overflow-x: clip;
  -webkit-font-smoothing: antialiased;
  text-rendering: optimizeLegibility;
}

:scope *,
:scope *::before,
:scope *::after {
  box-sizing: border-box;
}

:scope ::selection {
  background-color: var(--color-primary-soft);
  color: var(--color-primary-text);
}

.rc-container {
  width: 100%;
  max-width: var(--container-max);
  margin-inline: auto;
  padding-inline: var(--space-6);
}

.rc-header {
  position: sticky;
  top: var(--space-0);
  z-index: 30;
  background-color: color-mix(in srgb, var(--color-bg) 92%, transparent);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid var(--color-border);
}

.rc-header-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-6);
  min-height: var(--space-16);
  padding-block: var(--space-3);
}

.rc-brand {
  display: inline-flex;
  align-items: center;
  gap: var(--space-3);
  color: var(--color-text);
  text-decoration: none;
  border-radius: var(--radius-sm);
  transition: opacity 160ms ease;
}

.rc-brand:hover {
  opacity: 0.86;
}

.rc-brand:focus-visible,
.rc-nav-link:focus-visible,
.rc-btn:focus-visible,
.rc-chip:focus-visible,
.rc-stage-tab:focus-visible,
.rc-service-option:focus-visible,
.rc-input:focus-visible,
.rc-icon-btn:focus-visible,
.rc-footer-link:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}

.rc-dark-band .rc-chip:focus-visible,
.rc-dark-band .rc-btn:focus-visible {
  outline-color: var(--color-primary-inverse);
}

.rc-nav-desktop {
  display: flex;
  align-items: center;
  gap: var(--space-6);
}

.rc-nav-link {
  color: var(--color-text-secondary);
  text-decoration: none;
  font-size: var(--text-sm);
  font-weight: var(--weight-medium);
  padding-block: var(--space-2);
  border-radius: var(--radius-xs);
  transition: color 160ms ease;
}

.rc-nav-link:hover {
  color: var(--color-primary);
}

.rc-header-actions {
  display: flex;
  align-items: center;
  gap: var(--space-3);
}

.rc-mobile-toggle {
  display: none;
  align-items: center;
  justify-content: center;
  width: var(--space-12);
  height: var(--space-12);
  border-radius: var(--radius-sm);
  border: 1px solid var(--color-border-strong);
  background-color: var(--color-surface-elevated);
  color: var(--color-text);
  cursor: pointer;
  transition: background-color 160ms ease, border-color 160ms ease;
}

.rc-mobile-toggle:hover {
  background-color: var(--color-surface);
  border-color: var(--color-primary);
}

.rc-mobile-drawer {
  display: none;
  border-top: 1px solid var(--color-border);
  background-color: var(--color-surface-elevated);
  padding: var(--space-4) var(--space-6) var(--space-6);
}

.rc-mobile-drawer[data-open="true"] {
  display: block;
}

.rc-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  padding: var(--space-3) var(--space-5);
  border-radius: var(--radius-sm);
  font-family: var(--font-sans);
  font-size: var(--text-sm);
  font-weight: var(--weight-semibold);
  line-height: var(--leading-snug);
  text-decoration: none;
  cursor: pointer;
  border: 1px solid var(--color-border-strong);
  transition: background-color 180ms cubic-bezier(0.16, 1, 0.3, 1), border-color 180ms ease, color 180ms ease, transform 180ms cubic-bezier(0.16, 1, 0.3, 1), box-shadow 180ms ease;
  white-space: nowrap;
}

.rc-btn:active:not(:disabled) {
  transform: translateY(1px);
}

.rc-btn:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.rc-btn-primary {
  background-color: var(--color-primary);
  border-color: var(--color-primary);
  color: var(--color-text-inverse);
  box-shadow: 0 2px 8px color-mix(in srgb, var(--color-primary) 22%, transparent);
}

.rc-btn-primary:hover:not(:disabled) {
  background-color: var(--color-primary-hover);
  border-color: var(--color-primary-hover);
  box-shadow: 0 6px 16px color-mix(in srgb, var(--color-primary) 26%, transparent);
}

.rc-btn-secondary {
  background-color: var(--color-surface-elevated);
  border-color: var(--color-border-strong);
  color: var(--color-text);
}

.rc-btn-secondary:hover:not(:disabled) {
  background-color: var(--color-surface);
  border-color: var(--color-text-secondary);
}

.rc-btn-ghost {
  background-color: var(--color-bg);
  border-color: var(--color-border);
  color: var(--color-text-secondary);
}

.rc-btn-ghost:hover:not(:disabled) {
  background-color: var(--color-surface);
  color: var(--color-text);
  border-color: var(--color-border-strong);
}

.rc-btn-sm {
  padding: var(--space-2) var(--space-3);
  font-size: var(--text-xs);
}

.rc-hero-section {
  position: relative;
  padding-block: var(--space-14) var(--space-20);
  background-image: radial-gradient(
    ellipse 64% 58% at 78% 36%,
    color-mix(in srgb, var(--color-primary) 7%, transparent),
    color-mix(in srgb, var(--color-bg) 0%, transparent) 72%
  );
}

.rc-hero-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.02fr) minmax(0, 0.98fr);
  gap: var(--space-10);
  align-items: center;
}

.rc-hero-title {
  font-size: var(--text-5xl);
  line-height: var(--leading-tight);
  letter-spacing: var(--tracking-tight);
  margin: var(--space-0) var(--space-0) var(--space-8);
  text-wrap: balance;
}

.rc-hero-ctas {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-3);
  margin-bottom: var(--space-8);
}

.rc-hero-proof {
  display: flex;
  align-items: center;
  flex-wrap: nowrap;
  gap: var(--space-4);
  padding-top: var(--space-6);
  border-top: 1px solid var(--color-border);
}

.rc-hero-feature {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
  white-space: nowrap;
  flex-shrink: 0;
}

/* HERO BESPOKE SVG + FOCUSED HP APP UI VISUALIZATIONS (UNBOXED) */
.rc-motion-stage {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.rc-motion-canvas {
  position: relative;
  width: 100%;
  min-height: 352px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.rc-scene-frame {
  position: relative;
  width: 100%;
  max-width: 556px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.rc-hero-svg {
  width: 100%;
  height: auto;
  display: block;
  overflow: visible;
}

.rc-svg-scene-enter {
  animation: rcSceneEnter 320ms cubic-bezier(0.16, 1, 0.3, 1) both;
}

.rc-svg-phone-screen-enter {
  animation: rcPhoneSlideIn 320ms cubic-bezier(0.16, 1, 0.3, 1) both;
}

/* SVG CHOREOGRAPHY ANIMATIONS */
.rc-svg-orbit-ring {
  stroke-dasharray: 5 7;
  animation: rcDashFlow 16s linear infinite;
}

.rc-svg-stack {
  transform-box: fill-box;
  transform-origin: center bottom;
  animation: rcStackDrop 540ms cubic-bezier(0.16, 1, 0.3, 1) both;
}

.rc-svg-pan {
  animation: rcPanPress 540ms cubic-bezier(0.16, 1, 0.3, 1) both;
}

.rc-svg-needle {
  transform-origin: 132px 244px;
  animation: rcNeedleSweep 720ms cubic-bezier(0.16, 1, 0.3, 1) 120ms both;
}

.rc-svg-sparkle-a {
  transform-box: fill-box;
  transform-origin: center;
  animation: rcSparklePop 1.8s ease-in-out infinite;
}

.rc-svg-sparkle-b {
  transform-box: fill-box;
  transform-origin: center;
  animation: rcSparklePop 1.8s ease-in-out 460ms infinite;
}

.rc-svg-drum-spin {
  transform-origin: 132px 208px;
  animation: rcDrumRotate 5s linear infinite;
}

.rc-svg-wave-a {
  animation: rcWaveSlide 2.4s ease-in-out infinite alternate;
}

.rc-svg-wave-b {
  animation: rcWaveSlideAlt 3s ease-in-out infinite alternate;
}

.rc-svg-bubble-a {
  animation: rcBubbleDrift 2.2s ease-in-out infinite;
}

.rc-svg-bubble-b {
  animation: rcBubbleDrift 2.6s ease-in-out 340ms infinite;
}

.rc-svg-bubble-c {
  animation: rcBubbleDrift 2s ease-in-out 680ms infinite;
}

.rc-svg-receipt {
  animation: rcReceiptFeed 560ms cubic-bezier(0.16, 1, 0.3, 1) both;
}

.rc-svg-stamper {
  transform-box: fill-box;
  transform-origin: center bottom;
  animation: rcStamperPress 720ms cubic-bezier(0.16, 1, 0.3, 1) 200ms both;
}

.rc-svg-stamp-mark {
  transform-box: fill-box;
  transform-origin: center;
  animation: rcStampSealIn 380ms cubic-bezier(0.16, 1, 0.3, 1) 320ms both;
}

.rc-svg-bundle {
  transform-box: fill-box;
  transform-origin: center bottom;
  animation: rcFloatSlow 3.6s ease-in-out infinite;
}

.rc-svg-signal-path {
  stroke-dasharray: 6 6;
  animation: rcDashFlow 4.4s linear infinite;
}

.rc-svg-ripple-a {
  transform-box: fill-box;
  transform-origin: center;
  animation: rcRippleExpand 1.8s ease-out infinite;
}

.rc-svg-ripple-b {
  transform-box: fill-box;
  transform-origin: center;
  animation: rcRippleExpand 1.8s ease-out 620ms infinite;
}

.rc-svg-check-draw {
  stroke-dasharray: 56;
  stroke-dashoffset: 56;
  animation: rcCheckDraw 480ms cubic-bezier(0.16, 1, 0.3, 1) 180ms forwards;
}

.rc-svg-bar-fill {
  transform-box: fill-box;
  transform-origin: left center;
  animation: rcFillSweep 580ms cubic-bezier(0.16, 1, 0.3, 1) 140ms both;
}

.rc-svg-row-pop {
  transform-box: fill-box;
  transform-origin: center;
  animation: rcRowPop 420ms cubic-bezier(0.16, 1, 0.3, 1) 180ms both;
}

.rc-svg-tap-ring {
  transform-box: fill-box;
  transform-origin: center;
  animation: rcRippleExpand 1.6s ease-out 260ms infinite;
}

.rc-motion-stage[data-timeline-paused="true"] .rc-svg-orbit-ring,
.rc-motion-stage[data-timeline-paused="true"] .rc-svg-drum-spin,
.rc-motion-stage[data-timeline-paused="true"] .rc-svg-wave-a,
.rc-motion-stage[data-timeline-paused="true"] .rc-svg-wave-b,
.rc-motion-stage[data-timeline-paused="true"] .rc-svg-signal-path,
.rc-motion-stage[data-timeline-paused="true"] .rc-svg-ripple-a,
.rc-motion-stage[data-timeline-paused="true"] .rc-svg-ripple-b,
.rc-motion-stage[data-timeline-paused="true"] .rc-svg-tap-ring {
  animation-play-state: paused;
}

@keyframes rcSceneEnter {
  from {
    opacity: 0.72;
    transform: translateY(7px) scale(0.985);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

@keyframes rcPhoneSlideIn {
  from {
    opacity: 0.68;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes rcFloatSlow {
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-5px);
  }
}

@keyframes rcDashFlow {
  from {
    stroke-dashoffset: 0;
  }
  to {
    stroke-dashoffset: -120;
  }
}

@keyframes rcStackDrop {
  0% {
    transform: translateY(-16px);
  }
  65% {
    transform: translateY(4px) scaleY(0.96);
  }
  100% {
    transform: translateY(0) scaleY(1);
  }
}

@keyframes rcPanPress {
  0% {
    transform: translateY(0);
  }
  55% {
    transform: translateY(4px);
  }
  100% {
    transform: translateY(0);
  }
}

@keyframes rcNeedleSweep {
  0% {
    transform: rotate(-52deg);
  }
  72% {
    transform: rotate(44deg);
  }
  100% {
    transform: rotate(36deg);
  }
}

@keyframes rcSparklePop {
  0%, 100% {
    transform: scale(0.86) rotate(0deg);
    opacity: 0.72;
  }
  50% {
    transform: scale(1.12) rotate(12deg);
    opacity: 1;
  }
}

@keyframes rcDrumRotate {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

@keyframes rcWaveSlide {
  from {
    transform: translateX(-14px);
  }
  to {
    transform: translateX(14px);
  }
}

@keyframes rcWaveSlideAlt {
  from {
    transform: translateX(12px);
  }
  to {
    transform: translateX(-12px);
  }
}

@keyframes rcBubbleDrift {
  0%, 100% {
    transform: translateY(0) scale(0.96);
    opacity: 0.82;
  }
  50% {
    transform: translateY(-9px) scale(1.06);
    opacity: 1;
  }
}

@keyframes rcReceiptFeed {
  0% {
    transform: translateY(-42px);
  }
  100% {
    transform: translateY(0);
  }
}

@keyframes rcStamperPress {
  0% {
    transform: translate(12px, -18px) rotate(10deg);
  }
  45% {
    transform: translate(-12px, 12px) rotate(-5deg);
  }
  72% {
    transform: translate(4px, -4px) rotate(3deg);
  }
  100% {
    transform: translate(0, 0) rotate(0deg);
  }
}

@keyframes rcStampSealIn {
  0% {
    opacity: 0.5;
    transform: scale(1.18) rotate(-6deg);
  }
  75% {
    opacity: 1;
    transform: scale(0.97) rotate(-2deg);
  }
  100% {
    opacity: 1;
    transform: scale(1) rotate(-2deg);
  }
}

@keyframes rcRippleExpand {
  0% {
    transform: scale(0.75);
    opacity: 0.85;
  }
  100% {
    transform: scale(1.65);
    opacity: 0;
  }
}

@keyframes rcCheckDraw {
  from {
    stroke-dashoffset: 56;
  }
  to {
    stroke-dashoffset: 0;
  }
}

@keyframes rcFillSweep {
  from {
    transform: scaleX(0.12);
  }
  to {
    transform: scaleX(1);
  }
}

@keyframes rcRowPop {
  0% {
    opacity: 0.72;
    transform: scale(0.94);
  }
  70% {
    opacity: 1;
    transform: scale(1.03);
  }
  100% {
    opacity: 1;
    transform: scale(1);
  }
}

.rc-section {
  padding-block: var(--space-20);
  scroll-margin-top: var(--space-20);
}

.rc-section-title {
  font-size: var(--text-4xl);
  line-height: var(--leading-tight);
  letter-spacing: var(--tracking-tight);
  margin: var(--space-0) var(--space-0) var(--space-4);
  text-wrap: balance;
}

.rc-compare-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-6);
  align-items: stretch;
}

.rc-stage-rail {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: var(--space-3);
  margin-bottom: var(--space-6);
}

.rc-stage-tab {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-2);
  padding: var(--space-4);
  border-radius: var(--radius-md);
  border: 1px solid var(--color-border);
  background-color: var(--color-surface-elevated);
  color: var(--color-text);
  text-align: left;
  cursor: pointer;
  transition: background-color 160ms ease, border-color 160ms ease, box-shadow 160ms ease;
}

.rc-stage-tab:hover {
  border-color: var(--color-primary);
  background-color: var(--color-bg);
}

.rc-stage-tab[aria-selected="true"] {
  background-color: var(--color-primary);
  border-color: var(--color-primary);
  color: var(--color-text-inverse);
  box-shadow: 0 8px 20px color-mix(in srgb, var(--color-primary) 22%, transparent);
}

.rc-stage-tab[aria-selected="true"] .rc-stage-step-num {
  color: var(--color-primary-inverse);
}

.rc-stage-step-num {
  color: var(--color-text-muted);
}

.rc-stage-detail {
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) minmax(0, 0.85fr);
  gap: var(--space-8);
  padding: var(--space-8);
  background-color: var(--color-surface-elevated);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
}

.rc-calc-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.08fr) minmax(0, 0.92fr);
  gap: var(--space-8);
  align-items: start;
}

.rc-service-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-3);
}

.rc-service-option {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  padding: var(--space-4);
  border-radius: var(--radius-md);
  border: 1px solid var(--color-border);
  background-color: var(--color-surface-elevated);
  color: var(--color-text);
  text-align: left;
  cursor: pointer;
  transition: border-color 150ms ease, background-color 150ms ease, box-shadow 150ms ease;
}

.rc-service-option:hover {
  border-color: var(--color-primary);
}

.rc-service-option[data-selected="true"] {
  border-color: var(--color-primary);
  background-color: var(--color-primary-soft);
  box-shadow: 0 0 0 1px var(--color-primary);
}

.rc-icon-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: var(--space-12);
  height: var(--space-12);
  border-radius: var(--radius-sm);
  border: 1px solid var(--color-border-strong);
  background-color: var(--color-surface-elevated);
  color: var(--color-text);
  cursor: pointer;
  transition: background-color 150ms ease, border-color 150ms ease;
}

.rc-icon-btn:hover:not(:disabled) {
  background-color: var(--color-surface-subtle);
  border-color: var(--color-primary);
}

.rc-icon-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.rc-input {
  width: 100%;
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-sm);
  border: 1px solid var(--color-border-strong);
  background-color: var(--color-surface-elevated);
  color: var(--color-text);
  font-family: var(--font-sans);
  font-size: var(--text-base);
  line-height: var(--leading-snug);
  transition: border-color 150ms ease, box-shadow 150ms ease;
}

.rc-input:hover {
  border-color: var(--color-text-secondary);
}

.rc-input:focus-visible {
  border-color: var(--color-primary);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-primary) 16%, transparent);
}

.rc-input::placeholder {
  color: var(--color-text-muted);
}

.rc-chip {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-pill);
  border: 1px solid var(--color-border-strong);
  background-color: var(--color-surface-elevated);
  color: var(--color-text-secondary);
  font-family: var(--font-sans);
  font-size: var(--text-xs);
  font-weight: var(--weight-medium);
  cursor: pointer;
  transition: background-color 150ms ease, border-color 150ms ease, color 150ms ease;
}

.rc-chip:hover {
  border-color: var(--color-primary);
  color: var(--color-primary-text);
}

.rc-chip[data-active="true"] {
  background-color: var(--color-primary);
  border-color: var(--color-primary);
  color: var(--color-text-inverse);
}

.rc-dark-band .rc-chip {
  background-color: var(--color-ink-soft);
  border-color: var(--color-border-inverse);
  color: var(--color-text-inverse);
  justify-content: flex-start;
  align-items: center;
  text-align: left;
  border-radius: var(--radius-md);
  padding: var(--space-3) var(--space-4);
  font-size: var(--text-sm);
}

.rc-preset-text {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  column-gap: var(--space-2);
  row-gap: var(--space-1);
  min-width: var(--space-0);
}

.rc-dark-band .rc-chip:hover {
  border-color: var(--color-primary-inverse);
  color: var(--color-text-inverse);
  background-color: color-mix(in srgb, var(--color-primary-inverse) 12%, var(--color-ink-soft));
}

.rc-invoice-sheet {
  background-color: var(--color-surface-elevated);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-xl);
  padding: var(--space-6);
  box-shadow:
    0 18px 38px color-mix(in srgb, var(--color-ink) 7%, transparent),
    0 2px 6px color-mix(in srgb, var(--color-ink) 4%, transparent);
}

.rc-track-grid {
  display: grid;
  grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr);
  gap: var(--space-10);
  align-items: start;
}

.rc-track-form-row {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-4);
}

.rc-ops-grid {
  display: grid;
  grid-template-columns: minmax(0, 0.85fr) minmax(0, 1.15fr);
  gap: var(--space-12);
  align-items: start;
}

.rc-cta-band {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-8);
  padding: var(--space-10);
  background-color: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-xl);
}

.rc-footer-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.4fr) minmax(0, 0.8fr) minmax(0, 0.8fr);
  gap: var(--space-10);
}

.rc-footer-link {
  color: var(--color-text-secondary);
  text-decoration: none;
  font-size: var(--text-sm);
  padding-block: var(--space-1);
  border-radius: var(--radius-xs);
  transition: color 150ms ease;
}

.rc-footer-link:hover {
  color: var(--color-primary);
}

.rc-tabular {
  font-variant-numeric: tabular-nums;
}

@media (max-width: 1024px) {
  .rc-hero-title {
    font-size: var(--text-4xl);
  }

  .rc-hero-grid,
  .rc-calc-grid,
  .rc-track-grid,
  .rc-ops-grid {
    grid-template-columns: minmax(0, 1fr);
    gap: var(--space-8);
  }

  .rc-stage-rail {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .rc-stage-detail {
    grid-template-columns: minmax(0, 1fr);
    gap: var(--space-6);
    padding: var(--space-6);
  }
}

@media (max-width: 768px) {
  .rc-container {
    padding-inline: var(--space-4);
  }

  .rc-nav-desktop,
  .rc-header-actions {
    display: none;
  }

  .rc-mobile-toggle {
    display: inline-flex;
  }

  .rc-hero-section {
    padding-block: var(--space-10) var(--space-14);
  }

  .rc-hero-title {
    font-size: var(--text-3xl);
  }

  .rc-section {
    padding-block: var(--space-14);
  }

  .rc-section-title {
    font-size: var(--text-2xl);
  }

  .rc-compare-grid,
  .rc-service-grid,
  .rc-track-form-row,
  .rc-footer-grid {
    grid-template-columns: minmax(0, 1fr);
  }

  .rc-hero-proof {
    flex-wrap: wrap;
    row-gap: var(--space-3);
    column-gap: var(--space-4);
  }

  .rc-stage-rail {
    grid-template-columns: minmax(0, 1fr);
  }

  .rc-cta-band {
    flex-direction: column;
    align-items: flex-start;
    padding: var(--space-6);
    gap: var(--space-5);
  }

  .rc-motion-canvas {
    min-height: 240px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .rc-svg-scene-enter,
  .rc-svg-phone-screen-enter,
  .rc-svg-orbit-ring,
  .rc-svg-stack,
  .rc-svg-pan,
  .rc-svg-needle,
  .rc-svg-sparkle-a,
  .rc-svg-sparkle-b,
  .rc-svg-drum-spin,
  .rc-svg-wave-a,
  .rc-svg-wave-b,
  .rc-svg-bubble-a,
  .rc-svg-bubble-b,
  .rc-svg-bubble-c,
  .rc-svg-receipt,
  .rc-svg-stamper,
  .rc-svg-stamp-mark,
  .rc-svg-bundle,
  .rc-svg-signal-path,
  .rc-svg-ripple-a,
  .rc-svg-ripple-b,
  .rc-svg-check-draw,
  .rc-svg-bar-fill,
  .rc-svg-row-pop,
  .rc-svg-tap-ring {
    animation: none;
  }

  .rc-svg-check-draw {
    stroke-dashoffset: 0;
  }

  .rc-btn,
  .rc-brand,
  .rc-nav-link,
  .rc-stage-tab,
  .rc-service-option,
  .rc-chip,
  .rc-input,
  .rc-icon-btn {
    transition: none;
  }
}
`;

const MOTION_SCENE_IDS = ['intake', 'status', 'invoice', 'track'];

const STATUS_STAGES = [
  {
    id: 'diterima',
    step: '01',
    label: 'Diterima',
    shortLabel: 'Diterima',
    trackLabel: 'Diterima',
    staffAction: 'Staff menimbang cucian, memilih layanan, dan menyimpan pesanan. Kode pesanan dan nomor invoice langsung dibuat otomatis.',
    customerView: 'Cucian telah tercatat di outlet beserta rincian layanan, total tagihan, dan estimasi selesai.',
    sampleHistory: '10 Jun, 09:15 • Dicatat oleh Dina (Staff)',
    icon: 'lucide:inbox',
  },
  {
    id: 'dicuci',
    step: '02',
    label: 'Dicuci',
    shortLabel: 'Dicuci',
    trackLabel: 'Dicuci',
    staffAction: 'Satu klik saat cucian masuk mesin. Catatan pelanggan seperti tanpa pewangi tampil jelas di kartu pesanan.',
    customerView: 'Pesanan sedang diproses di mesin cuci sesuai jadwal antrean outlet.',
    sampleHistory: '11 Jun, 08:30 • Diperbarui oleh Dina (Staff)',
    icon: 'lucide:waves',
  },
  {
    id: 'dikeringkan',
    step: '03',
    label: 'Dikeringkan / Disetrika',
    shortLabel: 'Disetrika',
    trackLabel: 'Setrika',
    staffAction: 'Memindahkan pesanan ke tahap pengeringan, setrika uap, dan pelipatan agar mudah dipantau sebelum masuk rak.',
    customerView: 'Cucian sedang dikeringkan dan dirapikan sebelum dikemas.',
    sampleHistory: '12 Jun, 10:15 • Diperbarui oleh Dina (Staff)',
    icon: 'lucide:wind',
  },
  {
    id: 'siap_diambil',
    step: '04',
    label: 'Siap Diambil',
    shortLabel: 'Siap Diambil',
    trackLabel: 'Siap',
    staffAction: 'Cucian sudah rapi di rak penyimpanan. Filter Siap Diambil memudahkan staff saat pelanggan tiba di meja kasir.',
    customerView: 'Cucian sudah selesai dan siap diambil di outlet dengan menunjukkan kode pesanan.',
    sampleHistory: '12 Jun, 14:20 • Diperbarui oleh Dina (Staff)',
    icon: 'lucide:package-check',
  },
  {
    id: 'sudah_diambil',
    step: '05',
    label: 'Sudah Diambil',
    shortLabel: 'Diambil',
    trackLabel: 'Diambil',
    staffAction: 'Saat pelanggan membayar tunai atau transfer di tempat, staff menandai invoice lunas dan pesanan berpindah ke riwayat.',
    customerView: 'Cucian telah diambil dan transaksi tercatat selesai beserta status pelunasannya.',
    sampleHistory: '12 Jun, 17:45 • Diselesaikan oleh Dina (Staff)',
    icon: 'lucide:check-circle-2',
  },
];

const INITIAL_ORDERS = [
  {
    id: 'ord-1',
    orderCode: 'LDY-240612-001',
    invoiceNumber: 'INV-240612-001',
    customerName: 'Sari Wulandari',
    phone: '0812-3456-7890',
    serviceName: 'Cuci Kering Setrika',
    qtyLabel: '3,5 kg',
    totalAmount: 28000,
    statusIndex: 3,
    paymentStatus: 'belum_lunas',
    paymentMethod: null,
    estimatedDone: '12 Jun, 17:00',
    note: 'Pewangi lembut, lipat rapi',
    lastUpdated: '12 Jun, 14:20 • Dina',
  },
  {
    id: 'ord-2',
    orderCode: 'LDY-240612-002',
    invoiceNumber: 'INV-240612-002',
    customerName: 'Budi Santoso',
    phone: '0813-9876-5432',
    serviceName: 'Cuci Setrika Express',
    qtyLabel: '2,0 kg',
    totalAmount: 24000,
    statusIndex: 1,
    paymentStatus: 'lunas',
    paymentMethod: 'Transfer',
    estimatedDone: '13 Jun, 10:00',
    note: 'Jangan pakai pewangi',
    lastUpdated: '12 Jun, 11:05 • Dina',
  },
  {
    id: 'ord-3',
    orderCode: 'LDY-240612-003',
    invoiceNumber: 'INV-240612-003',
    customerName: 'Rina Kusuma',
    phone: '0857-2233-4411',
    serviceName: 'Bed Cover Besar',
    qtyLabel: '1 pcs',
    totalAmount: 25000,
    statusIndex: 2,
    paymentStatus: 'belum_lunas',
    paymentMethod: null,
    estimatedDone: '13 Jun, 16:00',
    note: 'Periksa noda di ujung selimut',
    lastUpdated: '12 Jun, 13:10 • Dina',
  },
];

const SERVICES_CATALOG = [
  {
    id: 'svc-cks',
    name: 'Cuci Kering Setrika',
    unit: 'kg',
    price: 8000,
    estimatedDays: 2,
    step: 0.5,
    min: 1,
    defaultQty: 3.5,
    estimateDateLabel: '14 Jun, 17:00',
  },
  {
    id: 'svc-express',
    name: 'Cuci Setrika Express',
    unit: 'kg',
    price: 12000,
    estimatedDays: 1,
    step: 0.5,
    min: 1,
    defaultQty: 2,
    estimateDateLabel: '13 Jun, 17:00',
  },
  {
    id: 'svc-lipat',
    name: 'Cuci Lipat Reguler',
    unit: 'kg',
    price: 6000,
    estimatedDays: 2,
    step: 0.5,
    min: 1,
    defaultQty: 4,
    estimateDateLabel: '14 Jun, 17:00',
  },
  {
    id: 'svc-bedcover',
    name: 'Bed Cover Besar',
    unit: 'pcs',
    price: 25000,
    estimatedDays: 3,
    step: 1,
    min: 1,
    defaultQty: 1,
    estimateDateLabel: '15 Jun, 17:00',
  },
];

const NOTE_PRESETS = [
  { id: 'note-none', label: 'Tanpa catatan khusus', text: '' },
  { id: 'note-fragrance', label: 'Tanpa pewangi', text: 'Jangan pakai pewangi' },
  { id: 'note-white', label: 'Pisahkan baju putih', text: 'Pisahkan pakaian putih saat dicuci' },
];

function formatRupiah(amount) {
  return 'Rp ' + Math.round(amount).toLocaleString('id-ID');
}

function formatQty(value, unit) {
  if (unit === 'pcs') {
    return `${Math.round(value)} pcs`;
  }
  return `${Number(value).toFixed(1).replace('.', ',')} kg`;
}

function normalizePhone(raw) {
  return raw.replace(/[^0-9]/g, '');
}

function StatusBadge({ statusIndex }) {
  const stage = STATUS_STAGES[statusIndex] || STATUS_STAGES[0];
  let bg = 'var(--color-surface-subtle)';
  let color = 'var(--color-text)';

  if (statusIndex === 1 || statusIndex === 2) {
    bg = 'var(--color-primary-soft)';
    color = 'var(--color-primary-text)';
  } else if (statusIndex === 3 || statusIndex === 4) {
    bg = 'var(--color-success-soft)';
    color = 'var(--color-success-text)';
  }

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 'var(--space-1)',
        padding: 'var(--space-1) var(--space-3)',
        borderRadius: 'var(--radius-pill)',
        backgroundColor: bg,
        color: color,
        fontSize: 'var(--text-xs)',
        fontWeight: 'var(--weight-semibold)',
        lineHeight: 'var(--leading-snug)',
        whiteSpace: 'nowrap',
      }}
    >
      <iconify-icon icon={stage.icon} aria-hidden="true"></iconify-icon>
      {stage.shortLabel}
    </span>
  );
}

function PaymentBadge({ status, method }) {
  const isPaid = status === 'lunas';
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 'var(--space-1)',
        padding: 'var(--space-1) var(--space-3)',
        borderRadius: 'var(--radius-pill)',
        backgroundColor: isPaid ? 'var(--color-success-soft)' : 'var(--color-accent-soft)',
        color: isPaid ? 'var(--color-success-text)' : 'var(--color-accent-text)',
        fontSize: 'var(--text-xs)',
        fontWeight: 'var(--weight-semibold)',
        lineHeight: 'var(--leading-snug)',
        whiteSpace: 'nowrap',
      }}
    >
      <iconify-icon
        icon={isPaid ? 'lucide:badge-check' : 'lucide:clock-3'}
        aria-hidden="true"
      ></iconify-icon>
      {isPaid ? (method ? `Lunas • ${method}` : 'Lunas') : 'Belum Lunas'}
    </span>
  );
}

function ProgressTrack({ currentIndex, onDark = false }) {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(5, minmax(0, 1fr))',
        gap: 'var(--space-2)',
      }}
      aria-label={`Tahap ${currentIndex + 1} dari ${STATUS_STAGES.length}`}
    >
      {STATUS_STAGES.map((stage, idx) => {
        const isReached = idx <= currentIndex;
        const barColor = isReached
          ? onDark
            ? 'var(--color-primary-inverse)'
            : 'var(--color-primary)'
          : onDark
            ? 'var(--color-border-inverse)'
            : 'var(--color-border)';

        return (
          <div
            key={stage.id}
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 'var(--space-1)',
              minWidth: 'var(--space-0)',
            }}
          >
            <div
              style={{
                height: 'var(--space-1)',
                borderRadius: 'var(--radius-pill)',
                backgroundColor: barColor,
              }}
            />
            <span
              style={{
                fontSize: 'var(--text-xs)',
                fontWeight: idx === currentIndex ? 'var(--weight-semibold)' : 'var(--weight-regular)',
                color:
                  idx === currentIndex
                    ? onDark
                      ? 'var(--color-text-inverse)'
                      : 'var(--color-text)'
                    : onDark
                      ? 'var(--color-text-inverse-muted)'
                      : 'var(--color-text-muted)',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {stage.trackLabel}
            </span>
          </div>
        );
      })}
    </div>
  );
}

function BrandMark() {
  return (
    <svg
      width="32"
      height="32"
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      style={{ flexShrink: 0 }}
    >
      <rect
        x="1"
        y="1"
        width="30"
        height="30"
        rx="9"
        fill="var(--color-primary)"
      />
      <path
        d="M9 11.5C11.5 9.8 14 9.8 16 11.5C18 13.2 20.5 13.2 23 11.5"
        stroke="var(--color-text-inverse)"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M9 16.5C11.5 14.8 14 14.8 16 16.5C18 18.2 20.5 18.2 23 16.5"
        stroke="var(--color-text-inverse)"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M11.5 21.5H20.5"
        stroke="var(--color-primary-inverse)"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function ScaleLeftSvg() {
  return (
    <g>
      {/* Sparkles */}
      <path
        className="rc-svg-sparkle-a"
        d="M 44 120 L 47 112 L 50 120 L 58 123 L 50 126 L 47 134 L 44 126 L 36 123 Z"
        fill="var(--color-primary)"
      />
      <path
        className="rc-svg-sparkle-b"
        d="M 220 132 L 222.5 126 L 225 132 L 231 134.5 L 225 137 L 222.5 143 L 220 137 L 214 134.5 Z"
        fill="var(--color-accent)"
      />

      {/* Scale Pan & Stem */}
      <g className="rc-svg-pan">
        <rect
          x="123"
          y="180"
          width="18"
          height="18"
          rx="4"
          fill="var(--color-border-strong)"
          stroke="var(--color-ink)"
          strokeWidth="2.2"
        />
        <rect
          x="50"
          y="172"
          width="164"
          height="12"
          rx="6"
          fill="var(--color-surface-elevated)"
          stroke="var(--color-ink)"
          strokeWidth="2.4"
        />
      </g>

      {/* Folded Laundry Stack */}
      <g className="rc-svg-stack">
        <rect
          x="66"
          y="144"
          width="132"
          height="28"
          rx="9"
          fill="var(--color-primary-soft)"
          stroke="var(--color-ink)"
          strokeWidth="2.3"
        />
        <line x1="82" y1="158" x2="182" y2="158" stroke="var(--color-primary)" strokeWidth="2" strokeLinecap="round" />

        <rect
          x="76"
          y="118"
          width="112"
          height="26"
          rx="9"
          fill="var(--color-surface-elevated)"
          stroke="var(--color-ink)"
          strokeWidth="2.3"
        />
        <path
          d="M 114 118 L 132 130 L 150 118"
          stroke="var(--color-ink)"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        <rect
          x="88"
          y="94"
          width="88"
          height="24"
          rx="8"
          fill="var(--color-accent-soft)"
          stroke="var(--color-ink)"
          strokeWidth="2.3"
        />
        <line x1="102" y1="106" x2="162" y2="106" stroke="var(--color-accent)" strokeWidth="2" strokeLinecap="round" />

        {/* Hanging tag */}
        <path d="M 174 108 L 188 116" stroke="var(--color-ink)" strokeWidth="1.8" strokeLinecap="round" />
        <rect
          x="184"
          y="114"
          width="21"
          height="28"
          rx="4.5"
          transform="rotate(-10 184 114)"
          fill="var(--color-accent)"
          stroke="var(--color-ink)"
          strokeWidth="2"
        />
        <circle cx="194" cy="121" r="2.2" fill="var(--color-surface-elevated)" />
      </g>

      {/* Scale Body */}
      <path
        d="M 62 284 L 76 204 Q 80 194 92 194 L 172 194 Q 184 194 188 204 L 202 284 Q 204 292 195 292 L 69 292 Q 60 292 62 284 Z"
        fill="var(--color-surface-elevated)"
        stroke="var(--color-ink)"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <rect x="76" y="278" width="112" height="7" rx="3.5" fill="var(--color-surface)" />

      {/* Scale Dial */}
      <circle cx="132" cy="244" r="32" fill="var(--color-bg)" stroke="var(--color-ink)" strokeWidth="2.3" />
      <path d="M 108 244 A 24 24 0 0 1 156 244" stroke="var(--color-border-strong)" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M 113 227 A 24 24 0 0 1 152 229" stroke="var(--color-primary)" strokeWidth="3" strokeLinecap="round" />
      <g className="rc-svg-needle">
        <line x1="132" y1="244" x2="132" y2="222" stroke="var(--color-accent)" strokeWidth="2.8" strokeLinecap="round" />
      </g>
      <circle cx="132" cy="244" r="4.8" fill="var(--color-ink)" />
      <circle cx="132" cy="244" r="2" fill="var(--color-surface-elevated)" />
    </g>
  );
}

function WasherLeftSvg({ drumClipId }) {
  return (
    <g>
      {/* Floating soap bubbles */}
      <circle className="rc-svg-bubble-a" cx="44" cy="148" r="8" fill="var(--color-surface-elevated)" stroke="var(--color-primary)" strokeWidth="1.8" />
      <circle className="rc-svg-bubble-b" cx="34" cy="122" r="5" fill="var(--color-primary-soft)" stroke="var(--color-primary)" strokeWidth="1.6" />
      <circle className="rc-svg-bubble-c" cx="222" cy="116" r="6.5" fill="var(--color-surface-elevated)" stroke="var(--color-primary)" strokeWidth="1.8" />

      {/* Front-load washer cabinet */}
      <rect
        x="56"
        y="92"
        width="152"
        height="198"
        rx="18"
        fill="var(--color-surface-elevated)"
        stroke="var(--color-ink)"
        strokeWidth="2.4"
      />
      <line x1="56" y1="132" x2="208" y2="132" stroke="var(--color-ink)" strokeWidth="2.2" />
      <rect x="70" y="104" width="46" height="16" rx="5" fill="var(--color-surface)" stroke="var(--color-ink)" strokeWidth="1.9" />
      <line x1="82" y1="112" x2="104" y2="112" stroke="var(--color-ink)" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="134" cy="112" r="4" fill="var(--color-primary)" />
      <circle cx="148" cy="112" r="4" fill="var(--color-success)" />
      <circle cx="182" cy="112" r="10" fill="var(--color-surface)" stroke="var(--color-ink)" strokeWidth="2.1" />
      <line x1="182" y1="112" x2="188" y2="106" stroke="var(--color-primary)" strokeWidth="2.2" strokeLinecap="round" />

      {/* Drum Door */}
      <circle cx="132" cy="208" r="56" fill="var(--color-surface)" stroke="var(--color-ink)" strokeWidth="2.4" />
      <circle cx="132" cy="208" r="42" fill="var(--color-bg)" stroke="var(--color-ink)" strokeWidth="2.1" />

      <g clipPath={`url(#${drumClipId})`}>
        <path
          className="rc-svg-wave-b"
          d="M 74 204 Q 96 192 118 204 T 162 204 T 206 204 L 206 260 L 74 260 Z"
          fill="var(--color-primary-soft)"
        />
        <g className="rc-svg-drum-spin">
          <rect
            x="108"
            y="182"
            width="24"
            height="15"
            rx="7.5"
            transform="rotate(-18 120 190)"
            fill="var(--color-accent-soft)"
            stroke="var(--color-accent)"
            strokeWidth="1.9"
          />
          <rect
            x="136"
            y="214"
            width="25"
            height="15"
            rx="7.5"
            transform="rotate(22 148 222)"
            fill="var(--color-surface-elevated)"
            stroke="var(--color-primary)"
            strokeWidth="1.9"
          />
          <circle cx="152" cy="190" r="5" fill="var(--color-surface-elevated)" />
          <circle cx="112" cy="222" r="4.5" fill="var(--color-primary-inverse)" />
        </g>
        <path
          className="rc-svg-wave-a"
          d="M 72 214 Q 96 204 120 214 T 168 214 T 212 214 L 212 260 L 72 260 Z"
          fill="var(--color-primary)"
          fillOpacity="0.86"
        />
        <path d="M 103 184 A 34 34 0 0 1 124 174" stroke="var(--color-surface-elevated)" strokeWidth="3" strokeLinecap="round" />
      </g>
      <rect x="176" y="198" width="7" height="20" rx="3.5" fill="var(--color-ink)" />
    </g>
  );
}

function ReceiptLeftSvg({ paperClipId }) {
  return (
    <g>
      {/* Printer Top Unit */}
      <rect x="34" y="68" width="176" height="54" rx="14" fill="var(--color-ink)" />
      <rect x="48" y="79" width="96" height="8" rx="4" fill="var(--color-ink-soft)" />
      <circle cx="178" cy="83" r="4.5" fill="var(--color-primary-inverse)" />
      <circle cx="192" cy="83" r="4.5" fill="var(--color-success)" />
      <rect x="58" y="102" width="128" height="9" rx="4.5" fill="var(--color-ink-soft)" />

      {/* Emerging Serrated Paper Receipt */}
      <g clipPath={`url(#${paperClipId})`}>
        <g className="rc-svg-receipt">
          <path
            d="M 68 104 L 176 104 L 176 266 L 166 259 L 156 266 L 146 259 L 136 266 L 126 259 L 116 266 L 106 259 L 96 266 L 86 259 L 76 266 L 68 260 Z"
            fill="var(--color-surface-elevated)"
            stroke="var(--color-ink)"
            strokeWidth="2.3"
            strokeLinejoin="round"
          />
          <rect x="82" y="122" width="18" height="18" rx="5" fill="var(--color-primary)" />
          <path d="M 86 130 Q 91 127 96 130" stroke="var(--color-surface-elevated)" strokeWidth="1.8" strokeLinecap="round" />
          <rect x="106" y="124" width="54" height="6" rx="3" fill="var(--color-ink)" />
          <rect x="106" y="134" width="38" height="4.5" rx="2" fill="var(--color-border-strong)" />

          <line x1="82" y1="152" x2="162" y2="152" stroke="var(--color-border-strong)" strokeWidth="1.6" strokeDasharray="3.5 3.5" />
          <rect x="82" y="164" width="48" height="5" rx="2.5" fill="var(--color-text-secondary)" />
          <rect x="138" y="164" width="24" height="5" rx="2.5" fill="var(--color-ink)" />
          <rect x="82" y="178" width="38" height="5" rx="2.5" fill="var(--color-border-strong)" />
          <rect x="142" y="178" width="20" height="5" rx="2.5" fill="var(--color-border-strong)" />

          <line x1="82" y1="194" x2="162" y2="194" stroke="var(--color-border-strong)" strokeWidth="1.6" strokeDasharray="3.5 3.5" />
          <rect x="82" y="205" width="30" height="6" rx="3" fill="var(--color-text-muted)" />
          <rect x="128" y="204" width="34" height="8" rx="3.5" fill="var(--color-primary)" />

          {/* Mini green seal on paper */}
          <g className="rc-svg-stamp-mark">
            <rect x="88" y="222" width="68" height="24" rx="5" fill="var(--color-success-soft)" stroke="var(--color-success)" strokeWidth="2" />
            <text
              x="122"
              y="238"
              textAnchor="middle"
              fill="var(--color-success-text)"
              fontFamily="var(--font-mono)"
              fontSize="10.5"
              fontWeight="700"
              letterSpacing="0.8"
            >
              LUNAS
            </text>
          </g>
        </g>
      </g>

      {/* Wooden Rubber Stamp */}
      <g className="rc-svg-stamper">
        <circle cx="216" cy="176" r="12" fill="var(--color-accent-soft)" stroke="var(--color-ink)" strokeWidth="2.2" />
        <path d="M 210 187 L 207 208 L 225 208 L 222 187 Z" fill="var(--color-accent-soft)" stroke="var(--color-ink)" strokeWidth="2.2" strokeLinejoin="round" />
        <rect x="188" y="208" width="56" height="13" rx="5" fill="var(--color-accent)" stroke="var(--color-ink)" strokeWidth="2.2" />
        <rect x="193" y="221" width="46" height="7" rx="3" fill="var(--color-success)" stroke="var(--color-ink)" strokeWidth="1.9" />
      </g>

      <path
        className="rc-svg-sparkle-a"
        d="M 46 218 L 49 212 L 52 218 L 58 221 L 52 224 L 49 230 L 46 224 L 40 221 Z"
        fill="var(--color-success)"
      />
    </g>
  );
}

function BundleLeftSvg() {
  return (
    <g>
      <path
        className="rc-svg-sparkle-a"
        d="M 62 126 L 65 118 L 68 126 L 76 129 L 68 132 L 65 140 L 62 132 L 54 129 Z"
        fill="var(--color-primary)"
      />
      <path
        className="rc-svg-sparkle-b"
        d="M 206 118 L 208.5 112 L 211 118 L 217 120.5 L 211 123 L 208.5 129 L 206 123 L 200 120.5 Z"
        fill="var(--color-accent)"
      />

      <g className="rc-svg-bundle">
        <rect
          x="60"
          y="156"
          width="144"
          height="120"
          rx="18"
          fill="var(--color-surface-elevated)"
          stroke="var(--color-ink)"
          strokeWidth="2.4"
        />
        <rect x="72" y="168" width="120" height="96" rx="12" fill="var(--color-primary-soft)" />
        <rect x="122" y="156" width="20" height="120" fill="var(--color-primary)" stroke="var(--color-ink)" strokeWidth="2.2" />
        <rect x="60" y="206" width="144" height="20" fill="var(--color-primary)" stroke="var(--color-ink)" strokeWidth="2.2" />
        <path
          d="M 132 156 C 108 132 92 144 110 156 Z"
          fill="var(--color-primary-inverse)"
          stroke="var(--color-ink)"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <path
          d="M 132 156 C 156 132 172 144 154 156 Z"
          fill="var(--color-primary-inverse)"
          stroke="var(--color-ink)"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />

        {/* Hanging Order Tag */}
        <rect
          x="174"
          y="186"
          width="32"
          height="42"
          rx="6"
          transform="rotate(8 174 186)"
          fill="var(--color-accent-soft)"
          stroke="var(--color-ink)"
          strokeWidth="2.2"
        />
        <circle cx="189" cy="196" r="2.8" fill="var(--color-accent)" />
        <line x1="180" y1="208" x2="196" y2="210" stroke="var(--color-accent-text)" strokeWidth="2" strokeLinecap="round" />
        <line x1="179" y1="216" x2="192" y2="218" stroke="var(--color-accent-text)" strokeWidth="2" strokeLinecap="round" />
      </g>
    </g>
  );
}

function PhoneIntakeUi() {
  return (
    <g className="rc-svg-phone-screen-enter">
      {/* Mini app top header */}
      <circle cx="360" cy="64" r="4" fill="var(--color-primary)" />
      <text
        x="370"
        y="68"
        fill="var(--color-ink)"
        fontFamily="var(--font-sans)"
        fontSize="10.5"
        fontWeight="700"
      >
        Cucian Baru
      </text>
      <line x1="352" y1="78" x2="478" y2="78" stroke="var(--color-border)" strokeWidth="1" />

      {/* Selected Service Chip */}
      <rect x="354" y="88" width="122" height="32" rx="8" fill="var(--color-primary-soft)" />
      <text x="362" y="102" fill="var(--color-primary-text)" fontFamily="var(--font-sans)" fontSize="9" fontWeight="700">
        Cuci Kering Setrika
      </text>
      <text x="362" y="114" fill="var(--color-primary-text)" fontFamily="var(--font-mono)" fontSize="8">
        Rp 8.000 / kg
      </text>

      {/* Weight Input Field */}
      <rect x="354" y="130" width="122" height="48" rx="9" fill="var(--color-bg)" stroke="var(--color-primary)" strokeWidth="1.6" />
      <text x="362" y="144" fill="var(--color-text-muted)" fontFamily="var(--font-sans)" fontSize="8" fontWeight="600">
        Berat Cucian
      </text>
      <text x="362" y="166" fill="var(--color-ink)" fontFamily="var(--font-mono)" fontSize="15" fontWeight="700">
        3,5 kg
      </text>
      {/* Live calculation progress bar */}
      <rect x="424" y="157" width="42" height="6" rx="3" fill="var(--color-border)" />
      <rect className="rc-svg-bar-fill" x="424" y="157" width="32" height="6" rx="3" fill="var(--color-primary)" />

      {/* Auto-calculated Total Strip */}
      <rect x="354" y="188" width="122" height="52" rx="10" fill="var(--color-ink)" />
      <text x="363" y="204" fill="var(--color-text-inverse-muted)" fontFamily="var(--font-sans)" fontSize="8">
        Total Otomatis
      </text>
      <text x="363" y="226" fill="var(--color-text-inverse)" fontFamily="var(--font-mono)" fontSize="15.5" fontWeight="700">
        Rp 28.000
      </text>

      {/* Auto-generated Order Code */}
      <rect x="354" y="250" width="122" height="24" rx="7" fill="var(--color-surface)" />
      <text x="415" y="265" textAnchor="middle" fill="var(--color-primary-text)" fontFamily="var(--font-mono)" fontSize="8.5" fontWeight="700">
        LDY-240612-001
      </text>
    </g>
  );
}

function PhoneStatusUi() {
  return (
    <g className="rc-svg-phone-screen-enter">
      {/* Mini app header */}
      <text x="354" y="66" fill="var(--color-ink)" fontFamily="var(--font-mono)" fontSize="9.5" fontWeight="700">
        LDY-240612-001
      </text>
      <text x="354" y="78" fill="var(--color-text-muted)" fontFamily="var(--font-sans)" fontSize="8">
        Sari Wulandari • 3,5 kg
      </text>
      <line x1="352" y1="86" x2="478" y2="86" stroke="var(--color-border)" strokeWidth="1" />

      {/* Focused Status Stepper */}
      <circle cx="363" cy="104" r="5" fill="var(--color-primary)" />
      <path d="M 360.8 104 L 362.4 105.6 L 365.5 102.4" stroke="var(--color-surface-elevated)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <text x="374" y="107" fill="var(--color-text-secondary)" fontFamily="var(--font-sans)" fontSize="9">
        Diterima
      </text>

      <line x1="363" y1="111" x2="363" y2="124" stroke="var(--color-primary)" strokeWidth="1.5" />

      <circle cx="363" cy="131" r="5" fill="var(--color-primary)" />
      <path d="M 360.8 131 L 362.4 132.6 L 365.5 129.4" stroke="var(--color-surface-elevated)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <text x="374" y="134" fill="var(--color-text-secondary)" fontFamily="var(--font-sans)" fontSize="9">
        Dicuci
      </text>

      <line x1="363" y1="138" x2="363" y2="151" stroke="var(--color-primary)" strokeWidth="1.5" />

      <circle cx="363" cy="158" r="5" fill="var(--color-primary)" />
      <path d="M 360.8 158 L 362.4 159.6 L 365.5 156.4" stroke="var(--color-surface-elevated)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <text x="374" y="161" fill="var(--color-text-secondary)" fontFamily="var(--font-sans)" fontSize="9">
        Disetrika
      </text>

      {/* Active Highlighted Stage Row */}
      <g className="rc-svg-row-pop">
        <rect x="354" y="174" width="122" height="34" rx="8" fill="var(--color-success-soft)" stroke="var(--color-success)" strokeWidth="1.4" />
        <circle cx="365" cy="191" r="5.5" fill="var(--color-success)" />
        <text x="376" y="190" fill="var(--color-success-text)" fontFamily="var(--font-sans)" fontSize="9.5" fontWeight="700">
          Siap Diambil
        </text>
        <text x="376" y="201" fill="var(--color-success-text)" fontFamily="var(--font-mono)" fontSize="7.5">
          14:20 • Dina
        </text>
      </g>

      {/* 1-Click Action Button */}
      <rect x="354" y="226" width="122" height="36" rx="9" fill="var(--color-primary)" />
      <text x="411" y="248" textAnchor="middle" fill="var(--color-text-inverse)" fontFamily="var(--font-sans)" fontSize="9.8" fontWeight="700">
        1 Klik Ubah →
      </text>
      <circle className="rc-svg-tap-ring" cx="460" cy="244" r="7" stroke="var(--color-primary-inverse)" strokeWidth="1.8" />
    </g>
  );
}

function PhoneInvoiceUi() {
  return (
    <g className="rc-svg-phone-screen-enter">
      {/* Mini app header */}
      <text x="354" y="66" fill="var(--color-ink)" fontFamily="var(--font-sans)" fontSize="10" fontWeight="700">
        Invoice Otomatis
      </text>
      <text x="354" y="78" fill="var(--color-primary-text)" fontFamily="var(--font-mono)" fontSize="8.5" fontWeight="700">
        INV-240612-001
      </text>
      <line x1="352" y1="86" x2="478" y2="86" stroke="var(--color-border)" strokeWidth="1" />

      {/* Itemized total snippet */}
      <text x="354" y="104" fill="var(--color-text-muted)" fontFamily="var(--font-sans)" fontSize="8">
        Cuci Kering Setrika (3,5 kg)
      </text>
      <text x="354" y="124" fill="var(--color-ink)" fontFamily="var(--font-mono)" fontSize="16" fontWeight="700">
        Rp 28.000
      </text>
      <line x1="354" y1="136" x2="476" y2="136" stroke="var(--color-border-strong)" strokeWidth="1.2" strokeDasharray="3.5 3.5" />

      {/* Animated Paid Stamp Card */}
      <g className="rc-svg-stamp-mark">
        <rect x="354" y="150" width="122" height="52" rx="10" fill="var(--color-success-soft)" stroke="var(--color-success)" strokeWidth="1.8" />
        <circle cx="372" cy="171" r="7" fill="var(--color-success)" />
        <path d="M 369 171 L 371.2 173.2 L 375.5 168.8" stroke="var(--color-surface-elevated)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        <text x="385" y="175" fill="var(--color-success-text)" fontFamily="var(--font-mono)" fontSize="11.5" fontWeight="700">
          LUNAS
        </text>
        <text x="365" y="193" fill="var(--color-success-text)" fontFamily="var(--font-sans)" fontSize="8" fontWeight="600">
          Tunai di tempat • 12 Jun
        </text>
      </g>

      {/* Print / PDF Button */}
      <rect x="354" y="222" width="122" height="32" rx="8" fill="var(--color-surface)" stroke="var(--color-border-strong)" strokeWidth="1.2" />
      <text x="415" y="242" textAnchor="middle" fill="var(--color-ink)" fontFamily="var(--font-sans)" fontSize="9" fontWeight="600">
        Cetak / PDF
      </text>
    </g>
  );
}

function PhoneTrackUi() {
  return (
    <g className="rc-svg-phone-screen-enter">
      {/* Mini public URL pill */}
      <rect x="356" y="54" width="118" height="20" rx="10" fill="var(--color-surface)" />
      <text x="415" y="67" textAnchor="middle" fill="var(--color-text-secondary)" fontFamily="var(--font-mono)" fontSize="8" fontWeight="600">
        /lacak • Tanpa akun
      </text>

      {/* Animated Verified Status Beacon */}
      <circle cx="415" cy="112" r="24" fill="var(--color-success-soft)" />
      <circle cx="415" cy="112" r="17" fill="var(--color-success)" />
      <path
        className="rc-svg-check-draw"
        d="M 407 112 L 412.5 117.5 L 424 106"
        stroke="var(--color-surface-elevated)"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      <text x="415" y="152" textAnchor="middle" fill="var(--color-ink)" fontFamily="var(--font-sans)" fontSize="12" fontWeight="700">
        Siap Diambil
      </text>
      <text x="415" y="166" textAnchor="middle" fill="var(--color-text-muted)" fontFamily="var(--font-sans)" fontSize="8.5">
        Estimasi hari ini, 17:00
      </text>

      {/* 5-Stage Progress Strip */}
      <rect x="354" y="180" width="21" height="5" rx="2.5" fill="var(--color-primary)" />
      <rect x="379" y="180" width="21" height="5" rx="2.5" fill="var(--color-primary)" />
      <rect x="404" y="180" width="21" height="5" rx="2.5" fill="var(--color-primary)" />
      <rect x="429" y="180" width="21" height="5" rx="2.5" fill="var(--color-success)" />
      <rect x="454" y="180" width="22" height="5" rx="2.5" fill="var(--color-border)" />

      {/* Read-only Invoice Summary */}
      <rect x="354" y="198" width="122" height="62" rx="10" fill="var(--color-bg)" stroke="var(--color-border)" strokeWidth="1.2" />
      <text x="364" y="214" fill="var(--color-text-muted)" fontFamily="var(--font-sans)" fontSize="8">
        Total Tagihan
      </text>
      <text x="364" y="232" fill="var(--color-ink)" fontFamily="var(--font-mono)" fontSize="12.5" fontWeight="700">
        Rp 28.000
      </text>
      <rect x="364" y="239" width="66" height="15" rx="7.5" fill="var(--color-accent-soft)" />
      <text x="397" y="249.5" textAnchor="middle" fill="var(--color-accent-text)" fontFamily="var(--font-sans)" fontSize="7.5" fontWeight="700">
        Belum Lunas
      </text>
    </g>
  );
}

function HeroMotionGraphic({ activeSceneIndex, timelinePaused, onHoverChange }) {
  const sceneId = MOTION_SCENE_IDS[activeSceneIndex] || MOTION_SCENE_IDS[0];
  const drumClipId = useId();
  const paperClipId = useId();
  const phoneScreenClipId = useId();

  return (
    <div
      className="rc-motion-stage"
      data-node-id="landing.hero-motion"
      data-timeline-paused={timelinePaused ? 'true' : 'false'}
      aria-label="Animasi visual fitur Ruang Cuci bersama layar aplikasi HP"
      onMouseEnter={() => onHoverChange(true)}
      onMouseLeave={() => onHoverChange(false)}
    >
      <div className="rc-motion-canvas" data-node-id="landing.hero-motion-canvas">
        <div className="rc-scene-frame">
          <svg
            className="rc-hero-svg"
            viewBox="0 0 520 336"
            fill="none"
            role="img"
            aria-label="Visualisasi alur Ruang Cuci dari meja laundry ke layar HP"
          >
            <defs>
              <clipPath id={drumClipId}>
                <circle cx="132" cy="208" r="42" />
              </clipPath>
              <clipPath id={paperClipId}>
                <rect x="52" y="104" width="144" height="190" />
              </clipPath>
              <clipPath id={phoneScreenClipId}>
                <rect x="344" y="44" width="142" height="244" rx="16" />
              </clipPath>
            </defs>

            {/* Soft Persistent Ambient Backdrop & Shadows */}
            <circle cx="144" cy="176" r="118" fill="var(--color-surface)" />
            <circle
              className="rc-svg-orbit-ring"
              cx="144"
              cy="176"
              r="134"
              stroke="var(--color-border)"
              strokeWidth="1.4"
            />
            <ellipse cx="132" cy="298" rx="92" ry="9" fill="var(--color-surface-subtle)" />
            <ellipse cx="415" cy="314" rx="76" ry="9" fill="var(--color-surface-subtle)" />

            {/* Persistent Center Sync Arc */}
            <path
              className="rc-svg-signal-path"
              d="M 228 172 Q 280 116 334 156"
              stroke="var(--color-primary)"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <circle
              className="rc-svg-ripple-a"
              cx="281"
              cy="141"
              r="13"
              stroke="var(--color-primary)"
              strokeWidth="1.8"
            />
            <circle
              className="rc-svg-ripple-b"
              cx="281"
              cy="141"
              r="13"
              stroke="var(--color-success)"
              strokeWidth="1.8"
            />
            <circle cx="281" cy="141" r="5.5" fill="var(--color-primary)" />

            {/* Left Side: Animated Physical Laundry SVG Scene */}
            <g key={`left-${sceneId}`} className="rc-svg-scene-enter">
              {sceneId === 'intake' ? <ScaleLeftSvg /> : null}
              {sceneId === 'status' ? <WasherLeftSvg drumClipId={drumClipId} /> : null}
              {sceneId === 'invoice' ? <ReceiptLeftSvg paperClipId={paperClipId} /> : null}
              {sceneId === 'track' ? <BundleLeftSvg /> : null}
            </g>

            {/* Right Side: Rock-Steady Smartphone Frame */}
            <rect
              x="334"
              y="26"
              width="162"
              height="280"
              rx="26"
              fill="var(--color-ink)"
            />
            <rect
              x="344"
              y="44"
              width="142"
              height="244"
              rx="16"
              fill="var(--color-surface-elevated)"
            />
            {/* Phone Speaker & Home Indicator */}
            <rect x="398" y="34" width="34" height="4" rx="2" fill="var(--color-border-inverse)" />
            <rect x="394" y="295" width="42" height="3.5" rx="1.75" fill="var(--color-border-inverse)" />

            {/* Clipped Step-Focused App UI inside Phone Screen */}
            <g clipPath={`url(#${phoneScreenClipId})`}>
              <g key={`phone-${sceneId}`}>
                {sceneId === 'intake' ? <PhoneIntakeUi /> : null}
                {sceneId === 'status' ? <PhoneStatusUi /> : null}
                {sceneId === 'invoice' ? <PhoneInvoiceUi /> : null}
                {sceneId === 'track' ? <PhoneTrackUi /> : null}
              </g>
            </g>
          </svg>
        </div>
      </div>
    </div>
  );
}

export default function Page() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Hero kinetic motion graphic storyboard state
  const [activeMotionIndex, setActiveMotionIndex] = useState(0);
  const [motionPaused, setMotionPaused] = useState(false);
  const [motionHovered, setMotionHovered] = useState(false);

  // Interactive 5-stage workflow explorer
  const [activeStageIndex, setActiveStageIndex] = useState(3);

  // Interactive kiloan calculator & invoice preview
  const [selectedServiceId, setSelectedServiceId] = useState(SERVICES_CATALOG[0].id);
  const [calcQty, setCalcQty] = useState(SERVICES_CATALOG[0].defaultQty);
  const [calcNoteId, setCalcNoteId] = useState(NOTE_PRESETS[1].id);
  const [invoicePayMode, setInvoicePayMode] = useState('belum_lunas');
  const [printFeedback, setPrintFeedback] = useState(false);

  // Live customer tracker demo
  const [trackCode, setTrackCode] = useState('LDY-240612-001');
  const [trackPhone, setTrackPhone] = useState('0812-3456-7890');
  const [submittedQuery, setSubmittedQuery] = useState({
    code: 'LDY-240612-001',
    phone: '0812-3456-7890',
  });

  const trackCodeInputRef = useRef(null);
  const trackCodeId = useId();
  const trackPhoneId = useId();
  const calcQtyId = useId();

  useEffect(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        setMotionPaused(true);
      }
    }
  }, []);

  useEffect(() => {
    if (motionPaused || motionHovered) return undefined;
    const timer = window.setInterval(() => {
      setActiveMotionIndex((prev) => (prev + 1) % MOTION_SCENE_IDS.length);
    }, 2400);
    return () => window.clearInterval(timer);
  }, [motionPaused, motionHovered, activeMotionIndex]);

  useEffect(() => {
    if (!mobileMenuOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  const selectedService = useMemo(
    () => SERVICES_CATALOG.find((svc) => svc.id === selectedServiceId) || SERVICES_CATALOG[0],
    [selectedServiceId]
  );

  const selectedNote = useMemo(
    () => NOTE_PRESETS.find((item) => item.id === calcNoteId) || NOTE_PRESETS[0],
    [calcNoteId]
  );

  const calcTotal = useMemo(() => {
    const safeQty = Number.isFinite(calcQty) && calcQty > 0 ? calcQty : selectedService.min;
    return Math.round(safeQty * selectedService.price);
  }, [calcQty, selectedService]);

  const trackedOrder = useMemo(() => {
    const cleanCode = submittedQuery.code.trim().toUpperCase();
    const cleanPhone = normalizePhone(submittedQuery.phone);
    if (!cleanCode || !cleanPhone) return null;
    return (
      INITIAL_ORDERS.find(
        (item) =>
          item.orderCode.toUpperCase() === cleanCode &&
          normalizePhone(item.phone) === cleanPhone
      ) || null
    );
  }, [submittedQuery]);

  const activeStage = STATUS_STAGES[activeStageIndex] || STATUS_STAGES[0];

  function handleSelectService(service) {
    setSelectedServiceId(service.id);
    setCalcQty(service.defaultQty);
    setPrintFeedback(false);
  }

  function handleStepQty(delta) {
    setCalcQty((prev) => {
      const next = Number((prev + delta).toFixed(1));
      if (next < selectedService.min) return selectedService.min;
      if (next > 50) return 50;
      return next;
    });
    setPrintFeedback(false);
  }

  function handleTrackSubmit(event) {
    event.preventDefault();
    setSubmittedQuery({ code: trackCode, phone: trackPhone });
  }

  function handleQuickFillTracker(code, phone) {
    setTrackCode(code);
    setTrackPhone(phone);
    setSubmittedQuery({ code, phone });
  }

  function handleJumpToTracker() {
    const el = trackCodeInputRef.current;
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      el.focus({ preventScroll: true });
    }
  }

  return (
    <div
      data-node-id="landing.root"
      style={{
        backgroundColor: 'var(--color-bg)',
        color: 'var(--color-text)',
        fontFamily: 'var(--font-sans)',
        minHeight: '100vh',
      }}
    >
      {/* HEADER */}
      <header className="rc-header" data-node-id="landing.header">
        <div className="rc-container rc-header-inner">
          <a
            href="#/"
            className="rc-brand"
            data-node-id="landing.brand"
            aria-label="Ruang Cuci — Beranda"
          >
            <BrandMark />
            <span
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 'var(--text-xl)',
                fontWeight: 'var(--weight-semibold)',
                letterSpacing: 'var(--tracking-snug)',
              }}
            >
              Ruang Cuci
            </span>
          </a>

          <nav
            className="rc-nav-desktop"
            aria-label="Navigasi utama"
            data-node-id="landing.nav"
          >
            <a href="#alur-kerja" className="rc-nav-link">
              Alur Status
            </a>
            <a href="#tarif" className="rc-nav-link">
              Hitung &amp; Invoice
            </a>
            <a href="#lacak-demo" className="rc-nav-link">
              Lacak Pesanan
            </a>
            <a href="#area-staff" className="rc-nav-link">
              Untuk Outlet
            </a>
          </nav>

          <div className="rc-header-actions" data-node-id="landing.header-actions">
            <a
              href="#/lacak"
              className="rc-btn rc-btn-secondary"
              data-action="open-customer-tracker"
            >
              <iconify-icon icon="lucide:search" aria-hidden="true"></iconify-icon>
              Lacak Cucian
            </a>
            <a
              href="#/login"
              className="rc-btn rc-btn-primary"
              data-action="open-staff-login"
            >
              Masuk Staff
              <iconify-icon icon="lucide:arrow-right" aria-hidden="true"></iconify-icon>
            </a>
          </div>

          <button
            type="button"
            className="rc-mobile-toggle"
            aria-label={mobileMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            aria-expanded={mobileMenuOpen}
            aria-controls="landing-mobile-menu"
            data-action="toggle-mobile-menu"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
          >
            <iconify-icon
              icon={mobileMenuOpen ? 'lucide:x' : 'lucide:menu'}
              aria-hidden="true"
            ></iconify-icon>
          </button>
        </div>

        <div
          id="landing-mobile-menu"
          className="rc-mobile-drawer"
          data-open={mobileMenuOpen ? 'true' : 'false'}
          data-node-id="landing.mobile-drawer"
        >
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 'var(--space-2)',
              marginBottom: 'var(--space-4)',
            }}
          >
            <a
              href="#alur-kerja"
              className="rc-nav-link"
              onClick={() => setMobileMenuOpen(false)}
            >
              Alur Status
            </a>
            <a
              href="#tarif"
              className="rc-nav-link"
              onClick={() => setMobileMenuOpen(false)}
            >
              Hitung &amp; Invoice
            </a>
            <a
              href="#lacak-demo"
              className="rc-nav-link"
              onClick={() => setMobileMenuOpen(false)}
            >
              Lacak Pesanan
            </a>
            <a
              href="#area-staff"
              className="rc-nav-link"
              onClick={() => setMobileMenuOpen(false)}
            >
              Untuk Outlet
            </a>
          </div>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
              gap: 'var(--space-3)',
            }}
          >
            <a
              href="#/lacak"
              className="rc-btn rc-btn-secondary"
              data-action="mobile-open-tracker"
              onClick={() => setMobileMenuOpen(false)}
            >
              Lacak Cucian
            </a>
            <a
              href="#/login"
              className="rc-btn rc-btn-primary"
              data-action="mobile-open-login"
              onClick={() => setMobileMenuOpen(false)}
            >
              Masuk Staff
            </a>
          </div>
        </div>
      </header>

      <main>
        {/* SECTION 1: HERO WITH LIVE COUNTER BOARD */}
        <section
          className="rc-hero-section"
          aria-labelledby="landing-hero-heading"
          data-node-id="landing.hero"
        >
          <div className="rc-container rc-hero-grid">
            <div data-node-id="landing.hero-copy">
              <h1
                id="landing-hero-heading"
                className="rc-hero-title"
                style={{
                  fontFamily: 'var(--font-display)',
                  fontWeight: 'var(--weight-semibold)',
                  color: 'var(--color-text)',
                }}
              >
                Catatan laundry rapi, pelanggan tak perlu bolak-balik bertanya.
              </h1>

              <div className="rc-hero-ctas" data-node-id="landing.hero-ctas">
                <a
                  href="#/dashboard"
                  className="rc-btn rc-btn-primary"
                  data-action="open-staff-dashboard"
                >
                  Buka Dashboard Staff
                  <iconify-icon icon="lucide:arrow-right" aria-hidden="true"></iconify-icon>
                </a>
                <button
                  type="button"
                  className="rc-btn rc-btn-secondary"
                  data-action="jump-tracker-demo"
                  onClick={handleJumpToTracker}
                >
                  <iconify-icon icon="lucide:scan-search" aria-hidden="true"></iconify-icon>
                  Coba Lacak Pesanan
                </button>
              </div>

              <div className="rc-hero-proof" data-node-id="landing.hero-highlights">
                <div className="rc-hero-feature">
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 16 16"
                    fill="none"
                    aria-hidden="true"
                    style={{ flexShrink: 0 }}
                  >
                    <path
                      d="M 3 8.5 L 6.5 12 L 13 4.5"
                      stroke="var(--color-primary)"
                      strokeWidth="2.3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <span
                    style={{
                      fontSize: 'var(--text-sm)',
                      fontWeight: 'var(--weight-semibold)',
                      color: 'var(--color-text)',
                    }}
                  >
                    Cepat di HP &amp; laptop
                  </span>
                </div>

                <div className="rc-hero-feature">
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 16 16"
                    fill="none"
                    aria-hidden="true"
                    style={{ flexShrink: 0 }}
                  >
                    <path
                      d="M 3 8.5 L 6.5 12 L 13 4.5"
                      stroke="var(--color-primary)"
                      strokeWidth="2.3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <span
                    style={{
                      fontSize: 'var(--text-sm)',
                      fontWeight: 'var(--weight-semibold)',
                      color: 'var(--color-text)',
                    }}
                  >
                    Hitung &amp; invoice otomatis
                  </span>
                </div>

                <div className="rc-hero-feature">
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 16 16"
                    fill="none"
                    aria-hidden="true"
                    style={{ flexShrink: 0 }}
                  >
                    <path
                      d="M 3 8.5 L 6.5 12 L 13 4.5"
                      stroke="var(--color-primary)"
                      strokeWidth="2.3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <span
                    style={{
                      fontSize: 'var(--text-sm)',
                      fontWeight: 'var(--weight-semibold)',
                      color: 'var(--color-text)',
                    }}
                  >
                    Lacak publik aman
                  </span>
                </div>
              </div>
            </div>

            {/* KINETIC FEATURE MOTION GRAPHIC */}
            <HeroMotionGraphic
              activeSceneIndex={activeMotionIndex}
              timelinePaused={motionPaused || motionHovered}
              onHoverChange={setMotionHovered}
            />
          </div>
        </section>

        {/* SECTION 2: PROBLEM TO CLARITY LEDGER */}
        <section
          className="rc-section"
          aria-labelledby="landing-compare-heading"
          data-node-id="landing.compare"
          style={{
            backgroundColor: 'var(--color-surface)',
            borderTop: '1px solid var(--color-border)',
            borderBottom: '1px solid var(--color-border)',
          }}
        >
          <div className="rc-container">
            <div style={{ maxWidth: 'var(--container-narrow)', marginBottom: 'var(--space-10)' }}>
              <h2
                id="landing-compare-heading"
                className="rc-section-title"
                style={{
                  fontFamily: 'var(--font-display)',
                  fontWeight: 'var(--weight-semibold)',
                }}
              >
                Dari buku tulis yang rawan terselip ke catatan outlet yang tenang
              </h2>
              <p
                style={{
                  fontSize: 'var(--text-base)',
                  lineHeight: 'var(--leading-normal)',
                  color: 'var(--color-text-secondary)',
                  margin: 'var(--space-0)',
                }}
              >
                Empat kendala harian yang paling sering terjadi di meja laundry kiloan rumahan, diselesaikan langsung oleh alur inti Ruang Cuci.
              </p>
            </div>

            <div className="rc-compare-grid">
              {/* LEFT: OLD WAY */}
              <div
                data-node-id="landing.compare-before"
                style={{
                  backgroundColor: 'var(--color-bg)',
                  border: '1px solid var(--color-border)',
                  borderRadius: 'var(--radius-lg)',
                  padding: 'var(--space-6)',
                }}
              >
                <h3
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: 'var(--text-xl)',
                    fontWeight: 'var(--weight-semibold)',
                    margin: 'var(--space-0) var(--space-0) var(--space-5)',
                    color: 'var(--color-text)',
                  }}
                >
                  Saat masih memakai buku &amp; nota kertas
                </h3>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
                  <div
                    style={{
                      display: 'flex',
                      gap: 'var(--space-3)',
                      paddingBottom: 'var(--space-4)',
                      borderBottom: '1px solid var(--color-border)',
                    }}
                  >
                    <iconify-icon
                      icon="lucide:x-circle"
                      aria-hidden="true"
                      style={{ color: 'var(--color-accent-text)', fontSize: 'var(--text-lg)', flexShrink: 0, marginTop: 'var(--space-1)' }}
                    ></iconify-icon>
                    <p style={{ margin: 'var(--space-0)', fontSize: 'var(--text-sm)', lineHeight: 'var(--leading-normal)', color: 'var(--color-text-secondary)' }}>
                      Staff sering lupa cucian mana yang masih di mesin cuci dan mana yang sudah rapi di rak penyimpanan.
                    </p>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      gap: 'var(--space-3)',
                      paddingBottom: 'var(--space-4)',
                      borderBottom: '1px solid var(--color-border)',
                    }}
                  >
                    <iconify-icon
                      icon="lucide:x-circle"
                      aria-hidden="true"
                      style={{ color: 'var(--color-accent-text)', fontSize: 'var(--text-lg)', flexShrink: 0, marginTop: 'var(--space-1)' }}
                    ></iconify-icon>
                    <p style={{ margin: 'var(--space-0)', fontSize: 'var(--text-sm)', lineHeight: 'var(--leading-normal)', color: 'var(--color-text-secondary)' }}>
                      Pelanggan harus menelepon atau datang langsung hanya untuk bertanya apakah cuciannya sudah selesai.
                    </p>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      gap: 'var(--space-3)',
                      paddingBottom: 'var(--space-4)',
                      borderBottom: '1px solid var(--color-border)',
                    }}
                  >
                    <iconify-icon
                      icon="lucide:x-circle"
                      aria-hidden="true"
                      style={{ color: 'var(--color-accent-text)', fontSize: 'var(--text-lg)', flexShrink: 0, marginTop: 'var(--space-1)' }}
                    ></iconify-icon>
                    <p style={{ margin: 'var(--space-0)', fontSize: 'var(--text-sm)', lineHeight: 'var(--leading-normal)', color: 'var(--color-text-secondary)' }}>
                      Total tagihan kiloan desimal atau gabungan layanan satuan rawan salah hitung saat meja sedang ramai.
                    </p>
                  </div>

                  <div style={{ display: 'flex', gap: 'var(--space-3)' }}>
                    <iconify-icon
                      icon="lucide:x-circle"
                      aria-hidden="true"
                      style={{ color: 'var(--color-accent-text)', fontSize: 'var(--text-lg)', flexShrink: 0, marginTop: 'var(--space-1)' }}
                    ></iconify-icon>
                    <p style={{ margin: 'var(--space-0)', fontSize: 'var(--text-sm)', lineHeight: 'var(--leading-normal)', color: 'var(--color-text-secondary)' }}>
                      Nota karbon mudah terselip atau pudar sehingga riwayat pelanggan dan status lunas sulit dilacak ulang.
                    </p>
                  </div>
                </div>
              </div>

              {/* RIGHT: RUANG CUCI */}
              <div
                data-node-id="landing.compare-after"
                style={{
                  backgroundColor: 'var(--color-surface-elevated)',
                  border: '1px solid var(--color-primary)',
                  borderRadius: 'var(--radius-lg)',
                  padding: 'var(--space-6)',
                }}
              >
                <h3
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: 'var(--text-xl)',
                    fontWeight: 'var(--weight-semibold)',
                    margin: 'var(--space-0) var(--space-0) var(--space-5)',
                    color: 'var(--color-primary-text)',
                  }}
                >
                  Saat dikelola dengan Ruang Cuci
                </h3>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
                  <div
                    style={{
                      display: 'flex',
                      gap: 'var(--space-3)',
                      paddingBottom: 'var(--space-4)',
                      borderBottom: '1px solid var(--color-border)',
                    }}
                  >
                    <iconify-icon
                      icon="lucide:check-circle-2"
                      aria-hidden="true"
                      style={{ color: 'var(--color-success-text)', fontSize: 'var(--text-lg)', flexShrink: 0, marginTop: 'var(--space-1)' }}
                    ></iconify-icon>
                    <p style={{ margin: 'var(--space-0)', fontSize: 'var(--text-sm)', lineHeight: 'var(--leading-normal)', color: 'var(--color-text)' }}>
                      Semua cucian aktif langsung terlihat di dashboard begitu dibuka, lengkap dengan filter status dan kotak pencarian cepat.
                    </p>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      gap: 'var(--space-3)',
                      paddingBottom: 'var(--space-4)',
                      borderBottom: '1px solid var(--color-border)',
                    }}
                  >
                    <iconify-icon
                      icon="lucide:check-circle-2"
                      aria-hidden="true"
                      style={{ color: 'var(--color-success-text)', fontSize: 'var(--text-lg)', flexShrink: 0, marginTop: 'var(--space-1)' }}
                    ></iconify-icon>
                    <p style={{ margin: 'var(--space-0)', fontSize: 'var(--text-sm)', lineHeight: 'var(--leading-normal)', color: 'var(--color-text)' }}>
                      Pelanggan membuka tautan halaman lacak tanpa akun, memasukkan kode pesanan dan nomor HP, lalu melihat status terbarunya.
                    </p>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      gap: 'var(--space-3)',
                      paddingBottom: 'var(--space-4)',
                      borderBottom: '1px solid var(--color-border)',
                    }}
                  >
                    <iconify-icon
                      icon="lucide:check-circle-2"
                      aria-hidden="true"
                      style={{ color: 'var(--color-success-text)', fontSize: 'var(--text-lg)', flexShrink: 0, marginTop: 'var(--space-1)' }}
                    ></iconify-icon>
                    <p style={{ margin: 'var(--space-0)', fontSize: 'var(--text-sm)', lineHeight: 'var(--leading-normal)', color: 'var(--color-text)' }}>
                      Cukup pilih layanan dan isi berat atau jumlah pcs, sistem menghitung total tagihan dan estimasi selesai secara otomatis.
                    </p>
                  </div>

                  <div style={{ display: 'flex', gap: 'var(--space-3)' }}>
                    <iconify-icon
                      icon="lucide:check-circle-2"
                      aria-hidden="true"
                      style={{ color: 'var(--color-success-text)', fontSize: 'var(--text-lg)', flexShrink: 0, marginTop: 'var(--space-1)' }}
                    ></iconify-icon>
                    <p style={{ margin: 'var(--space-0)', fontSize: 'var(--text-sm)', lineHeight: 'var(--leading-normal)', color: 'var(--color-text)' }}>
                      Setiap pesanan menghasilkan nomor invoice unik, riwayat waktu perubahan status, serta catatan lunas tunai atau transfer.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 3: INTERACTIVE 5-STAGE STATUS WORKFLOW */}
        <section
          id="alur-kerja"
          className="rc-section"
          aria-labelledby="landing-workflow-heading"
          data-node-id="landing.workflow"
        >
          <div className="rc-container">
            <div style={{ maxWidth: 'var(--container-narrow)', marginBottom: 'var(--space-10)' }}>
              <h2
                id="landing-workflow-heading"
                className="rc-section-title"
                style={{
                  fontFamily: 'var(--font-display)',
                  fontWeight: 'var(--weight-semibold)',
                }}
              >
                Lima tahap status yang jelas dari cucian masuk sampai diambil
              </h2>
              <p
                style={{
                  fontSize: 'var(--text-base)',
                  lineHeight: 'var(--leading-normal)',
                  color: 'var(--color-text-secondary)',
                  margin: 'var(--space-0)',
                }}
              >
                Klik tiap tahap di bawah untuk melihat bagaimana pembaruan satu klik oleh staff langsung tersinkron ke tampilan pelacakan pelanggan.
              </p>
            </div>

            <div
              className="rc-stage-rail"
              role="tablist"
              aria-label="Tahapan status cucian"
              data-node-id="landing.workflow-tabs"
            >
              {STATUS_STAGES.map((stage, idx) => {
                const isActive = idx === activeStageIndex;
                return (
                  <button
                    key={stage.id}
                    type="button"
                    role="tab"
                    id={`tab-stage-${stage.id}`}
                    aria-selected={isActive}
                    aria-controls="panel-stage-detail"
                    className="rc-stage-tab"
                    data-action="select-workflow-stage"
                    onClick={() => setActiveStageIndex(idx)}
                  >
                    <div
                      style={{
                        width: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 'var(--space-2)',
                      }}
                    >
                      <span
                        className="rc-stage-step-num rc-tabular"
                        style={{
                          fontFamily: 'var(--font-mono)',
                          fontSize: 'var(--text-xs)',
                          fontWeight: 'var(--weight-semibold)',
                        }}
                      >
                        Tahap {stage.step}
                      </span>
                      <iconify-icon
                        icon={stage.icon}
                        aria-hidden="true"
                        style={{ fontSize: 'var(--text-base)' }}
                      ></iconify-icon>
                    </div>
                    <span
                      style={{
                        fontSize: 'var(--text-sm)',
                        fontWeight: 'var(--weight-semibold)',
                        lineHeight: 'var(--leading-snug)',
                      }}
                    >
                      {stage.label}
                    </span>
                  </button>
                );
              })}
            </div>

            <div
              id="panel-stage-detail"
              role="tabpanel"
              aria-labelledby={`tab-stage-${activeStage.id}`}
              className="rc-stage-detail"
              data-node-id="landing.workflow-detail"
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                  <StatusBadge statusIndex={activeStageIndex} />
                  <span
                    className="rc-tabular"
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: 'var(--text-xs)',
                      color: 'var(--color-text-muted)',
                    }}
                  >
                    Langkah {activeStageIndex + 1} dari 5
                  </span>
                </div>

                <h3
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: 'var(--text-2xl)',
                    fontWeight: 'var(--weight-semibold)',
                    margin: 'var(--space-0)',
                  }}
                >
                  {activeStage.label}
                </h3>

                <p
                  style={{
                    fontSize: 'var(--text-base)',
                    lineHeight: 'var(--leading-normal)',
                    color: 'var(--color-text-secondary)',
                    margin: 'var(--space-0)',
                  }}
                >
                  {activeStage.staffAction}
                </p>

                <div
                  className="rc-tabular"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 'var(--space-2)',
                    fontFamily: 'var(--font-mono)',
                    fontSize: 'var(--text-xs)',
                    color: 'var(--color-text-muted)',
                    paddingTop: 'var(--space-2)',
                    borderTop: '1px solid var(--color-border)',
                  }}
                >
                  <iconify-icon icon="lucide:history" aria-hidden="true"></iconify-icon>
                  <span>Riwayat tercatat: {activeStage.sampleHistory}</span>
                </div>
              </div>

              <div
                style={{
                  backgroundColor: 'var(--color-surface)',
                  borderRadius: 'var(--radius-md)',
                  padding: 'var(--space-5)',
                  border: '1px solid var(--color-border)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: 'var(--space-4)',
                }}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
                  <span
                    style={{
                      fontSize: 'var(--text-xs)',
                      fontWeight: 'var(--weight-semibold)',
                      color: 'var(--color-primary-text)',
                    }}
                  >
                    Tampilan di halaman pelanggan (/lacak)
                  </span>
                  <p
                    style={{
                      margin: 'var(--space-0)',
                      fontSize: 'var(--text-sm)',
                      lineHeight: 'var(--leading-normal)',
                      color: 'var(--color-text)',
                    }}
                  >
                    {activeStage.customerView}
                  </p>
                </div>

                <ProgressTrack currentIndex={activeStageIndex} />
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 4: INTERACTIVE KILOAN CALCULATOR & AUTOMATIC INVOICE */}
        <section
          id="tarif"
          className="rc-section"
          aria-labelledby="landing-calc-heading"
          data-node-id="landing.calculator"
          style={{
            backgroundColor: 'var(--color-surface)',
            borderTop: '1px solid var(--color-border)',
            borderBottom: '1px solid var(--color-border)',
          }}
        >
          <div className="rc-container">
            <div style={{ maxWidth: 'var(--container-narrow)', marginBottom: 'var(--space-10)' }}>
              <h2
                id="landing-calc-heading"
                className="rc-section-title"
                style={{
                  fontFamily: 'var(--font-display)',
                  fontWeight: 'var(--weight-semibold)',
                }}
              >
                Hitung kiloan otomatis dan terbitkan invoice rapi seketika
              </h2>
              <p
                style={{
                  fontSize: 'var(--text-base)',
                  lineHeight: 'var(--leading-normal)',
                  color: 'var(--color-text-secondary)',
                  margin: 'var(--space-0)',
                }}
              >
                Pilih jenis layanan dan ubah berat atau jumlah pcs untuk melihat bagaimana Ruang Cuci menyusun total tagihan, estimasi selesai, dan nota siap cetak.
              </p>
            </div>

            <div className="rc-calc-grid">
              {/* LEFT CONTROLS */}
              <div
                data-node-id="landing.calculator-controls"
                style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}
              >
                <div>
                  <div
                    style={{
                      fontSize: 'var(--text-sm)',
                      fontWeight: 'var(--weight-semibold)',
                      color: 'var(--color-text)',
                      marginBottom: 'var(--space-3)',
                    }}
                  >
                    Pilih layanan outlet
                  </div>
                  <div className="rc-service-grid">
                    {SERVICES_CATALOG.map((service) => {
                      const isSelected = service.id === selectedService.id;
                      return (
                        <button
                          key={service.id}
                          type="button"
                          className="rc-service-option"
                          data-selected={isSelected ? 'true' : 'false'}
                          data-action="select-calculator-service"
                          aria-pressed={isSelected}
                          onClick={() => handleSelectService(service)}
                        >
                          <span
                            style={{
                              fontSize: 'var(--text-sm)',
                              fontWeight: 'var(--weight-semibold)',
                              color: 'var(--color-text)',
                            }}
                          >
                            {service.name}
                          </span>
                          <span
                            className="rc-tabular"
                            style={{
                              fontFamily: 'var(--font-mono)',
                              fontSize: 'var(--text-sm)',
                              fontWeight: 'var(--weight-semibold)',
                              color: 'var(--color-primary-text)',
                            }}
                          >
                            {formatRupiah(service.price)} / {service.unit}
                          </span>
                          <span
                            style={{
                              fontSize: 'var(--text-xs)',
                              color: 'var(--color-text-muted)',
                            }}
                          >
                            Estimasi selesai {service.estimatedDays} hari
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor={calcQtyId}
                    style={{
                      display: 'block',
                      fontSize: 'var(--text-sm)',
                      fontWeight: 'var(--weight-semibold)',
                      color: 'var(--color-text)',
                      marginBottom: 'var(--space-2)',
                    }}
                  >
                    {selectedService.unit === 'kg' ? 'Berat cucian (kg)' : 'Jumlah item (pcs)'}
                  </label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                    <button
                      type="button"
                      className="rc-icon-btn"
                      aria-label="Kurangi jumlah"
                      data-action="decrement-qty"
                      disabled={calcQty <= selectedService.min}
                      onClick={() => handleStepQty(-selectedService.step)}
                    >
                      <iconify-icon icon="lucide:minus" aria-hidden="true"></iconify-icon>
                    </button>
                    <input
                      id={calcQtyId}
                      type="number"
                      className="rc-input rc-tabular"
                      min={selectedService.min}
                      max={50}
                      step={selectedService.step}
                      value={calcQty}
                      onChange={(event) => {
                        const parsed = parseFloat(event.target.value);
                        if (!Number.isNaN(parsed) && parsed >= 0) {
                          setCalcQty(parsed);
                          setPrintFeedback(false);
                        }
                      }}
                      style={{
                        maxWidth: 'var(--space-24)',
                        textAlign: 'center',
                        fontFamily: 'var(--font-mono)',
                        fontWeight: 'var(--weight-semibold)',
                      }}
                    />
                    <button
                      type="button"
                      className="rc-icon-btn"
                      aria-label="Tambah jumlah"
                      data-action="increment-qty"
                      disabled={calcQty >= 50}
                      onClick={() => handleStepQty(selectedService.step)}
                    >
                      <iconify-icon icon="lucide:plus" aria-hidden="true"></iconify-icon>
                    </button>
                    <span
                      style={{
                        fontSize: 'var(--text-sm)',
                        color: 'var(--color-text-muted)',
                      }}
                    >
                      {selectedService.unit === 'kg' ? 'kelipatan 0,5 kg' : 'satuan pcs'}
                    </span>
                  </div>
                </div>

                <div>
                  <div
                    style={{
                      fontSize: 'var(--text-sm)',
                      fontWeight: 'var(--weight-semibold)',
                      color: 'var(--color-text)',
                      marginBottom: 'var(--space-2)',
                    }}
                  >
                    Catatan pelanggan
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
                    {NOTE_PRESETS.map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        className="rc-chip"
                        data-active={calcNoteId === preset.id ? 'true' : 'false'}
                        data-action="select-note-preset"
                        onClick={() => setCalcNoteId(preset.id)}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div
                    style={{
                      fontSize: 'var(--text-sm)',
                      fontWeight: 'var(--weight-semibold)',
                      color: 'var(--color-text)',
                      marginBottom: 'var(--space-2)',
                    }}
                  >
                    Status pembayaran saat cucian masuk
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
                    <button
                      type="button"
                      className="rc-chip"
                      data-active={invoicePayMode === 'belum_lunas' ? 'true' : 'false'}
                      data-action="set-invoice-unpaid"
                      onClick={() => setInvoicePayMode('belum_lunas')}
                    >
                      Belum Lunas (Bayar saat ambil)
                    </button>
                    <button
                      type="button"
                      className="rc-chip"
                      data-active={invoicePayMode === 'lunas_tunai' ? 'true' : 'false'}
                      data-action="set-invoice-cash"
                      onClick={() => setInvoicePayMode('lunas_tunai')}
                    >
                      Lunas • Tunai
                    </button>
                    <button
                      type="button"
                      className="rc-chip"
                      data-active={invoicePayMode === 'lunas_transfer' ? 'true' : 'false'}
                      data-action="set-invoice-transfer"
                      onClick={() => setInvoicePayMode('lunas_transfer')}
                    >
                      Lunas • Transfer
                    </button>
                  </div>
                </div>
              </div>

              {/* RIGHT LIVE INVOICE PREVIEW */}
              <div className="rc-invoice-sheet" data-node-id="landing.invoice-preview">
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    justifyContent: 'space-between',
                    gap: 'var(--space-4)',
                    paddingBottom: 'var(--space-4)',
                    borderBottom: '1px dashed var(--color-border-strong)',
                  }}
                >
                  <div>
                    <div
                      style={{
                        fontFamily: 'var(--font-display)',
                        fontSize: 'var(--text-lg)',
                        fontWeight: 'var(--weight-semibold)',
                        color: 'var(--color-text)',
                      }}
                    >
                      Outlet Melati Laundry
                    </div>
                    <div
                      style={{
                        fontSize: 'var(--text-xs)',
                        color: 'var(--color-text-muted)',
                        lineHeight: 'var(--leading-snug)',
                      }}
                    >
                      <span>Jl. Anggrek No. 14</span>
                      <span aria-hidden="true"> • </span>
                      <span className="rc-tabular" style={{ whiteSpace: 'nowrap' }}>
                        0811-2233-4455
                      </span>
                    </div>
                  </div>
                  <PaymentBadge
                    status={invoicePayMode === 'belum_lunas' ? 'belum_lunas' : 'lunas'}
                    method={
                      invoicePayMode === 'lunas_tunai'
                        ? 'Tunai'
                        : invoicePayMode === 'lunas_transfer'
                          ? 'Transfer'
                          : null
                    }
                  />
                </div>

                <div
                  className="rc-tabular"
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                    gap: 'var(--space-3)',
                    paddingBlock: 'var(--space-4)',
                    borderBottom: '1px solid var(--color-border)',
                    fontSize: 'var(--text-xs)',
                  }}
                >
                  <div>
                    <div style={{ color: 'var(--color-text-muted)' }}>Nomor Invoice</div>
                    <div
                      style={{
                        fontFamily: 'var(--font-mono)',
                        fontWeight: 'var(--weight-semibold)',
                        color: 'var(--color-text)',
                      }}
                    >
                      INV-240612-004
                    </div>
                  </div>
                  <div>
                    <div style={{ color: 'var(--color-text-muted)' }}>Kode Lacak Pesanan</div>
                    <div
                      style={{
                        fontFamily: 'var(--font-mono)',
                        fontWeight: 'var(--weight-semibold)',
                        color: 'var(--color-primary-text)',
                      }}
                    >
                      LDY-240612-004
                    </div>
                  </div>
                  <div>
                    <div style={{ color: 'var(--color-text-muted)' }}>Tanggal Masuk</div>
                    <div style={{ fontWeight: 'var(--weight-medium)', color: 'var(--color-text)' }}>
                      12 Jun, 14:30
                    </div>
                  </div>
                  <div>
                    <div style={{ color: 'var(--color-text-muted)' }}>Estimasi Selesai</div>
                    <div style={{ fontWeight: 'var(--weight-medium)', color: 'var(--color-text)' }}>
                      {selectedService.estimateDateLabel}
                    </div>
                  </div>
                </div>

                <div
                  style={{
                    paddingBlock: 'var(--space-4)',
                    borderBottom: '1px dashed var(--color-border-strong)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 'var(--space-3)',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'baseline',
                      justifyContent: 'space-between',
                      gap: 'var(--space-3)',
                    }}
                  >
                    <div>
                      <div
                        style={{
                          fontSize: 'var(--text-sm)',
                          fontWeight: 'var(--weight-semibold)',
                          color: 'var(--color-text)',
                        }}
                      >
                        {selectedService.name}
                      </div>
                      <div
                        className="rc-tabular"
                        style={{
                          fontFamily: 'var(--font-mono)',
                          fontSize: 'var(--text-xs)',
                          color: 'var(--color-text-muted)',
                        }}
                      >
                        {formatQty(calcQty, selectedService.unit)} × {formatRupiah(selectedService.price)}
                      </div>
                    </div>
                    <div
                      className="rc-tabular"
                      style={{
                        fontFamily: 'var(--font-mono)',
                        fontSize: 'var(--text-base)',
                        fontWeight: 'var(--weight-semibold)',
                        color: 'var(--color-text)',
                      }}
                    >
                      {formatRupiah(calcTotal)}
                    </div>
                  </div>

                  {selectedNote.text ? (
                    <div
                      style={{
                        fontSize: 'var(--text-xs)',
                        color: 'var(--color-text-secondary)',
                        backgroundColor: 'var(--color-bg)',
                        padding: 'var(--space-2) var(--space-3)',
                        borderRadius: 'var(--radius-sm)',
                      }}
                    >
                      Catatan: {selectedNote.text}
                    </div>
                  ) : null}
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'baseline',
                    justifyContent: 'space-between',
                    gap: 'var(--space-4)',
                    paddingBlock: 'var(--space-4)',
                  }}
                >
                  <span
                    style={{
                      fontSize: 'var(--text-sm)',
                      fontWeight: 'var(--weight-semibold)',
                      color: 'var(--color-text-secondary)',
                    }}
                  >
                    Total Tagihan
                  </span>
                  <span
                    className="rc-tabular"
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: 'var(--text-2xl)',
                      fontWeight: 'var(--weight-bold)',
                      color: 'var(--color-text)',
                    }}
                  >
                    {formatRupiah(calcTotal)}
                  </span>
                </div>

                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 'var(--space-3)',
                    paddingTop: 'var(--space-3)',
                    borderTop: '1px solid var(--color-border)',
                  }}
                >
                  <span
                    style={{
                      fontSize: 'var(--text-xs)',
                      color: 'var(--color-text-muted)',
                    }}
                  >
                    Terima kasih telah mempercayakan cucian Anda.
                  </span>

                  <button
                    type="button"
                    className="rc-btn rc-btn-secondary rc-btn-sm"
                    data-action="simulate-print-invoice"
                    onClick={() => setPrintFeedback(true)}
                  >
                    <iconify-icon icon="lucide:printer" aria-hidden="true"></iconify-icon>
                    Cetak / PDF
                  </button>
                </div>

                {printFeedback ? (
                  <div
                    role="status"
                    style={{
                      marginTop: 'var(--space-3)',
                      padding: 'var(--space-3)',
                      borderRadius: 'var(--radius-sm)',
                      backgroundColor: 'var(--color-primary-soft)',
                      color: 'var(--color-primary-text)',
                      fontSize: 'var(--text-xs)',
                      fontWeight: 'var(--weight-medium)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 'var(--space-2)',
                    }}
                  >
                    <iconify-icon icon="lucide:file-check-2" aria-hidden="true"></iconify-icon>
                    <span>
                      Invoice INV-240612-004 siap dicetak dari browser atau dibagikan sebagai PDF.
                    </span>
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 5: LIVE CUSTOMER TRACKER DEMO (DARK INK ANCHOR BAND) */}
        <section
          id="lacak-demo"
          className="rc-section rc-dark-band"
          aria-labelledby="landing-tracker-heading"
          data-node-id="landing.tracker"
          style={{
            backgroundColor: 'var(--color-ink)',
            color: 'var(--color-text-inverse)',
          }}
        >
          <div className="rc-container rc-track-grid">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
              <h2
                id="landing-tracker-heading"
                className="rc-section-title"
                style={{
                  fontFamily: 'var(--font-display)',
                  fontWeight: 'var(--weight-semibold)',
                  color: 'var(--color-text-inverse)',
                  marginBottom: 'var(--space-0)',
                }}
              >
                Pelanggan lacak sendiri, tanpa buat akun.
              </h2>

              <p
                style={{
                  fontSize: 'var(--text-base)',
                  lineHeight: 'var(--leading-normal)',
                  color: 'var(--color-text-inverse-muted)',
                  margin: 'var(--space-0)',
                }}
              >
                Bagikan tautan halaman lacak beserta kode pesanan saat cucian diterima. Pelanggan hanya perlu memasukkan kode pesanan dan nomor HP yang terdaftar. Halaman bersifat hanya-baca agar data pelanggan lain tetap terjaga.
              </p>

              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 'var(--space-2)',
                  paddingTop: 'var(--space-2)',
                }}
                data-node-id="landing.tracker-presets"
              >
                <span
                  style={{
                    fontSize: 'var(--text-xs)',
                    fontWeight: 'var(--weight-semibold)',
                    color: 'var(--color-primary-inverse)',
                  }}
                >
                  Coba contoh pencarian langsung:
                </span>

                <button
                  type="button"
                  className="rc-chip"
                  data-action="preset-track-order-1"
                  onClick={() => handleQuickFillTracker('LDY-240612-001', '0812-3456-7890')}
                >
                  <iconify-icon
                    icon="lucide:ticket"
                    aria-hidden="true"
                    style={{ flexShrink: 0 }}
                  ></iconify-icon>
                  <span className="rc-preset-text">
                    <span
                      className="rc-tabular"
                      style={{ fontFamily: 'var(--font-mono)', whiteSpace: 'nowrap' }}
                    >
                      LDY-240612-001
                    </span>
                    <span style={{ color: 'var(--color-text-inverse-muted)' }}>
                      Sari Wulandari ·{' '}
                      <span className="rc-tabular" style={{ whiteSpace: 'nowrap' }}>
                        0812-3456-7890
                      </span>
                    </span>
                  </span>
                </button>

                <button
                  type="button"
                  className="rc-chip"
                  data-action="preset-track-order-2"
                  onClick={() => handleQuickFillTracker('LDY-240612-002', '0813-9876-5432')}
                >
                  <iconify-icon
                    icon="lucide:ticket"
                    aria-hidden="true"
                    style={{ flexShrink: 0 }}
                  ></iconify-icon>
                  <span className="rc-preset-text">
                    <span
                      className="rc-tabular"
                      style={{ fontFamily: 'var(--font-mono)', whiteSpace: 'nowrap' }}
                    >
                      LDY-240612-002
                    </span>
                    <span style={{ color: 'var(--color-text-inverse-muted)' }}>
                      Budi Santoso ·{' '}
                      <span className="rc-tabular" style={{ whiteSpace: 'nowrap' }}>
                        0813-9876-5432
                      </span>
                    </span>
                  </span>
                </button>

                <button
                  type="button"
                  className="rc-chip"
                  data-action="preset-track-invalid"
                  onClick={() => handleQuickFillTracker('LDY-240612-999', '0812-0000-0000')}
                >
                  <iconify-icon
                    icon="lucide:shield-alert"
                    aria-hidden="true"
                    style={{ flexShrink: 0 }}
                  ></iconify-icon>
                  <span>Uji validasi saat kode &amp; nomor HP tidak cocok</span>
                </button>
              </div>
            </div>

            {/* WHITE TRACKER PAPER CARD */}
            <div
              data-node-id="landing.tracker-card"
              style={{
                backgroundColor: 'var(--color-surface-elevated)',
                color: 'var(--color-text)',
                borderRadius: 'var(--radius-xl)',
                padding: 'var(--space-6)',
                border: '1px solid var(--color-border-inverse)',
              }}
            >
              <form
                onSubmit={handleTrackSubmit}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 'var(--space-4)',
                  paddingBottom: 'var(--space-5)',
                  borderBottom: '1px solid var(--color-border)',
                }}
              >
                <div className="rc-track-form-row">
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)' }}>
                    <label
                      htmlFor={trackCodeId}
                      style={{
                        fontSize: 'var(--text-xs)',
                        fontWeight: 'var(--weight-semibold)',
                        color: 'var(--color-text)',
                      }}
                    >
                      Kode Pesanan
                    </label>
                    <input
                      ref={trackCodeInputRef}
                      id={trackCodeId}
                      type="text"
                      className="rc-input rc-tabular"
                      placeholder="LDY-240612-001"
                      value={trackCode}
                      onChange={(event) => setTrackCode(event.target.value)}
                      style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-sm)' }}
                    />
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)' }}>
                    <label
                      htmlFor={trackPhoneId}
                      style={{
                        fontSize: 'var(--text-xs)',
                        fontWeight: 'var(--weight-semibold)',
                        color: 'var(--color-text)',
                      }}
                    >
                      Nomor HP Terdaftar
                    </label>
                    <input
                      id={trackPhoneId}
                      type="tel"
                      className="rc-input rc-tabular"
                      placeholder="0812-3456-7890"
                      value={trackPhone}
                      onChange={(event) => setTrackPhone(event.target.value)}
                      style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-sm)' }}
                    />
                  </div>
                </div>

                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 'var(--space-3)',
                  }}
                >
                  <button
                    type="submit"
                    className="rc-btn rc-btn-primary"
                    data-action="submit-track-order"
                  >
                    <iconify-icon icon="lucide:search" aria-hidden="true"></iconify-icon>
                    Cek Status Cucian
                  </button>
                  <a
                    href="#/lacak"
                    className="rc-nav-link"
                    data-action="open-full-tracker-page"
                  >
                    Buka halaman /lacak penuh →
                  </a>
                </div>
              </form>

              <div
                aria-live="polite"
                style={{ paddingTop: 'var(--space-5)' }}
                data-node-id="landing.tracker-result"
              >
                {trackedOrder ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
                    <div
                      style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 'var(--space-2)',
                      }}
                    >
                      <div>
                        <div
                          className="rc-tabular"
                          style={{
                            fontFamily: 'var(--font-mono)',
                            fontSize: 'var(--text-sm)',
                            fontWeight: 'var(--weight-semibold)',
                            color: 'var(--color-text)',
                          }}
                        >
                          {trackedOrder.orderCode} • {trackedOrder.invoiceNumber}
                        </div>
                        <div
                          style={{
                            fontSize: 'var(--text-xs)',
                            color: 'var(--color-text-muted)',
                          }}
                        >
                          Estimasi selesai: {trackedOrder.estimatedDone}
                        </div>
                      </div>
                      <StatusBadge statusIndex={trackedOrder.statusIndex} />
                    </div>

                    <ProgressTrack currentIndex={trackedOrder.statusIndex} />

                    <div
                      style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 'var(--space-3)',
                        padding: 'var(--space-4)',
                        backgroundColor: 'var(--color-bg)',
                        borderRadius: 'var(--radius-md)',
                        border: '1px solid var(--color-border)',
                      }}
                    >
                      <div>
                        <div
                          style={{
                            fontSize: 'var(--text-sm)',
                            fontWeight: 'var(--weight-semibold)',
                            color: 'var(--color-text)',
                          }}
                        >
                          {trackedOrder.serviceName} ({trackedOrder.qtyLabel})
                        </div>
                        <div
                          style={{
                            fontSize: 'var(--text-xs)',
                            color: 'var(--color-text-muted)',
                          }}
                        >
                          Pembaruan terakhir: {trackedOrder.lastUpdated}
                        </div>
                      </div>

                      <div
                        style={{
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'flex-end',
                          gap: 'var(--space-1)',
                        }}
                      >
                        <span
                          className="rc-tabular"
                          style={{
                            fontFamily: 'var(--font-mono)',
                            fontSize: 'var(--text-base)',
                            fontWeight: 'var(--weight-bold)',
                            color: 'var(--color-text)',
                          }}
                        >
                          {formatRupiah(trackedOrder.totalAmount)}
                        </span>
                        <PaymentBadge
                          status={trackedOrder.paymentStatus}
                          method={trackedOrder.paymentMethod}
                        />
                      </div>
                    </div>
                  </div>
                ) : (
                  <div
                    role="alert"
                    style={{
                      padding: 'var(--space-4)',
                      borderRadius: 'var(--radius-md)',
                      backgroundColor: 'var(--color-danger-soft)',
                      color: 'var(--color-danger-text)',
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: 'var(--space-3)',
                    }}
                  >
                    <iconify-icon
                      icon="lucide:alert-circle"
                      aria-hidden="true"
                      style={{ fontSize: 'var(--text-lg)', flexShrink: 0, marginTop: 'var(--space-1)' }}
                    ></iconify-icon>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)' }}>
                      <span
                        style={{
                          fontSize: 'var(--text-sm)',
                          fontWeight: 'var(--weight-semibold)',
                        }}
                      >
                        Pesanan tidak ditemukan
                      </span>
                      <span
                        style={{
                          fontSize: 'var(--text-xs)',
                          lineHeight: 'var(--leading-normal)',
                        }}
                      >
                        Pastikan kode pesanan dan nomor HP sesuai dengan yang dicatat outlet. Pilih salah satu contoh di sebelah kiri untuk melihat hasil pelacakan aktif.
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 6: BUILT FOR ONE OUTLET + FINAL CTA */}
        <section
          id="area-staff"
          className="rc-section"
          aria-labelledby="landing-ops-heading"
          data-node-id="landing.ops"
        >
          <div className="rc-container">
            <div className="rc-ops-grid" style={{ marginBottom: 'var(--space-16)' }}>
              <div>
                <h2
                  id="landing-ops-heading"
                  className="rc-section-title"
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontWeight: 'var(--weight-semibold)',
                  }}
                >
                  Dirancang khusus untuk ritme satu outlet rumahan
                </h2>
                <p
                  style={{
                    fontSize: 'var(--text-base)',
                    lineHeight: 'var(--leading-normal)',
                    color: 'var(--color-text-secondary)',
                    margin: 'var(--space-0)',
                  }}
                >
                  Tidak ada menu multi-cabang yang membingungkan atau biaya tambahan yang tidak perlu. Semua yang dibutuhkan staff outlet tersedia rapi dalam satu akun dan tetap ringan dijalankan setiap hari.
                </p>
              </div>

              <div
                data-node-id="landing.ops-list"
                style={{
                  borderTop: '1px solid var(--color-border)',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    gap: 'var(--space-4)',
                    paddingBlock: 'var(--space-5)',
                    borderBottom: '1px solid var(--color-border)',
                  }}
                >
                  <iconify-icon
                    icon="lucide:layout-list"
                    aria-hidden="true"
                    style={{ color: 'var(--color-primary)', fontSize: 'var(--text-xl)', flexShrink: 0, marginTop: 'var(--space-1)' }}
                  ></iconify-icon>
                  <div>
                    <h3
                      style={{
                        fontSize: 'var(--text-base)',
                        fontWeight: 'var(--weight-semibold)',
                        margin: 'var(--space-0) var(--space-0) var(--space-1)',
                      }}
                    >
                      Dashboard cucian masuk yang langsung terbaca
                    </h3>
                    <p
                      style={{
                        fontSize: 'var(--text-sm)',
                        lineHeight: 'var(--leading-normal)',
                        color: 'var(--color-text-secondary)',
                        margin: 'var(--space-0)',
                      }}
                    >
                      Saring pesanan berdasarkan status seperti Sedang Dicuci atau Siap Diambil, dan cari nama pelanggan atau kode pesanan dalam sekejap.
                    </p>
                  </div>
                </div>

                <div
                  style={{
                    display: 'flex',
                    gap: 'var(--space-4)',
                    paddingBlock: 'var(--space-5)',
                    borderBottom: '1px solid var(--color-border)',
                  }}
                >
                  <iconify-icon
                    icon="lucide:users"
                    aria-hidden="true"
                    style={{ color: 'var(--color-primary)', fontSize: 'var(--text-xl)', flexShrink: 0, marginTop: 'var(--space-1)' }}
                  ></iconify-icon>
                  <div>
                    <h3
                      style={{
                        fontSize: 'var(--text-base)',
                        fontWeight: 'var(--weight-semibold)',
                        margin: 'var(--space-0) var(--space-0) var(--space-1)',
                      }}
                    >
                      Data pelanggan lama &amp; katalog layanan fleksibel
                    </h3>
                    <p
                      style={{
                        fontSize: 'var(--text-sm)',
                        lineHeight: 'var(--leading-normal)',
                        color: 'var(--color-text-secondary)',
                        margin: 'var(--space-0)',
                      }}
                    >
                      Pilih pelanggan lama tanpa mengetik ulang nomor HP, simpan preferensi cucian, dan atur harga per kg atau per pcs beserta estimasi hari.
                    </p>
                  </div>
                </div>

                <div
                  style={{
                    display: 'flex',
                    gap: 'var(--space-4)',
                    paddingBlock: 'var(--space-5)',
                    borderBottom: '1px solid var(--color-border)',
                  }}
                >
                  <iconify-icon
                    icon="lucide:wallet"
                    aria-hidden="true"
                    style={{ color: 'var(--color-primary)', fontSize: 'var(--text-xl)', flexShrink: 0, marginTop: 'var(--space-1)' }}
                  ></iconify-icon>
                  <div>
                    <h3
                      style={{
                        fontSize: 'var(--text-base)',
                        fontWeight: 'var(--weight-semibold)',
                        margin: 'var(--space-0) var(--space-0) var(--space-1)',
                      }}
                    >
                      Pencatatan pelunasan di tempat tanpa ribet
                    </h3>
                    <p
                      style={{
                        fontSize: 'var(--text-sm)',
                        lineHeight: 'var(--leading-normal)',
                        color: 'var(--color-text-secondary)',
                        margin: 'var(--space-0)',
                      }}
                    >
                      Tandai invoice lunas untuk pembayaran tunai maupun transfer manual beserta tanggal bayar, dan pantau total belum lunas langsung di dashboard.
                    </p>
                  </div>
                </div>

                <div
                  style={{
                    display: 'flex',
                    gap: 'var(--space-4)',
                    paddingBlock: 'var(--space-5)',
                    borderBottom: '1px solid var(--color-border)',
                  }}
                >
                  <iconify-icon
                    icon="lucide:store"
                    aria-hidden="true"
                    style={{ color: 'var(--color-primary)', fontSize: 'var(--text-xl)', flexShrink: 0, marginTop: 'var(--space-1)' }}
                  ></iconify-icon>
                  <div>
                    <h3
                      style={{
                        fontSize: 'var(--text-base)',
                        fontWeight: 'var(--weight-semibold)',
                        margin: 'var(--space-0) var(--space-0) var(--space-1)',
                      }}
                    >
                      Riwayat transaksi &amp; identitas outlet sendiri
                    </h3>
                    <p
                      style={{
                        fontSize: 'var(--text-sm)',
                        lineHeight: 'var(--leading-normal)',
                        color: 'var(--color-text-secondary)',
                        margin: 'var(--space-0)',
                      }}
                    >
                      Pesanan selesai tersimpan rapi untuk laporan harian atau bulanan, lengkap dengan pengaturan nama outlet, alamat, dan catatan kaki invoice.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* FINAL CTA BAND */}
            <div className="rc-cta-band" data-node-id="landing.final-cta">
              <div style={{ maxWidth: '52ch' }}>
                <h2
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: 'var(--text-3xl)',
                    fontWeight: 'var(--weight-semibold)',
                    lineHeight: 'var(--leading-tight)',
                    letterSpacing: 'var(--tracking-tight)',
                    margin: 'var(--space-0) var(--space-0) var(--space-2)',
                  }}
                >
                  Mulai rapikan meja kasir laundry hari ini
                </h2>
                <p
                  style={{
                    fontSize: 'var(--text-base)',
                    lineHeight: 'var(--leading-normal)',
                    color: 'var(--color-text-secondary)',
                    margin: 'var(--space-0)',
                  }}
                >
                  Masuk ke area staff untuk mencatat cucian masuk atau buka halaman pelacakan untuk melihat pengalaman pelanggan.
                </p>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-3)' }}>
                <a
                  href="#/login"
                  className="rc-btn rc-btn-primary"
                  data-action="footer-open-staff-login"
                >
                  Masuk Dashboard Staff
                  <iconify-icon icon="lucide:arrow-right" aria-hidden="true"></iconify-icon>
                </a>
                <a
                  href="#/lacak"
                  className="rc-btn rc-btn-secondary"
                  data-action="footer-open-customer-tracker"
                >
                  Buka Halaman Lacak
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer
        data-node-id="landing.footer"
        style={{
          borderTop: '1px solid var(--color-border)',
          backgroundColor: 'var(--color-surface)',
          paddingBlock: 'var(--space-12) var(--space-8)',
        }}
      >
        <div className="rc-container">
          <div
            className="rc-footer-grid"
            style={{
              paddingBottom: 'var(--space-8)',
              borderBottom: '1px solid var(--color-border)',
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                <BrandMark />
                <span
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: 'var(--text-lg)',
                    fontWeight: 'var(--weight-semibold)',
                  }}
                >
                  Ruang Cuci
                </span>
              </div>
              <p
                style={{
                  fontSize: 'var(--text-sm)',
                  lineHeight: 'var(--leading-normal)',
                  color: 'var(--color-text-secondary)',
                  margin: 'var(--space-0)',
                  maxWidth: '38ch',
                }}
              >
                Aplikasi pencatatan cucian, pembaruan status, invoice otomatis, dan pelacakan pesanan mandiri untuk outlet laundry kiloan rumahan.
              </p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
              <div
                style={{
                  fontSize: 'var(--text-sm)',
                  fontWeight: 'var(--weight-semibold)',
                  color: 'var(--color-text)',
                  marginBottom: 'var(--space-1)',
                }}
              >
                Akses Aplikasi
              </div>
              <a href="#/dashboard" className="rc-footer-link">
                Dashboard Staff
              </a>
              <a href="#/login" className="rc-footer-link">
                Masuk Akun Staff
              </a>
              <a href="#/lacak" className="rc-footer-link">
                Lacak Pesanan Pelanggan
              </a>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
              <div
                style={{
                  fontSize: 'var(--text-sm)',
                  fontWeight: 'var(--weight-semibold)',
                  color: 'var(--color-text)',
                  marginBottom: 'var(--space-1)',
                }}
              >
                Di Halaman Ini
              </div>
              <a href="#alur-kerja" className="rc-footer-link">
                Lima Tahap Status
              </a>
              <a href="#tarif" className="rc-footer-link">
                Simulasi Hitung &amp; Invoice
              </a>
              <a href="#lacak-demo" className="rc-footer-link">
                Uji Lacak Pesanan
              </a>
              <a href="#area-staff" className="rc-footer-link">
                Fitur Outlet Rumahan
              </a>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 'var(--space-3)',
              paddingTop: 'var(--space-6)',
              fontSize: 'var(--text-xs)',
              color: 'var(--color-text-muted)',
            }}
          >
            <span>© 2026 Ruang Cuci. Dirancang untuk satu outlet laundry kiloan yang rapi.</span>
            <span>Pembayaran dicatat langsung di tempat • Halaman lacak publik hanya-baca.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
