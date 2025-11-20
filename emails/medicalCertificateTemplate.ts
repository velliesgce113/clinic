export const medicalCertificateTemplate = `
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>Your Medical Certificate</title>

    <style>
      body {
        font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
        background-color: #f5f7fa;
        margin: 0;
        padding: 0;
      }

      .container {
        max-width: 600px;
        margin: 40px auto;
        background: #ffffff;
        padding: 30px;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.08);
      }

      h2 {
        color: #0b5394;
        margin-bottom: 10px;
      }

      p {
        color: #333;
        line-height: 1.6;
      }

      .details-box {
        background: #f0f4ff;
        border-left: 4px solid #0b5394;
        padding: 15px;
        border-radius: 6px;
        margin-top: 15px;
      }

      .footer {
        margin-top: 30px;
        text-align: center;
        font-size: 13px;
        color: #777;
        border-top: 1px solid #eee;
        padding-top: 15px;
      }
    </style>
  </head>

  <body>
    <div class="container">

      <h2>Your Medical Certificate is Ready</h2>

      <p>Hello <strong>{{fullName}}</strong>,</p>

      <p>
        Your medical certificate has been successfully issued by 
        <strong>{{doctorName}}</strong> ({{specialization}}).
      </p>

      <p>
        Please find the official medical certificate attached to this email.
      </p>

      <div class="details-box">
        <p><strong>Patient Name:</strong> {{fullName}}</p>
        <p><strong>Age:</strong> {{age}}</p>
        <p><strong>Gender:</strong> {{gender}}</p>
        <p><strong>Rest Period:</strong> {{restFrom}} to {{restTo}}</p>
        <p><strong>Issued Date:</strong> {{issuedDate}}</p>
      </div>

      <p>Regards,<br><strong>IHIS Team</strong></p>

      <div class="footer">
        Need help? Contact us at 
        <a href="mailto:support@geto.ai">support@geto.ai</a>
      </div>

    </div>
  </body>
</html>
`;
