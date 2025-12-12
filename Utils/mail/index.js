const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  host: "smtp-relay.brevo.com",
  port: 587,
  secure: false,
  auth: {
    user: "97563a001@smtp-brevo.com",
    pass: "1f4awYdyFIQMEpTX",
  },
});

async function sendMail(receiver, title, content) {
  const info = await transporter.sendMail({
    from: '"VoyageBJ" <djossouvirouane6@gmail.com>',
    to: receiver,
    subject: title,
    text: content,
    html: content,
  });

  console.log("Message sent: %s", info.messageId);
}

module.exports = {
  sendMail,
};
