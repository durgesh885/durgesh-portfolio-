import { NextResponse } from "next/server";
import nodemailer from "nodemailer";

export async function POST(req) {
  try {
    const { name, email, message } = await req.json();
    
    // Server-side validation
    if (!name || !email || !message) {
      return NextResponse.json(
        { success: false, message: "Required fields name, email, and message are missing." },
        { status: 400 }
      );
    }
    
    const userGmail = process.env.GMAIL_USER || "chaudharidurgesh493@gmail.com";
    const appPassword = process.env.GMAIL_APP_PASS || "uctbpnhbfzyrbzty";
    
    if (!userGmail || !appPassword || appPassword === "YOUR_GMAIL_APP_PASSWORD_HERE") {
      console.error("Nodemailer configuration error: GMAIL_USER or GMAIL_APP_PASS is missing.");
      return NextResponse.json(
        { 
          success: false, 
          message: "API Configuration Error: GMAIL_USER or GMAIL_APP_PASS env variables are missing." 
        },
        { status: 500 }
      );
    }
    
    // Create direct Gmail SMTP transporter
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: userGmail,
        pass: appPassword,
      },
    });
    
    const mailOptions = {
      from: `"${name}" <${userGmail}>`, // Authenticated Gmail sender with submitter's name
      to: userGmail,                    // Deliver to your own Gmail address
      replyTo: email,                   // Direct reply-to goes to the visitor
      subject: `📧 Portfolio Contact: Message from ${name}`,
      text: `You received a new message from your portfolio contact form:\n\n` +
            `Sender Name: ${name}\n` +
            `Sender Email: ${email}\n\n` +
            `Message Content:\n` +
            `--------------------------------------------------\n` +
            `${message}\n` +
            `--------------------------------------------------`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e5e7eb; border-radius: 8px; background-color: #f9fafb; color: #111827;">
          <h2 style="color: #0284c7; border-bottom: 2px solid #e5e7eb; padding-bottom: 10px; margin-top: 0;">📧 New Portfolio Message</h2>
          <table style="width: 100%; border-collapse: collapse; margin: 15px 0;">
            <tr>
              <td style="padding: 6px 0; font-weight: bold; width: 100px; color: #4b5563;">Sender:</td>
              <td style="padding: 6px 0; color: #1f2937;">${name}</td>
            </tr>
            <tr>
              <td style="padding: 6px 0; font-weight: bold; width: 100px; color: #4b5563;">Email:</td>
              <td style="padding: 6px 0; color: #1f2937;"><a href="mailto:${email}" style="color: #0284c7; text-decoration: none;">${email}</a></td>
            </tr>
          </table>
          <div style="margin-top: 20px; padding: 15px; border-radius: 6px; background-color: #ffffff; border: 1px solid #e5e7eb; font-size: 15px; line-height: 1.6; white-space: pre-wrap; color: #374151;">${message}</div>
          <div style="margin-top: 25px; font-size: 11px; text-align: center; color: #9ca3af; border-top: 1px solid #e5e7eb; padding-top: 15px;">
            Sent automatically from your cloud developer portfolio.
          </div>
        </div>
      `,
    };
    
    await transporter.sendMail(mailOptions);
    return NextResponse.json({ success: true, message: "Email sent successfully via Nodemailer SMTP." });
  } catch (error) {
    console.error("Nodemailer routing exception:", error);
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
