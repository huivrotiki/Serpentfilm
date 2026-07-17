# Comprehensive Web Design Best Practices & Reference Guide

> Generated from NotebookLM · Claude Code: Полное руководство и лучшие практики

---

## 1. Core Design Principles

- **Avoid Generic Aesthetics ("AI Slop"):** Steer clear of overused patterns — excessive centered layouts, default purple gradients, uniform rounded corners, and over-reliance on the Inter font.
- **Intentional Variance:** Deliberately tune design variance, visual density, and motion intensity to create a distinct, non-generic character.
- **Edge Cases First:** Always design for empty states before finalizing the core UI (e.g. dashed borders for image placeholders when data is missing).

---

## 2. Color Theory & Typography

- **Exact Values over Vagueness:** Use exact HEX codes (e.g. `#2563EB`) — never vague descriptions like "kinda blue".
- **Strict Typography Tokens:** Define typography with precise values: `font-size: 24px`, `line-height: 32px`, `font-weight: 600`.
- **Typography Identity:** Move away from ubiquitous default fonts to give your product a unique and memorable visual identity.

---

## 3. Layout & Responsive Design

- **Mathematical Spacing:** Use exact spacing tokens — e.g. `16px` standard padding or `48px` CSS Grid gaps for spacious, breathable layouts.
- **Responsive Foundations:** Build mobile responsiveness in from the start. Test breakpoints to ensure content is never cut off.
- **Avoid Centering Everything:** Make bold layout decisions rather than defaulting to centered alignments for all content.

---

## 4. Interactive States & UX Motion

- **Interactive Feedback:** Define hover, active, and disabled states explicitly — e.g. a "lift + shadow" transform effect on card hover.
- **Intentional Motion:** Implement smooth scrolling and carefully tuned motion intensity to make the experience feel premium and deliberate.

---

## 5. Accessibility (a11y) & Usability

- **Standard Compliance:** Follow Apple HIG, Material Design 3, and WCAG 2.2.
- **Color Contrast:** Verify all UI color choices meet WCAG contrast requirements.
- **Screen Reader Support:** Always include descriptive `alt` text for images.
- **Descriptive Links:** Use clear, descriptive link text so assistive technology users understand every action.
- **Functional UX:** Ensure proper state management, functional form submissions, and clear navigation behaviors.

---

## 6. Implementation & Visual QA

- **Pixel-Perfect Fidelity:** Extract exact design tokens (colors, typography, spacing) directly from design files (Figma) — never guess.
- **Visual Verification Workflow:** Compare the deployed interface side-by-side with original mocks. Use browser DevTools to measure spacing, colors, and typography against specifications.

---

## Quick Reference Tokens

| Property | Example Value |
|---|---|
| Primary color | `#2563EB` |
| Standard padding | `16px` |
| Grid gap (spacious) | `48px` |
| Heading typography | `font-size: 24px / line-height: 32px / font-weight: 600` |
| Hover effect | `transform: translateY(-2px); box-shadow: 0 4px 12px rgba(0,0,0,0.15)` |
