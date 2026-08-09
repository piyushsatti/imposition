// src/apps/mail/data.ts: pure logic, no DOM/jsdom needed. Mirrors
// src/apps/mail/data.ts under tests/unit (Test File Layout convention).

import { describe, expect, it } from "vitest";
import {
  DEFAULT_MAIL_MESSAGE_ID,
  MAIL_MESSAGES,
  findMailMessage,
  inboxCardPropsFor,
  messageViewPropsFor,
} from "../../../../src/apps/mail/data";

describe("mail app demo data: total, well-formed", () => {
  it("declares at least one message", () => {
    expect(MAIL_MESSAGES.length).toBeGreaterThan(0);
  });

  it("every message has a unique id", () => {
    const ids = MAIL_MESSAGES.map((m) => m.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("DEFAULT_MAIL_MESSAGE_ID matches the first declared message", () => {
    expect(DEFAULT_MAIL_MESSAGE_ID).toBe(MAIL_MESSAGES[0]?.id);
  });
});

describe("findMailMessage: total, never throws", () => {
  it("finds a message by its real id", () => {
    const found = findMailMessage("m2");
    expect(found.id).toBe("m2");
  });

  it("falls back to the first message for an id that does not exist", () => {
    const found = findMailMessage("does-not-exist");
    expect(found.id).toBe(DEFAULT_MAIL_MESSAGE_ID);
  });
});

describe("inboxCardPropsFor / messageViewPropsFor: field mapping", () => {
  it("both projections carry the same subject/sender/timestamp as the source message", () => {
    const message = MAIL_MESSAGES[0];
    if (!message) throw new Error("test fixture bug: MAIL_MESSAGES must be non-empty");

    const inboxProps = inboxCardPropsFor(message);
    const messageProps = messageViewPropsFor(message);

    expect(inboxProps.subject).toBe(message.subject);
    expect(inboxProps.sender).toBe(message.sender);
    expect(inboxProps.timestamp).toBe(message.timestamp);
    expect(messageProps.subject).toBe(message.subject);
    expect(messageProps.sender).toBe(message.sender);
    expect(messageProps.timestamp).toBe(message.timestamp);
    expect(messageProps.recipient).toBe(message.recipient);
    expect(messageProps.body).toBe(message.body);
  });
});
