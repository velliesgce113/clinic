export const staffCreatedTemplate = `
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>Welcome to Clinic HMS</title>
    <style>
      body {
        font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
        background-color: #f6f9fc;
        margin: 0;
        padding: 0;
      }

      .container {
        max-width: 600px;
        margin: 40px auto;
        background-color: #ffffff;
        border-radius: 8px;
        padding: 30px;
        box-shadow: 0 4px 10px rgba(0, 0, 0, 0.08);
      }

      h2 {
        color: #0b5394;
        margin-bottom: 10px;
      }

      p {
        color: #333333;
        line-height: 1.6;
      }

      a {
        color: #0b5394;
        text-decoration: none;
        font-weight: 500;
      }

      .credentials {
        background-color: #f0f7ff;
        border-left: 4px solid #0b5394;
        padding: 15px;
        border-radius: 6px;
        margin-top: 15px;
      }

      .footer {
        margin-top: 30px;
        font-size: 13px;
        color: #777;
        text-align: center;
        border-top: 1px solid #eee;
        padding-top: 15px;
      }

      .footer a {
        color: #0b5394;
      }
    </style>
  </head>

  <body>
    <div class="container">
      <h2>Welcome to Clinic HMS</h2>

      <p>Hi <strong>{{fullName}}</strong>,</p>

      <p>
        Welcome aboard! Your staff account has been successfully created in the
        <strong>Clinic Hospital Management System</strong>.
      </p>

      <p>
        You can now log in to manage your daily tasks, appointments, and other
        hospital operations. Please use the credentials below to access your
        account:
      </p>

      <div class="credentials">
        <p><strong>App Link:</strong> <a href="{{appUrl}}">{{appUrl}}</a></p>
        <p><strong>Username:</strong> {{email}}</p>
        <p><strong>Password:</strong> {{password}}</p>
      </div>

      <p>
        For your security, please change your password after your first login.
      </p>

      <p>Warm regards,<br /><strong>The Clinic HMS Admin Team</strong></p>

      <div class="footer">
        <p>
          Need help? <a href="mailto:support@geto.ai">support@geto.ai</a>
        </p>
      </div>
    </div>
  </body>
</html>
`;
