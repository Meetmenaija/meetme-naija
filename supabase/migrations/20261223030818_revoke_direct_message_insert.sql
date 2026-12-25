/*
# Enforce coin-gated sending (remove direct message inserts)

1. Security changes
- Direct INSERT on `messages` is revoked from authenticated. All outgoing messages must
  now go through the `send_chat_message` function, which enforces the free-tier counter
  (first 5 messages) and the 10-coin-per-message cost server-side.
- Reading messages (SELECT) is unchanged: members still see their own conversations, and
  realtime chat keeps working.

2. Notes
- No schema or data changes.
*/

REVOKE INSERT ON messages FROM authenticated;
