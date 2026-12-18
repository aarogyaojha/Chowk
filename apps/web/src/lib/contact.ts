export interface ContactInquiry {
  name: string;
  businessName: string;
  phone: string;
  need: "website" | "track" | "book" | "menu" | "not_sure";
  message: string;
}

export interface ContactSubmitResult {
  ok: true;
  referenceId: string;
}

export async function submitContactInquiry(_inquiry: ContactInquiry): Promise<ContactSubmitResult> {
  // TODO: Wire to a backend inquiry endpoint or notification webhook when ready.
  await new Promise((resolve) => setTimeout(resolve, 400));
  return {
    ok: true,
    referenceId: "INQ-DEMO",
  };
}
