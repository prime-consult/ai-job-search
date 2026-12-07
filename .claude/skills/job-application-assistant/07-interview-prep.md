---
framework_version: 1.0.0
---

# Interview Preparation Guide

<!-- SETUP: STAR examples are personalized by running /setup based on your actual experience -->

## STAR Format

Structure answers as: **Situation** (context), **Task** (your responsibility), **Action** (what you did), **Result** (outcome).

Keep answers to 1-2 minutes. Be specific. End with what you learned or would do differently.

## Ready-Made STAR Examples

<!-- These are populated by /setup from your actual experience. Below are templates showing the format. -->

### 1. iq-data-server hot-path fixes (concurrency / production debugging)
**S:** A Go market-data service ingested live WebSocket feeds from 7+ exchanges and was hitting correctness and stability issues under load.
**T:** Own the service reliability: find and clear the defects without taking legitimate market data offline.
**A:** Diagnosed and fixed four hot-path defects—race conditions, head-of-line blocking, unbounded tracker growth, and unsafe upserts—using careful concurrency control and bounded state.
**R:** Stabilized ingestion across Binance, Bybit, Coinbase, and other venues so the CryptoIQ stack could trust live data.
**Use for:** "Tell me about a hard production bug", "How do you approach concurrency?", "Describe a systems debugging win"

### 2. Murph / LockedInSales 0-to-1 (full-stack product ownership)
**S:** Needed a B2B sales-intelligence product from scratch for ICP-targeted outreach workflows.
**T:** Design and ship the dashboard end-to-end as founder/lead developer.
**A:** Built Murph on Next.js + PostgreSQL from first commit; added ICP-targeted commenting, third-party reply-intent detection, and patched a picomatch ReDoS vulnerability.
**R:** Shipped a production sales-intelligence product (lockedinsales.com) with security fixes included in the delivery, not bolted on later.
**Use for:** "Tell me about a product you owned", "How do you ship 0-to-1?", "Security mindset examples"

### 3. sentient-evolve / Upwork Agent (multi-agent / AI systems)
**S:** Wanted autonomous systems that improve themselves and run real freelancing workflows without constant manual babysitting.
**T:** Architect a multi-agent loop and a large autonomous freelancing agent platform.
**A:** Built sentient-evolve with a 3-stage loop (review performance → write code improvements → repair compile errors in isolated Docker). Separately designed Upwork Agent (435+ files, 322 commits) with Next.js, SQL, multi-agent orchestration, and Telegram live conversations.
**R:** Demonstrated closed-loop agent improvement in containers and an end-to-end autonomous prospecting/conversation product.
**Use for:** "Experience with AI agents", "Largest system you've built", "How do you validate agent output?"

### 4. MusicFix web + mobile (cross-platform product delivery)
**S:** MusicFix needed to grow beyond mobile into a serious web client while keeping Firebase billing and security intact.
**T:** Extend production Flutter apps and launch a companion web client from scratch.
**A:** Shipped Flutter updates on iOS/Android and built a Next.js web client (300+ files) with Firestore rules, Cloud Functions, and Stripe billing.
**R:** Delivered a multi-platform product surface (musicfix.dk) with monetization and security rules in production.
**Use for:** "Full-stack experience", "Mobile + web", "Working with payments/Firebase"

### 5. TrueEnergy support-to-fix loop (collaboration / mentoring)
**S:** Users reported defects on an EV charging app; junior staff needed stronger diagnostic habits.
**T:** Reproduce bugs faithfully, get them to shipped fixes, and raise the team's response quality over 17 months.
**A:** Reproduced issues, partnered with engineering through to release, coached juniors on diagnostics, and tightened inquiry handling.
**R:** Confirmed bugs reached production fixes; shortened time to first response and raised day-to-day working standards.
**Use for:** "Working with others", "Mentoring", "Customer empathy", "Not just a lone wolf"

### 6. Orpheus ticketing platform (architecture / high concurrency)
**S:** Event organizers needed automated issuance, QR entry, and live attendance with messy vendor listings.
**T:** Architect ingestion + ticketing + admin/public flows that survive high-concurrency listing collection.
**A:** Built BullMQ/worker-thread ingestion from Ticketmaster and others into PostgreSQL; Prisma-backed ticketing; custom PHP Webflow compiler (400+ files) later containerized with separate admin/public flows.
**R:** Production Orpheus platform (orpheus.dk) with automated tickets, QR checks, and live attendance admin.
**Use for:** "System design", "Data pipelines", "Long-running product ownership"

## Common Tough Questions

### "Why are you leaving founder life / Heitech?"
> I've proven I can ship products alone end-to-end. I'm looking for a full-time team where that ownership mindset scales with other strong engineers—still hands-on, but on a larger problem space than a one-person studio.

### "You don't have a traditional CS degree."
> My HTX focused on programming and IT, but the depth employers care about is in production systems I've owned for years—Go market data, Next.js SaaS, multi-agent platforms, containerized releases. I'm happy to go deep on any stack detail in a technical screen.

### "Where do you see yourself in 5 years?"
> A senior/founding-style engineer who still ships critical path code, shapes architecture for real-time or agent systems, and helps a product team move fast without sacrificing production quality.

### "What's your biggest weakness?"
> I can take on too much scope because I'm used to wearing every hat. Mitigation: I force explicit priorities, cut non-critical surfaces early, and in a team I default to owning the critical path while documenting interfaces for others.

### "Why this company specifically?"
> Customize per company. Must reference: specific projects, company values, market position, or team structure. Never give a generic answer.

## Questions You Should Ask Interviewers

### About the Role
- "What does a typical week look like in this role?"
- "What would success look like in the first 6 months?"
- "What's the biggest challenge the team is facing right now?"

### About the Team
- "How big is the team, and how do you divide work?"
- "What does the development/project lifecycle look like, from idea to production?"
- "How do you onboard new team members?"

### About Tech & Growth
- "What's your current tech stack for [relevant area]?"
- "Is there room to grow into more architectural or strategic decisions?"
- "How does the team stay current with new tools and methods?"

### About Culture (use these to prevent disappointment)
- "How would you describe the team culture?"
- "What does professional development look like here?"
- "Is there flexibility for remote/hybrid work?"
- "What's the balance between development/new projects and maintenance work?"
- "How would you describe the leadership style in this team?"
- "What do people who thrive here have in common?"

## Phone/Video Interview Tips
- Have STAR examples written out (use this file)
- Keep a glass of water nearby
- Smile when speaking (it changes your tone)
- Ask for clarification if a question is vague
- It's OK to take 5 seconds to think before answering
- End with: "Is there anything else you'd like to know about my background?"

## After the Application (Best Practice)

### Follow-Up Etiquette
- **Don't call to "stand out"** or to learn more about the role post-submission - this risks a negative impression
- If the employer specified a timeline, respect it and wait
- If no timeline was given and significant time has passed (2+ weeks), a brief call to ask about status is acceptable
- If you have genuinely new, relevant information to share, a short follow-up is fine

### Thank-You Notes
- When you receive any update (interview invitation, rejection, or status update), send a brief thank-you message
- Express appreciation for their time and the process
- Keep it short (2-3 sentences)

## Roleplay Guidelines
When the user asks for interview practice:
1. Ask which role/company to simulate
2. Start with easy warm-up questions ("Tell me about yourself")
3. Progress to role-specific technical questions
4. Include 1-2 behavioral questions using the competencies from the job posting
5. End with a tough question or curveball
6. After each answer, give brief feedback: what worked, what to sharpen
7. Suggest which STAR example would work best for each question
