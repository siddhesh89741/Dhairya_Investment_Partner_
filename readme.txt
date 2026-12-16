FIRST INVEST COPILOT
Paytm Build for India — AI Hackathon
Theme: Investment & Wealth

Tagline:
Turning FD & gold savers into confident first-time investors — with AI that speaks their language.


============================================================
1. WHAT IS THIS?
============================================================

First Invest Copilot is a working dark-theme fintech prototype that helps
a first-time Indian investor go from:

"I'm scared of markets"

to:

"I made my first Rs.100 investment"

— in their own language, at their own pace.

It is not a chatbot. It is a decision engine with 4 AI modules:

1. Investable Surplus Estimator
   Input: Wallet / UPI cash-flow
   Output: Safe monthly amount (Rs.)

2. Risk Comfort Scorer
   Input: Spending, savings, behaviour answers
   Output: Conservative -> Balanced

3. Entry Product Recommender
   Input: Risk + language + goal
   Output: First product recommendation in local language

4. Nudge Engine
   Input: Milestone + timing signals
   Output: Personalised message at the right moment


============================================================
2. FEATURES
============================================================

CORE AI JOURNEY — 4 STEPS
-------------------------
Step 1 — Connect Paytm & UPI
  Consent-first, no forms, simulated UPI cash-flow preview.

Step 2 — AI Cash-Flow & Risk
  Income/expense sliders + behavioural risk quiz.

Step 3 — AI Explains Clearly
  Personalised rupee nudge + chat chips.

Step 4 — First Micro-SIP & 30-Day Review
  Rs.100 / Rs.250 / Rs.500 ticket + SIP projection + goal planner.


VOICE AI ASSISTANT
------------------
- Floating "Ask AI" button at bottom-right.
- Speak -> AI listens -> AI replies in text AND voice.
- Continuous listening mode ("Auto" toggle).
- Quick command chips.
- Type-to-talk fallback.
- Understands English and Hindi voice commands.


PAYTM-STYLE UPI PIN PAYMENT
---------------------------
- Confirm -> 6-digit PIN pad -> Processing -> Success.
- Correct PIN check with shake animation on wrong entry.
- Success chime + voice announcement.
- Demo PIN: 123456


MUTUAL FUND LIBRARY
-------------------
- 18 curated funds across 9 categories:
  Index, Large Cap, Mid Cap, Small Cap, Flexi Cap, ELSS,
  Debt, Hybrid, Gold.
- Filter by category and risk level.
- Sort by 1Y / 3Y / 5Y return, rating, min SIP.
- Fund detail modal with simulated NAV chart.
- Invest directly from the card.


LIVE MARKET
-----------
- Live NIFTY 50 simulated chart (line + moving average).
- Live ticker bar with changing NAVs.
- Watchlist with real-time up/down colours.
- "Read Market Update" voice button.


PORTFOLIO
---------
- Live P&L calculation.
- Portfolio allocation doughnut chart.
- Holdings list with per-fund P&L.
- Transaction history.
- Persists in localStorage (survives refresh).


CHARTS (Chart.js)
-----------------
- Cash-flow bar chart
- Expense category doughnut
- Risk profile radar
- Suggested allocation doughnut
- SIP growth projection line
- Fund NAV line chart
- Portfolio allocation doughnut
- A/B pilot proof bar chart


OTHER FUNCTIONAL TOOLS
----------------------
- Goal Planner — required monthly SIP for any target.
- SIP projection sliders — amount, return %, years.
- Language switch — English / Hindi (no Hinglish).
- Reset Demo button (clears localStorage).
- Toast notifications.
- Speech synthesis for AI nudge, market update, payment success.


============================================================
3. TECH STACK
============================================================

Markup          : HTML5
Styling         : Plain CSS (dark theme, CSS variables)
Logic           : Vanilla JavaScript (no framework)
Charts          : Chart.js v4 (CDN)
Voice output    : Web Speech API — SpeechSynthesis
Voice input     : Web Speech API — SpeechRecognition
Sound effects   : Web Audio API (success chime)
Storage         : localStorage (portfolio, transactions, language)

No build tools. No npm. No backend. Pure static files.


============================================================
4. FILE STRUCTURE
============================================================

first-invest-copilot/
  index.html      <- main page
  style.css       <- all styles (dark theme)
  script.js       <- all logic, charts, voice, payment
  README.txt      <- this file


============================================================
5. HOW TO RUN
============================================================

