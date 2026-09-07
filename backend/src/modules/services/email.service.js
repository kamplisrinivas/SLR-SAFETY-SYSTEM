const nodemailer = require("nodemailer");

/* =========================================================
   EMAIL TRANSPORTER
========================================================= */

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT || 587),
  secure: process.env.SMTP_SECURE === "true",

  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASSWORD,
  },
});

/* =========================================================
   SEND NOTIFICATION EMAIL
========================================================= */

const sendNotificationEmail = async ({
  to,
  employeeName,
  title,
  message,
}) => {
  if (!to) {
    console.warn(
      `⚠️ No email address found for ${employeeName || "employee"}`
    );

    return;
  }

  await transporter.sendMail({
    from: `"SLR Metaliks Safety System" <${process.env.SMTP_USER}>`,

    to,

    subject: title,

    html: `
      <!DOCTYPE html>

      <html>

      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>${title}</title>
      </head>

      <body
        style="
          margin:0;
          padding:0;
          background:#f4f7fb;
          font-family:Arial,Helvetica,sans-serif;
        "
      >

        <div
          style="
            max-width:650px;
            margin:30px auto;
            background:#ffffff;
            border-radius:10px;
            overflow:hidden;
            box-shadow:0 4px 15px rgba(0,0,0,0.08);
          "
        >

          <!-- HEADER -->

          <div
            style="
              padding:25px 30px;
              color:white;
              background:
                linear-gradient(
                  110deg,
                  #292d32 0%,
                  #41464d 38%,
                  #5a3030 70%,
                  #7f1d1d 100%
                );
            "
          >

            <h2
              style="
                margin:0;
                font-size:24px;
              "
            >
              SLR Metaliks
            </h2>

            <p
              style="
                margin:6px 0 0;
                opacity:0.85;
                font-size:14px;
              "
            >
              Enterprise Safety System
            </p>

          </div>

          <!-- CONTENT -->

          <div
            style="
              padding:30px;
            "
          >

            <p
              style="
                margin-top:0;
                color:#333;
                font-size:15px;
              "
            >
              Dear
              <strong>${employeeName || "Employee"}</strong>,
            </p>

            <h3
              style="
                color:#7f1d1d;
                margin-top:25px;
              "
            >
              ${title}
            </h3>

            <p
              style="
                color:#444;
                line-height:1.7;
                font-size:15px;
              "
            >
              ${message}
            </p>

            <!-- ACTION BOX -->

            <div
              style="
                margin-top:25px;
                padding:18px;
                background:#fcebea;
                border-left:4px solid #7f1d1d;
                border-radius:5px;
              "
            >

              <strong
                style="
                  color:#7f1d1d;
                "
              >
                Action Required
              </strong>

              <p
                style="
                  margin:8px 0 0;
                  color:#555;
                  line-height:1.5;
                "
              >
                Please log in to the SLR Metaliks
                Enterprise Safety System and review
                the notification.
              </p>

            </div>

          </div>

          <!-- FOOTER -->

          <div
            style="
              padding:15px 30px;
              background:#f5f5f5;
              color:#777;
              font-size:12px;
              text-align:center;
            "
          >

            This is an automated email from the
            SLR Metaliks Enterprise Safety System.

          </div>

        </div>

      </body>

      </html>
    `,
  });
};


/* =========================================================
   EXPORT
========================================================= */

module.exports = {
  sendNotificationEmail,
};