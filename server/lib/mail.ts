import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || "smtp.gmail.com",
  port: parseInt(process.env.SMTP_PORT || "587"),
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

export async function sendVerificationEmail(email: string, token: string) {
  const verificationUrl = `${process.env.APP_URL || "http://localhost:5000"}/verify-email?token=${token}`;

  await transporter.sendMail({
    from: process.env.SMTP_FROM || "noreply@examverse.com",
    to: email,
    subject: "Verify your email - ExamVerse",
    html: `
      <h1>Welcome to ExamVerse!</h1>
      <p>Please click the link below to verify your email address:</p>
      <a href="${verificationUrl}">${verificationUrl}</a>
      <p>This link will expire in 24 hours.</p>
    `,
  });
}

export async function sendExamCredentials(
  email: string,
  examTitle: string,
  examToken: string,
  examDate: Date
) {
  await transporter.sendMail({
    from: process.env.SMTP_FROM || "noreply@examverse.com",
    to: email,
    subject: `Exam Access - ${examTitle}`,
    html: `
      <h1>Exam Registration Confirmed</h1>
      <p>You have successfully registered for: <strong>${examTitle}</strong></p>
      <p><strong>Exam Token:</strong> ${examToken}</p>
      <p><strong>Exam Date:</strong> ${examDate.toLocaleDateString()}</p>
      <p>Please keep this token safe. You will need it to access the exam.</p>
    `,
  });
}

export async function sendCertificate(
  email: string,
  studentName: string,
  examTitle: string,
  certificateUrl: string
) {
  await transporter.sendMail({
    from: process.env.SMTP_FROM || "noreply@examverse.com",
    to: email,
    subject: `Certificate - ${examTitle}`,
    html: `
      <h1>Congratulations ${studentName}!</h1>
      <p>You have successfully completed: <strong>${examTitle}</strong></p>
      <p>Your certificate is ready for download:</p>
      <a href="${certificateUrl}">Download Certificate</a>
    `,
  });
}