OPTION A — JUST DOUBLE-CLICK (FASTEST)
-------------------------------------
1. Create a folder named: first-invest-copilot
2. Save index.html, style.css, script.js inside it.
3. Double-click index.html.
4. Browser opens automatically.
5. Keep internet ON (Chart.js CDN + voice).

OPTION B — USING VS CODE (RECOMMENDED FOR VOICE)
------------------------------------------------
1. Open VS Code.
2. File -> Open Folder -> first-invest-copilot
3. Install "Live Server" extension by Ritwick Dey.
4. Right-click index.html -> "Open with Live Server".
5. Opens at http://127.0.0.1:5500

IMPORTANT:
Voice recognition needs a secure context.
It works on localhost / 127.0.0.1 or HTTPS.
It will NOT work on file:// in most browsers.
Use Option B if you want microphone features.

RECOMMENDED BROWSER:
Chrome or Edge (best for voice).
Firefox: voice input may not work.
Safari: partial support.


============================================================
6. HOW TO USE THE APP
============================================================

TAB 1 — AI JOURNEY
------------------
1. Click "Analyze with AI Copilot".
2. Adjust income / spend sliders.
3. Answer 3 risk questions.
4. Click "Run AI Surplus & Risk Engine".
5. Read personalised nudge.
6. Click chips to ask questions.
7. Click "Start Rs.100 Micro-SIP".
8. Pick ticket size.
9. Confirm -> Paytm UPI PIN sheet opens.
10. Enter 123456 -> success.

TAB 2 — FUND LIBRARY
--------------------
1. Filter by category / risk / sort.
2. Click "View Chart" -> modal with 24-month simulated NAV.
3. Click "Invest" -> enter amount -> Paytm UPI PIN -> done.

TAB 3 — LIVE MARKET
-------------------
- Auto-starts a live NIFTY 50 simulated chart.
- Watchlist updates every 2 seconds.
- Click "Read Market Update" to hear it.

TAB 4 — MY PORTFOLIO
--------------------
- Shows total invested, current value, live P&L.
- Allocation doughnut + holdings + transaction history.

VOICE ASSISTANT
---------------
1. Click floating "Ask AI" button (bottom-right).
2. Click "Tap to talk" (mic).
3. Say a command.
4. AI replies in text AND voice.
5. Or type in the input box and hit Send.


============================================================
7. VOICE COMMANDS REFERENCE
============================================================

Say this (English)          / Hindi              / What happens
-----------------------------------------------------------------
hello / hi                  / Namaste            / Greeting
what is my surplus          / Meri bachat        / Says safe monthly amount
what is my risk             / Mera jokhim        / Says risk score
show market                 / Bazaar dikhao      / Opens Live Market + reads index
my portfolio                / Portfolio          / Opens Portfolio + total invested
recommend a fund            / Fund sujhao        / Suggests low-risk fund + opens library
invest 500                  / Rs.500 invest karo / Sets SIP to Rs.500, opens Step 4
next step / step 3          / Agla kadam         / Navigates to that step
open fund library           / Fund library       / Opens Fund Library tab
how is it better than FD    / FD se behtar       / Explains FD vs micro-SIP
why 100                     / Rs.100 kyun        / Explains small-ticket entry
inflation                   / Mahangai           / Explains inflation impact
withdraw                    / Nikal              / Explains redemption rules
tax                         / Tax                / Explains tax (educational only)
switch to hindi             / Hindi              / Changes language to Hindi
switch to english           / English            / Changes language to English
help                        / help               / Lists commands
stop                        / Chup               / Stops voice


============================================================
8. PAYMENT DEMO FLOW
============================================================

Confirm -> PIN pad -> Processing -> Success
   ^                      |
   |                      v
   +--- Back -- Cancel    chime + voice

DEMO PIN: 123456

- Wrong PIN -> PIN dots shake + "Incorrect UPI PIN" toast.
- Correct PIN -> 1.4s processing -> green tick + sound + voice.
- On success -> portfolio updates + transaction history adds entry.
- Keyboard works: type digits, Backspace to delete, Enter to submit.

NOTE:
This is a demo only.
No real money is debited.
No real UPI call is made.


============================================================
9. DATA PERSISTENCE
============================================================

localStorage keys:

fi_lang        -> Current language: english / hindi
fi_portfolio   -> Array of investments
fi_txhistory   -> Array of transactions

To wipe everything:
Click "Reset Demo" in the top navbar.


============================================================
10. SEBI & COMPLIANCE DISCLAIMERS
============================================================

The prototype follows these rules visibly:

