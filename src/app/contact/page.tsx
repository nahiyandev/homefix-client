"use client";

import { useState, type FormEvent } from "react";
import { Loader2, Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ApiError, contactApi } from "@/lib/api";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface ContactErrors {
  name?: string;
  email?: string;
  subject?: string;
  message?: string;
}

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<ContactErrors>({});
  const [submitting, setSubmitting] = useState(false);

  const validate = (): boolean => {
    const nextErrors: ContactErrors = {};

    if (name.trim().length < 2) {
      nextErrors.name = "Please enter your name.";
    }

    if (!email.trim()) {
      nextErrors.email = "Please enter your email address.";
    } else if (!EMAIL_REGEX.test(email.trim())) {
      nextErrors.email = "Please enter a valid email address.";
    }

    if (subject.trim().length < 2) {
      nextErrors.subject = "Please enter a subject.";
    }

    if (message.trim().length < 5) {
      nextErrors.message =
        "Please include a message of at least 5 characters.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!validate()) {
      return;
    }

    setSubmitting(true);
    try {
      await contactApi.submit({
        name: name.trim(),
        email: email.trim(),
        subject: subject.trim(),
        message: message.trim(),
      });

      toast.success(
        "Your message has been sent. Our support team will review it shortly."
      );
      setName("");
      setEmail("");
      setSubject("");
      setMessage("");
      setErrors({});
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : "Failed to send your message. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="flex-1 bg-slate-50/50">
      <section className="border-b border-teal-100 bg-gradient-to-b from-teal-50/70 to-white">
        <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
            Support &amp; Helpdesk
          </p>
          <h1 className="mt-1.5 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Contact SafeCare
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-600 sm:text-base">
            Have a question about finding a specialist, doctor verification, or
            your account? Send a message directly to our support team.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Contact form */}
        <Card className="border-slate-200 bg-white shadow-xs">
            <CardHeader>
              <CardTitle className="text-xl font-semibold text-slate-900">
                Send a Support Message
              </CardTitle>
              <CardDescription>
                Messages submitted here are delivered directly to the SafeCare
                administration team.
              </CardDescription>
            </CardHeader>

            <CardContent>
              <form
                onSubmit={(e) => void handleSubmit(e)}
                noValidate
                className="space-y-4"
              >
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="contact-name">Your Name</Label>
                    <Input
                      id="contact-name"
                      type="text"
                      placeholder="Full name"
                      value={name}
                      disabled={submitting}
                      onChange={(e) => {
                        setName(e.target.value);
                        if (errors.name) {
                          setErrors((prev) => ({ ...prev, name: undefined }));
                        }
                      }}
                      aria-invalid={Boolean(errors.name)}
                    />
                    {errors.name ? (
                      <p className="text-xs text-destructive">{errors.name}</p>
                    ) : null}
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="contact-email">Email Address</Label>
                    <Input
                      id="contact-email"
                      type="email"
                      placeholder="you@example.com"
                      value={email}
                      disabled={submitting}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (errors.email) {
                          setErrors((prev) => ({ ...prev, email: undefined }));
                        }
                      }}
                      aria-invalid={Boolean(errors.email)}
                    />
                    {errors.email ? (
                      <p className="text-xs text-destructive">{errors.email}</p>
                    ) : null}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="contact-subject">Subject</Label>
                  <Input
                    id="contact-subject"
                    type="text"
                    placeholder="What is your inquiry about?"
                    value={subject}
                    disabled={submitting}
                    onChange={(e) => {
                      setSubject(e.target.value);
                      if (errors.subject) {
                        setErrors((prev) => ({ ...prev, subject: undefined }));
                      }
                    }}
                    aria-invalid={Boolean(errors.subject)}
                  />
                  {errors.subject ? (
                    <p className="text-xs text-destructive">{errors.subject}</p>
                  ) : null}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="contact-message">Message</Label>
                  <textarea
                    id="contact-message"
                    rows={5}
                    placeholder="Tell us how we can assist you..."
                    value={message}
                    disabled={submitting}
                    onChange={(e) => {
                      setMessage(e.target.value);
                      if (errors.message) {
                        setErrors((prev) => ({ ...prev, message: undefined }));
                      }
                    }}
                    aria-invalid={Boolean(errors.message)}
                    className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                  />
                  {errors.message ? (
                    <p className="text-xs text-destructive">{errors.message}</p>
                  ) : null}
                </div>

                <Button
                  type="submit"
                  size="lg"
                  disabled={submitting}
                  className="w-full gap-2 sm:w-auto"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="size-4 animate-spin" />
                      Sending...
                    </>
                  ) : (
                    <>
                      <Send className="size-4" />
                      Send Message
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
      </section>
    </main>
  );
}
