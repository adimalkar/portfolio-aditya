"use client";
// @flow strict
import { MAX_EMAIL_LENGTH } from "@/utils/check-email";
import { formatSendError, validateContactInput } from "@/utils/contact-validation";
import emailjs from '@emailjs/browser';
import { useRef, useState } from "react";
import { toast } from "react-toastify";

function ContactForm() {
  const [error, setError] = useState({ email: false, required: false });
  const [configError, setConfigError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const formRef = useRef(null);
  const inFlightRef = useRef(false);
  const [userInput, setUserInput] = useState({
    name: "",
    email: "",
    message: "",
  });

  const handleFieldChange = (field, value) => {
    const nextInput = { ...userInput, [field]: value };
    setUserInput(nextInput);

    const { errors } = validateContactInput(nextInput);
    setError((prev) => ({
      required: prev.required ? errors.required : false,
      email: field === "email" ? (prev.email ? errors.email : false) : prev.email,
    }));
  };

  const handleRequiredBlur = () => {
    const { errors } = validateContactInput(userInput);
    if (!errors.required) {
      setError((prev) => (prev.required ? { ...prev, required: false } : prev));
    }
  };

  const handleEmailBlur = () => {
    const { errors } = validateContactInput(userInput);
    setError((prev) => ({
      email: errors.email,
      required: prev.required ? errors.required : false,
    }));
  };

  const handleSendMail = async (e) => {
    e.preventDefault();
    if (isLoading || inFlightRef.current) return;

    const { sanitized, errors, isValid } = validateContactInput(userInput);
    setError(errors);
    if (!isValid) return;

    const serviceId = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID;
    const templateId = process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID;
    const publicKey = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY;

    if (!serviceId || !templateId || !publicKey) {
      setConfigError("Email not configured. Add SERVICE_ID, TEMPLATE_ID, and PUBLIC_KEY in Vercel env.");
      toast.error("Email not configured. Add env vars in Vercel and redeploy.");
      return;
    }
    setConfigError(null);

    try {
      inFlightRef.current = true;
      setIsLoading(true);

      await emailjs.send(
        serviceId,
        templateId,
        {
          from_name: sanitized.name,
          from_email: sanitized.email,
          message: sanitized.message,
          to_name: "Aditya Malkar",
        },
        publicKey
      );

      toast.success("Signal sent successfully!");
      setError({ email: false, required: false });
      setUserInput({
        name: "",
        email: "",
        message: "",
      });
    } catch (err) {
      const msg = formatSendError(err);
      setConfigError("Send failed. " + (msg || "Check Vercel env: PUBLIC_KEY."));
      toast.error("Failed to send. See message below.");
      console.error("EmailJS error:", err);
    } finally {
      inFlightRef.current = false;
      setIsLoading(false);
    }
  };

  const nameInvalid = error.required && !userInput.name.trim();
  const messageInvalid = error.required && !userInput.message.trim();
  const emailRequiredInvalid = error.required && !userInput.email.trim();
  const emailInvalid = error.email || emailRequiredInvalid;
  const emailDescribedBy = [
    error.email ? "contact-email-error" : "",
    emailRequiredInvalid ? "contact-required-error" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <form ref={formRef} className="signal-form rv" onSubmit={handleSendMail}>
      <label htmlFor="f-name">YOUR NAME</label>
      <input
        id="f-name"
        name="name"
        type="text"
        autoComplete="name"
        maxLength="100"
        placeholder="Cpt. Jane Doe"
        required
        aria-invalid={nameInvalid || undefined}
        aria-describedby={nameInvalid ? "contact-required-error" : undefined}
        value={userInput.name}
        onChange={(e) => handleFieldChange("name", e.target.value)}
        onBlur={handleRequiredBlur}
      />

      <label htmlFor="f-email">RETURN COORDINATES</label>
      <input
        id="f-email"
        name="email"
        type="email"
        autoComplete="email"
        maxLength={MAX_EMAIL_LENGTH}
        placeholder="you@example.com"
        required
        aria-invalid={emailInvalid || undefined}
        aria-describedby={emailDescribedBy || undefined}
        value={userInput.email}
        onChange={(e) => handleFieldChange("email", e.target.value)}
        onBlur={handleEmailBlur}
      />
      {error.email && (
        <p id="contact-email-error" className="form-note err" role="alert">
          {"// Error: invalid email format"}
        </p>
      )}

      <label htmlFor="f-msg">MESSAGE IN A BOTTLE</label>
      <textarea
        id="f-msg"
        maxLength="500"
        name="message"
        placeholder="What are we building?"
        required
        aria-invalid={messageInvalid || undefined}
        aria-describedby={messageInvalid ? "contact-required-error" : undefined}
        value={userInput.message}
        onChange={(e) => handleFieldChange("message", e.target.value)}
        onBlur={handleRequiredBlur}
      />

      {configError && <p className="form-note warn" role="alert">{configError}</p>}
      {error.required && (
        <p id="contact-required-error" className="form-note err" role="alert">
          {"// Error: all fields are required"}
        </p>
      )}

      <button className="btn btn-primary" type="submit" disabled={isLoading}>
        {isLoading ? "SENDING…" : "LAUNCH THE BOTTLE →"}
      </button>
    </form>
  );
}

export default ContactForm;
