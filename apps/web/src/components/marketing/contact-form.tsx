"use client";

import { useState, type FormEvent } from "react";
import { SITE } from "../../content/site";
import { submitContactInquiry, type ContactInquiry } from "../../lib/contact";
import { Button } from "../ui/button";
import { Card } from "../ui/card";
import { Input } from "../ui/input";
import { Select } from "../ui/select";
import { Textarea } from "../ui/textarea";

type FieldErrors = Partial<Record<keyof ContactInquiry, string>>;

export function ContactForm() {
  const { contactPage } = SITE;

  const [name, setName] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [phone, setPhone] = useState("");
  const [need, setNeed] = useState<ContactInquiry["need"]>("website");
  const [message, setMessage] = useState("");

  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const validate = (): FieldErrors => {
    const next: FieldErrors = {};
    if (!name.trim()) next.name = "Please enter your name.";
    if (!businessName.trim()) next.businessName = "Please enter your business name.";
    if (!phone.trim() || phone.trim().length < 7) {
      next.phone = "Please enter a valid phone or WhatsApp number.";
    }
    if (!message.trim()) next.message = "Please tell us briefly what you need.";
    return next;
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      await submitContactInquiry({
        name: name.trim(),
        businessName: businessName.trim(),
        phone: phone.trim(),
        need,
        message: message.trim(),
      });
      setSubmitted(true);
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <Card className="p-7" role="status" aria-live="polite">
        <p className="text-sm font-medium text-primary-text">{contactPage.eyebrow}</p>
        <h2 className="mt-2 font-heading text-[24px] font-semibold leading-[1.2] text-foreground">
          {contactPage.formSuccessTitle}
        </h2>
        <p className="mt-3 text-base leading-[1.6] text-muted-foreground">
          {contactPage.formSuccessBody}
        </p>
        <div className="mt-6">
          <Button
            variant="secondary"
            onClick={() => {
              setSubmitted(false);
              setMessage("");
              setErrors({});
            }}
          >
            Send another message
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-7">
      <h2 className="font-heading text-[24px] font-semibold leading-[1.2] text-foreground">
        {contactPage.formTitle}
      </h2>
      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
        <Input
          label="Your name"
          name="name"
          autoComplete="name"
          placeholder="Sita Sharma"
          value={name}
          onChange={(e) => setName(e.target.value)}
          error={errors.name}
          required
        />

        <Input
          label="Business name"
          name="businessName"
          autoComplete="organization"
          placeholder="Sharma Auto Care"
          value={businessName}
          onChange={(e) => setBusinessName(e.target.value)}
          error={errors.businessName}
          required
        />

        <Input
          label="Phone or WhatsApp"
          name="phone"
          type="tel"
          autoComplete="tel"
          placeholder="98XXXXXXXX"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          error={errors.phone}
          required
        />

        <Select
          label="What do you need?"
          name="need"
          value={need}
          onChange={(e) => setNeed(e.target.value as ContactInquiry["need"])}
          options={contactPage.needOptions.map((opt) => ({
            value: opt.value,
            label: opt.label,
          }))}
        />

        <Textarea
          label="Message"
          name="message"
          rows={4}
          placeholder="Tell us about your business and what you want to set up."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          error={errors.message}
          required
        />

        <Button type="submit" disabled={submitting} className="w-full sm:w-auto">
          {submitting ? "Sending..." : "Send message"}
        </Button>
      </form>
    </Card>
  );
}
