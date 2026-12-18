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

    const notionTask = (async () => {
      const notionKey = process.env.NOTION_API_KEY?.trim();
      const rawId = (process.env.NOTION_DATABASE_ID || "432d9065472b8050a1bedd475f766434").trim().replace(/-/g, "");
      if (!notionKey || rawId.length !== 32) return false;

      const notionId = `${rawId.slice(0, 8)}-${rawId.slice(8, 12)}-${rawId.slice(12, 16)}-${rawId.slice(16, 20)}-${rawId.slice(20)}`;
      const headers = {
        Authorization: `Bearer ${notionKey}`,
        "Notion-Version": "2022-06-28",
        "Content-Type": "application/json",
      };

      const briefSummary = [
        `Lead ID: ${newLead.id}`,
        `Name: ${newLead.name}`,
        `Email: ${newLead.email}`,
        `Company / Handle: ${newLead.company}`,
        `Service Needed: ${newLead.services.join(", ")}`,
        `Pricing Tier: ${newLead.budget}`,
        `Scope & Timeline: ${newLead.message}`,
        `Submitted: ${newLead.timestamp}`,
      ].join("\n");

      try {
        let dbObj: { id: string; properties: Record<string, { type: string }> } | null = null;

        // 1. Check if ID directly references a Notion Database
        const dbRes = await fetch(`https://api.notion.com/v1/databases/${notionId}`, {
          method: "GET",
          headers,
          signal: AbortSignal.timeout(2200),
        });
        if (dbRes.ok) {
          dbObj = await dbRes.json();
        } else {
          // 2. Otherwise inspect blocks inside the Notion Page for an inline child_database
          const childRes = await fetch(`https://api.notion.com/v1/blocks/${notionId}/children?page_size=25`, {
            method: "GET",
            headers,
            signal: AbortSignal.timeout(2200),
          });
          if (childRes.ok) {
            const childData = await childRes.json();
            const childDb = (childData?.results || []).find(
              (b: { type?: string; id?: string }) => b.type === "child_database" && b.id
            );
            if (childDb?.id) {
              const innerDbRes = await fetch(`https://api.notion.com/v1/databases/${childDb.id}`, {
                method: "GET",
                headers,
                signal: AbortSignal.timeout(2200),
              });
              if (innerDbRes.ok) dbObj = await innerDbRes.json();
            }
          }
        }

        // 3. Create row in matched Notion CRM Database
        if (dbObj?.id && dbObj.properties) {
          const props: Record<string, unknown> = {};
          const todayIso = new Date().toISOString().slice(0, 10);
          const displayTitle =
            newLead.company !== "N/A"
              ? `${newLead.name} (${newLead.company})`
              : newLead.name;

          for (const [colName, colMeta] of Object.entries(dbObj.properties)) {
            const lower = colName.toLowerCase();
            if (colMeta.type === "title") {
              props[colName] = { title: [{ text: { content: displayTitle } }] };
            } else if (colMeta.type === "email") {
              props[colName] = { email: newLead.email };
            } else if (colMeta.type === "date" && lower.includes("date")) {
              props[colName] = { date: { start: todayIso } };
            } else if (lower.includes("email") && colMeta.type === "rich_text") {
              props[colName] = { rich_text: [{ text: { content: newLead.email } }] };
            } else if ((lower.includes("company") || lower.includes("brand") || lower.includes("handle")) && colMeta.type === "rich_text") {
              props[colName] = { rich_text: [{ text: { content: newLead.company } }] };
            } else if (lower.includes("service")) {
              if (colMeta.type === "select") props[colName] = { select: { name: newLead.services[0] } };
              else if (colMeta.type === "multi_select") props[colName] = { multi_select: newLead.services.map((s) => ({ name: s })) };
              else if (colMeta.type === "rich_text") props[colName] = { rich_text: [{ text: { content: newLead.services.join(", ") } }] };
            } else if (lower.includes("pric") || lower.includes("budget") || lower.includes("tier")) {
              if (colMeta.type === "select") props[colName] = { select: { name: newLead.budget.slice(0, 99) } };
              else if (colMeta.type === "rich_text") props[colName] = { rich_text: [{ text: { content: newLead.budget } }] };
            } else if ((lower.includes("scope") || lower.includes("message") || lower.includes("note")) && colMeta.type === "rich_text") {
              props[colName] = { rich_text: [{ text: { content: newLead.message.slice(0, 1900) } }] };
            } else if ((lower.includes("phone") || lower.includes("whatsapp")) && newLead.phone !== "N/A") {
              if (colMeta.type === "phone_number") props[colName] = { phone_number: newLead.phone };
              else if (colMeta.type === "rich_text") props[colName] = { rich_text: [{ text: { content: newLead.phone } }] };
            }
          }

          const createRes = await fetch("https://api.notion.com/v1/pages", {
            method: "POST",
            headers,
            signal: AbortSignal.timeout(2500),
            body: JSON.stringify({
              parent: { database_id: dbObj.id },
              properties: props,
              children: [
                {
                  object: "block",
                  type: "callout",
                  callout: {
                    rich_text: [{ type: "text", text: { content: briefSummary } }],
                    icon: { emoji: "📩" },
                  },
                },
              ],
            }),
          });
          return createRes.ok;
        }

        // 4. Fallback: append a clean Callout block onto the Notion Page itself
        const appendRes = await fetch(`https://api.notion.com/v1/blocks/${notionId}/children`, {
          method: "PATCH",
          headers,
          signal: AbortSignal.timeout(2500),
          body: JSON.stringify({
            children: [
              {
                object: "block",
                type: "callout",
                callout: {
                  rich_text: [{ type: "text", text: { content: briefSummary } }],
                  icon: { emoji: "📩" },
                },
              },
            ],
          }),
        });
        return appendRes.ok;
      } catch (notionErr) {
        console.warn("Notion sync note:", notionErr);
        return false;
      }
    })();

    const [fbResult, mailResult, waResult, notionResult] = await Promise.allSettled([
      firebaseTask,
      emailTask,
      whatsappTask,
      notionTask,
    ]);

    const firebaseSaved = fbResult.status === "fulfilled" && fbResult.value;
    const emailSent = mailResult.status === "fulfilled" && mailResult.value;
    const whatsappSent = waResult.status === "fulfilled" && waResult.value;
    const notionSaved = notionResult.status === "fulfilled" && notionResult.value;

    return NextResponse.json(
      {
        success: true,
        message: "Your briefing request has been prepared for WhatsApp (+91 84386 56943) and media.finaldrft@gmail.com.",
        leadId: newLead.id,
        emailSent,
        whatsappSent,
        notionSaved,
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
