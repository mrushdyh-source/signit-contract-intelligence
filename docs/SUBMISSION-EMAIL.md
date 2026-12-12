**Subject:** Signit AI PM Assignment — Live prototype + 2 sample contracts for testing

**Attachments:** `Signit-AI-PM-Assignment-v4.pdf`, `Thamd-Insurance-Managed-Cloud-Agreement.pdf`, `Arid-DataCenters-Hosting-Agreement.pdf` (the two samples are in `app/public/samples/`)

---

Hi [Name],

Here is my submission for the Signit AI PM assignment: post-signature contract intelligence that turns signed contracts into one connected set of commitments, with an owner for every risk it finds.

- Live prototype: https://signit-contract-intelligence.vercel.app
- Code: https://github.com/mrushdyh-source/signit-contract-intelligence
- Product document (5 pages): attached

**Try it in 60 seconds**

1. Press "Launch Live Workspace" and sign in as Noura (Legal).
2. Open Dependencies & Risk, then Import Contract, then "Upload your own PDF".
3. Choose the two attached sample contracts from your computer, together or one after the other, and press "Upload and analyze": Thamd (a customer contract) and Arid (the hosting vendor behind it). They name each other. The window closes, you keep working, and a small card reports when the system has read and connected them. It finds four gaps between them, including SAR 3.0M promised to the customer but backed by the vendor only up to SAR 1.0M, and a 90-day Arabic notice period against a 60-day English one.

You can also upload any text PDF up to 3 MB.

**How I built the AI**

I followed the Stanford CS329Z method: evals first, workflow before agent, harness written from scratch. Models only read and extract. Plain, tested code computes every date, SAR amount and gap. A live evaluation runs the real models on nine tasks with known answers; all nine passed on 12 December, including both sample PDFs, checked field by field against the numbers printed in the PDFs (9 and 11 fields). 28 unit tests and 9 browser tests pass.

**What is simulated**

The 16-contract portfolio is invented, role sign-in is a demo, and workspace state lives in the browser. The two sample contracts are one-page fictional documents. The app runs on free-tier models, so an upload can occasionally fail; when it does, the product adds nothing rather than guess.

Thank you for your time,
[Your name]
