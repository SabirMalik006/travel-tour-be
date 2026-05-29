import nodemailer from 'nodemailer';

const sendEmail = async ({ to, subject, html, text }) => {
  // Check if email credentials are set and not placeholders
  if (
    !process.env.EMAIL_USER || 
    !process.env.EMAIL_PASS || 
    process.env.EMAIL_USER.includes('your_email') || 
    process.env.EMAIL_PASS.includes('your_app_password')
  ) {
    console.log('✉️ Email skipped: Credentials not configured in .env');
    return;
  }

  const transporter = nodemailer.createTransport({
    host:   process.env.EMAIL_HOST,
    port:   parseInt(process.env.EMAIL_PORT),
    secure: process.env.EMAIL_PORT === '465',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  await transporter.sendMail({
    from:    process.env.EMAIL_FROM,
    to,
    subject,
    text:    text || '',
    html:    html || '',
  });
};

export default sendEmail;
