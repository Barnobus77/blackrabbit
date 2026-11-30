---
name: chatforge-concept
description: "What ChatForge is, which model it runs on, and the Gemma substitution the owner approved"
metadata:
  node_type: memory
  type: project
  originSessionId: 4b699301-79ca-4c48-97c5-f2420c57d47c
  modified: 2026-11-30T11:40:12.066Z
---

ChatForge is an open-source-style AI chatbot app meant to be sold: the user builds custom bots (name, temperament, brief), each bot writes its own opening line, and conversations stream from the backend. The owner's original request was to build it on Google's Gemma; Gemma is not among Newly AI's models, and the owner chose **GPT-5.6 Luna** (model id `chat`) instead.

**Why:** the model choice was the owner's, not a technical default — don't silently swap it later or re-litigate Gemma.

**How to apply:** keep `model: 'chat'` in `backend/api-service/src/routes/chat.ts` unless the owner asks to change models. Newly AI calls spend the owner's shared Newly credits; AI calls currently fail with `insufficient_balance` until credits are topped up.
