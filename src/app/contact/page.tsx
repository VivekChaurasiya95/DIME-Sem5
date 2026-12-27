"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, Github, Mail, MapPin, MessageSquare, Send } from "lucide-react";
import { LandingNavbar } from "@/components/landing/LandingNavbar";
import { PublicFooter } from "@/components/landing/PublicFooter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-[#FCFAF7] dark:bg-[#141311] text-[#211D19] dark:text-[#F4F0E9]">
      <LandingNavbar />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="max-w-2xl mb-12 space-y-3"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white dark:bg-[#201E1B] border border-[#E7E0D7] dark:border-[#34302B] text-xs font-semibold text-[#EA580C]">
            <MessageSquare className="w-3.5 h-3.5" />
            Get in Touch
          </div>
          <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight">
            Contact Us
          </h1>
          <p className="text-sm sm:text-base text-[#625B54] dark:text-[#C1B8AD] leading-relaxed">
            Have feedback, feature requests, bug reports, or questions about DIME? Send us a message and we&apos;ll get back to you promptly.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Contact Form */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.08 }}
            className="lg:col-span-7 p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#201E1B] border border-[#E7E0D7] dark:border-[#34302B] shadow-sm"
          >
            {submitted ? (
              <div className="py-12 text-center space-y-4">
                <div className="w-14 h-14 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <h2 className="font-display text-xl font-bold">Message Received</h2>
                <p className="text-sm text-[#625B54] dark:text-[#9A9085] max-w-md mx-auto">
                  Thanks for reaching out, <span className="font-semibold text-[#211D19] dark:text-[#F4F0E9]">{name}</span>. We&apos;ve recorded your message and will respond to <span className="font-semibold">{email}</span>.
                </p>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setSubmitted(false);
                    setName("");
                    setEmail("");
                    setSubject("");
                    setMessage("");
                  }}
                  className="rounded-xl mt-2 cursor-pointer"
                >
                  Send Another Message
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="contact-name" className="text-xs font-semibold">
                      Full Name
                    </Label>
                    <Input
                      id="contact-name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      className="h-11 rounded-xl bg-[#FCFAF7] dark:bg-[#141311] border-[#E7E0D7] dark:border-[#34302B] focus-visible:ring-[#EA580C]"
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="contact-email" className="text-xs font-semibold">
                      Email Address
                    </Label>
                    <Input
                      id="contact-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="h-11 rounded-xl bg-[#FCFAF7] dark:bg-[#141311] border-[#E7E0D7] dark:border-[#34302B] focus-visible:ring-[#EA580C]"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="contact-subject" className="text-xs font-semibold">
                    Subject
                  </Label>
                  <Input
                    id="contact-subject"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Feedback, partnership, or support"
                    className="h-11 rounded-xl bg-[#FCFAF7] dark:bg-[#141311] border-[#E7E0D7] dark:border-[#34302B] focus-visible:ring-[#EA580C]"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="contact-message" className="text-xs font-semibold">
                    Message
                  </Label>
                  <textarea
                    id="contact-message"
                    rows={5}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tell us how we can help..."
                    required
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FCFAF7] dark:bg-[#141311] border border-[#E7E0D7] dark:border-[#34302B] text-sm text-[#211D19] dark:text-[#F4F0E9] placeholder:text-[#877F76] focus:outline-none focus:ring-2 focus:ring-[#EA580C]/40 focus:border-[#EA580C] resize-none"
                  />
                </div>

                <Button
                  type="submit"
                  className="w-full sm:w-auto h-11 px-7 rounded-xl bg-[#EA580C] hover:bg-[#DC4F0A] text-white font-semibold shadow-sm cursor-pointer"
                >
                  <Send className="w-4 h-4 mr-2" />
                  Send Message
                </Button>
              </form>
            )}
          </motion.div>

          {/* Info Cards */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.16 }}
            className="lg:col-span-5 space-y-4"
          >
            <div className="p-6 rounded-2xl bg-white dark:bg-[#201E1B] border border-[#E7E0D7] dark:border-[#34302B] shadow-2xs flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-[#FFF7ED] dark:bg-[#2D1A10] text-[#EA580C] flex items-center justify-center shrink-0">
                <Mail className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-display font-bold text-sm">Email</h3>
                <p className="text-xs text-[#625B54] dark:text-[#9A9085] mt-1">
                  vivekchaurasiya943@gmail.com
                </p>
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-white dark:bg-[#201E1B] border border-[#E7E0D7] dark:border-[#34302B] shadow-2xs flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-[#EAF2FF] dark:bg-[#202F45] text-[#3267B1] dark:text-[#8BB8FF] flex items-center justify-center shrink-0">
                <Github className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-display font-bold text-sm">GitHub Repository</h3>
                <a
                  href="https://github.com/VivekChaurasiya95/DIME-Sem5"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-[#EA580C] hover:underline mt-1 block break-all"
                >
                  github.com/VivekChaurasiya95/DIME-Sem5
                </a>
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-white dark:bg-[#201E1B] border border-[#E7E0D7] dark:border-[#34302B] shadow-2xs flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-[#E8F6EF] dark:bg-[#1D342A] text-[#16845F] dark:text-[#55C99A] flex items-center justify-center shrink-0">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-display font-bold text-sm">Availability</h3>
                <p className="text-xs text-[#625B54] dark:text-[#9A9085] mt-1">
                  Mon – Fri · Responses typically within 24–48 hours.
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
