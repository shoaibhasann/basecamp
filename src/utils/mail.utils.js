import Mailgen from "mailgen";
import nodemailer from "nodemailer";

const sendEmail = async (options) => {
  const mailGenerator = new Mailgen({
    theme: "default",
    product: {
      name: "Basecamp",
      link: "https://basecamp.com/",
      // Optional product logo
      // logo: 'https://example.com/logo.png'
    },
  });

  const emailBody = mailGenerator.generatePlaintext(options.mailgenContent);

  const emailHtml = mailGenerator.generate(options.mailgenContent);

  const transporter = nodemailer.createTransport({
    host: process.env.MAILTRAP_SMTP_HOST,
    port: process.env.MAILTRAP_SMTP_PORT,
    secure: false,
    auth: {
      user: process.env.MAILTRAP_SMTP_USER,
      pass: process.env.MAILTRAP_SMTP_PASSWORD,
    },
  });

  transporter.verify().then(() => {
    console.log("Ready to send emails");
  });

  const mailOptions = {
    from: "no-reply@basecamp.com",
    to: options.to,
    subject: options.subject,
    text: emailBody,
    html: emailHtml,
  };

  try {
    await transporter.sendMail(mailOptions);
  } catch (error) {
    console.log("Email not sent");
    console.log(error);
  }
};

const emailVerificationMailContent = (name, verificationUrl) => {
  return {
    body: {
      name: name,
      intro: "Welcome! We're excited to have you on board.",
      action: {
        instructions:
          "To get started with your account, please click the button below to verify your email address:",
        button: {
          color: "#22BC66",
          text: "Verify Email",
          link: verificationUrl,
        },
      },
      outro:
        "If you did not create an account, no further action is required on your part.",
    },
  };
};

const forgotPasswordMailContent = (name, resetUrl) => {
  return {
    body: {
      name: name,
      intro:
        "You have received this email because a password reset request for your account was received.",
      action: {
        instructions: "Click the button below to reset your password:",
        button: {
          color: "#DC4D2F",
          text: "Reset Password",
          link: resetUrl,
        },
      },
      outro:
        "If you did not request a password reset, no further action is required on your part.",
    },
  };
};

/* 
AWS SES does not support embedded images in emails.
So, we cannot use the logo in the email template.

BREVO(SENDINBLUE) supports embedded images in emails.
*/

export { emailVerificationMailContent, forgotPasswordMailContent, sendEmail };
