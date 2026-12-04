import { describe, it, expect, vi } from "vitest";

const create = vi.fn();
vi.mock("@anthropic-ai/sdk", () => ({
  default: class {
    messages = { create };
  },
}));

import { extractReceiptData } from "./extract-receipt";

describe("extractReceiptData", () => {
  it("reads the text block when a thinking block comes first", async () => {
    create.mockResolvedValue({
      content: [
        { type: "thinking", thinking: "", signature: "x" },
        {
          type: "text",
          text: '{"issue_date":"2026-11-01","partner_name":"店","currency":"JPY","original_amount":550,"original_tax_amount":50,"description":"コーヒー代","account_item_name":"会議費"}',
        },
      ],
    });

    const result = await extractReceiptData(Buffer.from("img"), "image/png");

    expect(result.amount).toBe(550);
    expect(create.mock.calls[0][0].model).toBe("claude-sonnet-5-5");
  });
});
