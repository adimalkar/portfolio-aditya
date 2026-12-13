"use client";
// @flow strict
import { validateContactInput } from "@/utils/contact-validation";
import emailjs from '@emailjs/browser';
import { useRef, useState } from "react";
import { toast } from "react-toastify";

function ContactForm() {
  const [error, setError] = useState({ email: false, required: false });
  const [configError, setConfigError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const formRef = useRef(null);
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
    if (isLoading) return;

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
      const msg = (err?.text || err?.message || String(err)).slice(0, 80);
      setConfigError("Send failed. " + (msg || "Check Vercel env: PUBLIC_KEY."));
      toast.error("Failed to send. See message below.");
      console.error("EmailJS error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form ref={formRef} className="signal-form rv" onSubmit={handleSendMail}>
      <label htmlFor="f-name">YOUR NAME</label>
      <input
        id="f-name"
        type="text"
        maxLength="100"
        placeholder="Cpt. Jane Doe"
        required
        value={userInput.name}
        onChange={(e) => handleFieldChange("name", e.target.value)}
        onBlur={handleRequiredBlur}
      />

      <label htmlFor="f-email">RETURN COORDINATES</label>
      <input
        id="f-email"
        type="email"
        maxLength="100"
        placeholder="you@example.com"
        required
        value={userInput.email}
        onChange={(e) => handleFieldChange("email", e.target.value)}
        onBlur={handleEmailBlur}
      />
      {error.email && (
        <p className="form-note err">{"// Error: invalid email format"}</p>
      )}

      <label htmlFor="f-msg">MESSAGE IN A BOTTLE</label>
      <textarea
        id="f-msg"
        maxLength="500"
        name="message"
        placeholder="What are we building?"
        required
        value={userInput.message}
        onChange={(e) => handleFieldChange("message", e.target.value)}
        onBlur={handleRequiredBlur}
      />

      {configError && <p className="form-note warn">{configError}</p>}
      {error.required && <p className="form-note err">{"// Error: all fields are required"}</p>}

      <button className="btn btn-primary" type="submit" disabled={isLoading}>
        {isLoading ? "SENDING…" : "LAUNCH THE BOTTLE →"}
      </button>
    </form>
  );
}

export default ContactForm;
