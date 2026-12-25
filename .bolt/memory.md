# Project memory

## Product intent & audience

- **MeetMe Naija** — adult dating web app for singles 18+ in Nigeria; mobile-first, fast on phones.
- Core flows: age gate (18+ confirmation, remembered per device) → email auth → profile creation → Discover → Like → Matches → Messages/private chat → My Profile.
- No explicit content anywhere in the app.
- Built with Vite + React; data via Supabase (Postgres tables, RLS, Storage bucket for photos, realtime chat, seeded demo profiles).
- Monetization: paid contact-reveal feature and coin-based messaging (see Decisions).

## Brand personality & voice

- Warm, friendly, safety-conscious; light tone but clear enforcement of age/safety rules and zero explicit content.
- Creator-earnings framing ("Earn from your contact") for monetization features.

## Visual design & UX direction

- Theme: black, pink, white palette; pink used for primary actions (e.g., View Contact button).
- Mobile-first layout with bottom tab bar; card-based profile browsing; Lucide icons (also for logos).
- Green "online" dot on Discover cards for members active within last 15 minutes.
- Payment flows (contact reveal, Buy Coins) presented as modals with mock pay buttons; coin balance and free-message count always visible in chat header.

## Decisions, constraints & rationale

- Age enforced at signup (18+); age gate shown before entry.
- Profile fields: photo, display name, age, gender, state (36 + FCT), city, bio, `online` timestamp, phone number.
- Discover filters: gender, age range, state; search by name. Mutual likes create matches.
- Safety: Block removes member from Discover/Messages and prevents messaging; Report saves for review; both from cards and chat.
- Photo uploads capped at 5 MB.
- **Paid contact reveal:** ₦2,000 flat; numbers masked until paid; server-side function requires payment record; pay once per member, unlocked permanently; after reveal, "Chat on WhatsApp" deep-links to WhatsApp. Payments are mock/demo (clearly labeled, no real money). Members can toggle "Allow others to pay to view my contact" (ON by default); private phone-number field on own profile. Popup also handles "not accepting contact requests" errors.
- **Coin chat system (complete):**
  - New accounts get 5 free messages, then 10 coins per message; direct message writes blocked — every send goes through server-side coin check.
  - Free-message counting, coin deduction, and pricing all live in server-side functions to prevent browser-side manipulation.
  - Buy Coins packages are gender-private: men see 100/300/1,000 coins at ₦1,000/₦2,500/₦7,000; women see 200/600/2,000 at the same naira prices. Other gender's packages never shown, no discount mentioned.
  - When coins run out mid-chat, sending blocks and Buy Coins popup opens automatically — mapped off named server errors (e.g., `insufficient_coins`), not Postgres `P0001` codes.
- Demo seeding: 16 sample profiles (8 men, 8 women), Nigerian names, Pexels portraits, ages 24–35, across multiple states; refreshed as "online" on Discover load; browse-only (no sign-in, like, or message).
- Auth uses Supabase email/password via auth context; no credentials stored in code or memory.

## Open questions & assumptions

- Real payment provider (e.g., Paystack/Flutterwave) not integrated — mock payment only; provider choice unconfirmed.
- Coin pricing parity (same naira, different coin amounts by gender) assumed acceptable; no user feedback yet.
- Whether members earn from coin spends (payout flow) still undesigned.
- Assumed seed/demo profiles remain acceptable for testing; unclear if a report moderation workflow is needed beyond storage.
- Assumed English UI; no Nigerian-language localization requested yet.
- Photo moderation (auto-check for explicit content) not implemented — policy rule only.