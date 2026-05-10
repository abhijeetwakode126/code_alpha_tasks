const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: parseInt(process.env.EMAIL_PORT) || 587,
  secure: false, // true only for port 465
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS, // ← Must be a Gmail App Password, NOT your Gmail login password
  },
  tls: { rejectUnauthorized: false },
});

// ✅ Verify SMTP connection on startup — check your terminal for errors
transporter.verify((err, success) => {
  if (err) {
    console.error('❌ SMTP connection failed:', err.message);
    console.error('   Check EMAIL_HOST, EMAIL_PORT, EMAIL_USER, EMAIL_PASS in your .env');
  } else {
    console.log('✅ SMTP connection established — emails ready to send');
  }
});

/**
 * Send a 6-digit OTP to the user's email.
 * Used for registration and password reset.
 */
const sendOTP = async (to, otp) => {
  await transporter.sendMail({
    from: `"SyncSpace" <${process.env.EMAIL_USER}>`,
    to,
    subject: 'Your SyncSpace verification code',
    html: `
      <div style="font-family:sans-serif;max-width:420px;margin:auto;
                  padding:32px;border:1px solid #eee;border-radius:12px">
        <h2 style="color:#1D9E75;margin:0 0 8px">SyncSpace</h2>
        <p style="color:#555">Your email verification code is:</p>
        <div style="font-size:40px;font-weight:700;letter-spacing:10px;
                    margin:24px 0;color:#1D9E75;text-align:center">
          ${otp}
        </div>
        <p style="color:#888;font-size:13px">
          This code expires in 10 minutes. Do not share it with anyone.
        </p>
      </div>
    `,
  });
};

/**
 * Send a meeting invite email with a direct join link.
 */
const sendRoomInvite = async (to, { roomName, roomId, inviterName }) => {
  await transporter.sendMail({
    from: `"SyncSpace" <${process.env.EMAIL_USER}>`,
    to,
    subject: `${inviterName} invited you to "${roomName}"`,
    html: `
      <div style="font-family:sans-serif;max-width:420px;margin:auto;
                  padding:32px;border:1px solid #eee;border-radius:12px">
        <h2 style="color:#1D9E75;margin:0 0 8px">SyncSpace</h2>
        <p style="color:#555">
          <strong>${inviterName}</strong> has invited you to join
          <strong>${roomName}</strong>.
        </p>
        <a href="${process.env.CLIENT_URL}/room/${roomId}"
           style="display:inline-block;margin-top:20px;padding:12px 28px;
                  background:#1D9E75;color:#fff;border-radius:8px;
                  text-decoration:none;font-weight:500">
          Join Meeting
        </a>
        <p style="color:#aaa;font-size:12px;margin-top:20px">
          If you did not expect this invitation, you can ignore this email.
        </p>
      </div>
    `,
  });
};

module.exports = { sendOTP, sendRoomInvite };