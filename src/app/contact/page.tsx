"use client";

import { useState, type FormEvent } from "react";
import {
  Clock,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Send,
  ShieldAlert,
} from "lucide-react";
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
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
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

      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-5">
          {/* Contact form */}
          <Card className="border-slate-200 bg-white shadow-xs lg:col-span-3">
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

          {/* Hotlines & Office Info */}
          <div className="space-y-5 lg:col-span-2">
            <Card className="border-rose-200 bg-rose-50/70 shadow-xs">
              <CardContent className="flex items-start gap-3.5 pt-6">
                <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-rose-600 text-white">
                  <ShieldAlert className="size-5" />
                </span>
                <div>
                  <h2 className="text-base font-semibold text-rose-950">
                    24/7 Emergency Helpline
                  </h2>
                  <p className="mt-1 text-2xl font-bold text-rose-700">999</p>
                  <p className="mt-1 text-xs leading-relaxed text-rose-900/80">
                    For life-threatening emergencies, call 999 or visit the
                    nearest emergency hospital immediately.
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card className="border-slate-200 bg-white shadow-xs">
              <CardContent className="space-y-4 pt-6 text-sm text-slate-600">
                <div className="flex items-start gap-3">
                  <Phone className="mt-0.5 size-4 shrink-0 text-teal-600" />
                  <div>
                    <p className="font-semibold text-slate-900">
                      Patient Support Hotlines
                    </p>
                    <p>+880 9612-723322 (Primary Hotline)</p>
                    <p>+880 1711-009988 (Care Desk)</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="mt-0.5 size-4 shrink-0 text-teal-600" />
                  <div>
                    <p className="font-semibold text-slate-900">Email</p>
                    <p>support@safecare.health</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="mt-0.5 size-4 shrink-0 text-teal-600" />
                  <div>
                    <p className="font-semibold text-slate-900">Support Hours</p>
                    <p>Saturday – Thursday, 8:00 AM – 10:00 PM (BST)</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 size-4 shrink-0 text-teal-600" />
                  <div>
                    <p className="font-semibold text-slate-900">Dhaka Hub</p>
                    <p>House 24, Road 11, Banani, Dhaka 1213, Bangladesh</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Dhaka Map Embed */}
        <div className="mt-10 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="border-b border-slate-100 px-5 py-3.5">
            <h2 className="text-sm font-semibold text-slate-900">
              SafeCare Coordination Office — Banani, Dhaka
            </h2>
          </div>
          <iframe
            title="SafeCare Dhaka Location Map"
            src="https://maps.google.com/maps?q=Banani,Dhaka,Bangladesh&t=&z=14&ie=UTF8&iwloc=&output=embed"
            className="h-80 w-full border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </section>
    </main>
  );
}
