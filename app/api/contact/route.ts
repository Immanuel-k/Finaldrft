import { NextResponse } from "next/server";
import { leadsStore } from "@/lib/leadsStore";
import { db } from "@/lib/firebase";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import nodemailer from "nodemailer";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, email, company, phone, services, budget, message } = body;

    // Server-side Validation
    if (!name || typeof name !== "string" || name.trim().length < 2) {
      return NextResponse.json(
        { success: false, error: "Please provide a valid name (at least 2 characters)." },
        { status: 400 }
      );
    }

    if (!email || typeof email !== "string" || !email.includes("@") || !email.includes(".")) {
      return NextResponse.json(
        { success: false, error: "Please provide a valid email address." },
        { status: 400 }
      );
    }

    const leadMessage =
      typeof message === "string" && message.trim().length > 0
        ? message.trim()
        : "Optional project scope omitted — briefing scheduled.";

    const leadServices = Array.isArray(services) && services.length > 0 ? services : ["General Inquiry"];
    const leadCompany = company ? company.trim() : "N/A";
    const leadPhone = phone ? phone.trim() : "N/A";
    const leadBudget = budget || "Not specified";

    const newLead = {
      id: `LEAD-${Date.now()}-${Math.random().toString(36).substring(2, 7).toUpperCase()}`,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: leadPhone,
      company: leadCompany,
      services: leadServices,
      budget: leadBudget,
      message: leadMessage,
      timestamp: new Date().toISOString(),
    };

    // 1. Save in local memory store
    leadsStore.unshift(newLead);

    const destinationEmail = process.env.DESTINATION_EMAIL || "media.finaldrft@gmail.com";
    const smtpUser = process.env.SMTP_USER || "media.finaldrft@gmail.com";
    const smtpPass = process.env.SMTP_PASS;
    const whatsappPhone = process.env.WHATSAPP_PHONE || "918438656943";
    const whatsappText = [
      `*New FINALDRFT Briefing Request (${newLead.id})*`,
      `Name: ${newLead.name}`,
      `Email: ${newLead.email}`,
      `Company: ${newLead.company}`,
      `Service Needed: ${newLead.services.join(", ")}`,
      `Pricing Tier: ${newLead.budget}`,
      `Scope: ${newLead.message}`,
    ].join("\n");
    const whatsappUrl = `https://wa.me/${whatsappPhone}?text=${encodeURIComponent(whatsappText)}`;

    // 2. Execute Firebase, Gmail SMTP, and WhatsApp relay concurrently with tight timeouts
    const firebaseTask = (async () => {
      if (!process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID) return false;
      const savePromise = addDoc(collection(db, "inquiries"), {
        ...newLead,
        createdAt: serverTimestamp(),
      });
      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error("Firestore timeout")), 1800)
      );
      try {
        await Promise.race([savePromise, timeoutPromise]);
        return true;
      } catch (fbErr) {
        console.warn("Firestore non-blocking note:", fbErr);
        return false;
      }
    })();

    const emailTask = (async () => {
      if (!smtpPass || smtpPass.trim() === "") return false;
      try {
        const transporter = nodemailer.createTransport({
          host: process.env.SMTP_HOST || "smtp.gmail.com",
          port: parseInt(process.env.SMTP_PORT || "465"),
          secure: process.env.SMTP_PORT !== "587",
          connectionTimeout: 2000,
          greetingTimeout: 2000,
          socketTimeout: 2500,
          auth: {
            user: smtpUser,
            pass: smtpPass,
          },
        });

        const htmlContent = `
          <div style="font-family: Arial, sans-serif; background-color: #220208; color: #FAF5EE; padding: 24px; border-radius: 12px;">
            <h2 style="color: #FAF5EE; border-bottom: 1px solid rgba(250,245,238,0.2); padding-bottom: 12px;">New Inquiry from FINALDRFT Website</h2>
            <p><strong>Lead ID:</strong> ${newLead.id}</p>
            <p><strong>Name:</strong> ${newLead.name}</p>
            <p><strong>Email:</strong> <a href="mailto:${newLead.email}" style="color: #F4C7B8;">${newLead.email}</a></p>
            <p><strong>Phone:</strong> ${newLead.phone}</p>
            <p><strong>Company:</strong> ${newLead.company}</p>
            <p><strong>Selected Services:</strong> ${newLead.services.join(", ")}</p>
            <p><strong>Budget Tier:</strong> ${newLead.budget}</p>
            <div style="background-color: rgba(250,245,238,0.08); padding: 16px; border-left: 4px solid #FAF5EE; margin-top: 16px; border-radius: 6px;">
              <h4 style="margin-top: 0; color: #E8DDD0;">Scope:</h4>
              <p style="white-space: pre-wrap; font-size: 15px;">${newLead.message}</p>
            </div>
            <p style="font-size: 12px; color: #C5B2A9; margin-top: 24px;">Received on ${new Date().toLocaleString()}</p>
          </div>
        `;

        await transporter.sendMail({
          from: `"FINALDRFT Web Inquiries" <${smtpUser}>`,
          to: destinationEmail,
          replyTo: newLead.email,
          subject: `New Briefing Inquiry from ${newLead.name} (${newLead.budget})`,
          text: `New Inquiry from ${newLead.name} (${newLead.email}):\n\nServices: ${newLead.services.join(", ")}\nBudget: ${newLead.budget}\nScope: ${newLead.message}`,
          html: htmlContent,
        });

        return true;
      } catch (mailErr) {
        console.error("Nodemailer dispatch error:", mailErr);
        return false;
      }
    })();

    const whatsappTask = (async () => {
      const callmebotKey = process.env.CALLMEBOT_APIKEY?.trim();
      const webhookUrl = process.env.WHATSAPP_WEBHOOK_URL?.trim();

      if (callmebotKey) {
        try {
          const cbRes = await fetch(
            `https://api.callmebot.com/whatsapp.php?phone=${whatsappPhone}&text=${encodeURIComponent(whatsappText)}&apikey=${encodeURIComponent(callmebotKey)}`,
            { method: "GET", signal: AbortSignal.timeout(2500) }
          );
          return cbRes.ok;
        } catch (waErr) {
          console.warn("CallMeBot dispatch note:", waErr);
          return false;
        }
      } else if (webhookUrl) {
        try {
          const whRes = await fetch(webhookUrl, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            signal: AbortSignal.timeout(2500),
            body: JSON.stringify({
              to: `+${whatsappPhone}`,
              leadId: newLead.id,
              text: whatsappText,
              lead: newLead,
            }),
          });
          return whRes.ok;
        } catch (whErr) {
          console.warn("WhatsApp webhook dispatch note:", whErr);
          return false;
        }
      }
      return false;
    })();

    const [fbResult, mailResult, waResult] = await Promise.allSettled([
      firebaseTask,
      emailTask,
      whatsappTask,
    ]);

    const firebaseSaved = fbResult.status === "fulfilled" && fbResult.value;
    const emailSent = mailResult.status === "fulfilled" && mailResult.value;
    const whatsappSent = waResult.status === "fulfilled" && waResult.value;

    return NextResponse.json(
      {
        success: true,
        message: "Your briefing request has been prepared for WhatsApp (+91 84386 56943) and media.finaldrft@gmail.com.",
        leadId: newLead.id,
        emailSent,
        whatsappSent,
        whatsappUrl,
        firebaseSaved,
        summary: {
          client: newLead.name,
          email: newLead.email,
          services: newLead.services,
          destination: destinationEmail,
        },
      },
      { status: 200 }
    );
  } catch (err) {
    console.error("API /api/contact Error:", err);
    return NextResponse.json(
      { success: false, error: "An internal server error occurred. Please try again." },
      { status: 500 }
    );
  }
}
