const nodemailer = require("nodemailer");

const sendEmail = async (to, subject, text) => {
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: "yourgmail@gmail.com",
      pass: "your_app_password", // Gmail App Password
    },
  });

  await transporter.sendMail({
    from: '"Job Portal" <yourgmail@gmail.com>',
    to,
    subject,
    text,
  });
};

module.exports = sendEmail;
