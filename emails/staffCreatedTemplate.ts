export const staffCreatedTemplate = `
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>Welcome to Clinic HMS</title>
    <style>
      body {
        font-family: Arial, sans-serif;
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
        color: #1a73e8;
      }

      a {
        color: #1a73e8;
        text-decoration: none;
      }

      .footer {
        margin-top: 30px;
        font-size: 13px;
        color: #777;
        text-align: center;
      }
    </style>
  </head>

  <body>
    <div class="container">
      <h2>Clinic HMS</h2>
      <p>Hi {{fullName}},</p>
      <p>
        We are happy to have you onboard. To start exploring the app, please use
        the below credentials.
      </p>

      <p>App Link: <a href="{{appUrl}}">{{appUrl}}</a></p>
      <p>Username: {{email}}</p>
      <p>Password: {{password}}</p>

      <p>– The Hireflow Team</p>

      <div class="footer">
        <p>Need help? <a href="mailto:support@geto.ai">support@geto.ai</a></p>
      </div>
    </div>
  </body>
</html>

`;