- No guaranteed returns — AI never promises profits.
- No stock tips — only diversified, goal-based guidance.
- SEBI-compliant framing — disclaimers on every recommendation.
- Educational only — "guidance", not "advice".
- Consent-first — wallet/UPI link is opt-in.
- Emergency buffer protected — 3-month FD/savings kept untouched.

Every recommendation screen shows:
"Market-linked investments are subject to market risks.
AI never promises profits or gives stock tips."


============================================================
11. KNOWN LIMITATIONS
============================================================

- Voice input needs Chrome/Edge + localhost/HTTPS.
  Reason: browser security rule for SpeechRecognition.

- Voice output depends on OS voices.
  Uses SpeechSynthesis; quality varies by device.

- Market data is simulated.
  No real broker/AMFI API connected.

- NAV changes are random.
  Demo purpose only.

- Payment is a mock.
  No real Paytm/UPI integration.

- No backend.
  Static files only — suitable for hackathon demo.

- Chart.js CDN needed.
  Internet required on first load.

- file:// may block microphone.
  Use Live Server (Option B).


============================================================
12. TROUBLESHOOTING
============================================================

"Chart is not defined" / charts not showing
-------------------------------------------
- Check internet connection.
- Chart.js loads from CDN.
- Open browser Console (F12) and refresh.
- Make sure chart.js script is BEFORE script.js.

Mic not working
---------------
- Use Chrome/Edge.
- Open via Live Server: http://127.0.0.1:5500
- Do not use file://
- Allow microphone permission when browser asks.
- Check OS microphone permission.

Voice output silent
-------------------
- Increase system volume.
- Some browsers need one user click before audio plays.
  Click anywhere first.
- Check speechSynthesis support.

Language not changing
---------------------
- Hard refresh: Ctrl + Shift + R
- Or click Reset Demo and reload.

Portfolio not saving
--------------------
- Private/incognito mode may block localStorage.
- Use normal browser window.

Payment PIN not accepting
-------------------------
- Must be exactly 123456 (6 digits).
- Use on-screen keypad or keyboard digits.


============================================================
13. HACKATHON CONTEXT
============================================================

Event                : Paytm Build for India — AI Hackathon
Theme                : Investment & Wealth
Target user          : Paytm wallet/UPI users who never invested in
                       market-linked products
Pilot plan           : 5,000–10,000 users, 45 days, A/B test
Kill / prove metric  : First-time SIP activation rate
                       (AI-guided vs standard onboarding)
Supporting metrics   : 30-day retention
                       Avg first investment
                       Chat -> investment conversion
Why Paytm            : Distribution + transaction data +
                       Paytm Money SEBI route +
                       existing micro-SIP infrastructure

Core insight:
"The AI handles Steps 2 through 4 entirely.
Remove the AI — and the product collapses into
a generic onboarding page."


============================================================
14. FUTURE ROADMAP
============================================================

If this were production:

- Connect real Paytm Money APIs for live NAV and order placement.
- Real UPI Autopay mandate flow.
- AMFI / SEBI-registered data feed for real returns.
- Bhashini / Google STT for better Indic voice input.
- More languages: Marathi, Tamil, Telugu, Bengali, Kannada.
- Real risk profiling based on actual transaction history.
- Push notifications for 30-day nudge.
- Goal-based auto-allocation.
- Portfolio rebalancing suggestions (educational).


============================================================
15. CREDITS
============================================================

Built as a hackathon prototype.
Team: [Team Name]
Event: Paytm Build for India — AI Hackathon
Year: 2025


============================================================
16. QUICK DEMO SCRIPT FOR JUDGES — 2 MINUTES
============================================================

1. Open app -> show dark UI + live ticker.

2. AI Journey -> click Analyze -> adjust sliders ->
   Run AI Engine.

3. Show AI nudge:
   "You can safely invest Rs.1,200 every month.
    Start with just Rs.100?"

4. Click Ask AI -> say "invest 500" ->
   AI replies + jumps to Step 4.

5. Click Confirm Micro-SIP -> Paytm sheet ->
   Proceed to Pay -> enter 123456 ->
   success chime + voice.

6. Go to Fund Library -> filter Low Risk ->
   View Chart -> Invest.

7. Go to Live Market -> show moving chart + Watchlist.

8. Go to My Portfolio -> show live P&L +
   allocation doughnut + transactions.

9. Switch language to Hindi ->
   show full UI + voice flip.

10. Mention compliance + pilot A/B proof on right sidebar.

Done.


============================================================
END OF README
============================================================