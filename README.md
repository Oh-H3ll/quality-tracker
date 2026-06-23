# AuditLog Pro - React Compliance & Quality Dashboard Kit

AuditLog Pro is a premium, production-ready frontend boilerplate built for developers, startup founders, and operations engineers who need to deploy high-fidelity quality management systems (QMS), deviation logs, or audit-trail interfaces quickly. 

## 🚀 Key Architectural Features
* **Modern Tech Stack:** React 18+, TypeScript, Vite, and Tailwind CSS compatibility.
* **Client-Side Analytics:** High-performance, responsive data visualizations using Recharts (Risk Density Ring Charts & Status Bar Charts).
* **Deterministic Lifecycle Engine:** A built-in finite state loop mapping issue lifecycles smoothly (`Open` -> `Resolved` -> `Closed`).
* **Zero-Server Compliance Exporters:** Automated, high-performance local data compilation engines:
  * **CSV Engine:** Client-side binary streaming (`data:text/csv`) mapping current matrix filters.
  * **PDF Engine:** Functional integration of `jsPDF` and `jspdf-autotable` for generating beautifully styled compliance documents locally.
* **Security Guard:** Simulated client-side session authentication layout gateway.

## 📦 Project Structure
* `src/IssuesPage.tsx` - The core unified engine containing analytics, filters, and matrices.
* `src/main.tsx` & `src/App.tsx` - Global mounting layers.

## ⚙️ Quick Start
1. Clone the repository.
2. Install dependencies: `npm install jspdf jspdf-autotable recharts`
3. Spin up the dev server: `npm run dev`
