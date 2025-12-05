export const resendPasswordTemplate = `<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8" />
    <title>Password Reset - IHIS</title>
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
        <h2>Password Reset Successful</h2>

        <p>Hi <strong>{{fullName}}</strong>,</p>

        <p>
            Your password for the <strong>IHIS Hospital Management System</strong> has been
            successfully reset by the administrator.
        </p>

        <p>Please use the new temporary password below to log in:</p>

        <div class="credentials">
            <p><strong>Email:</strong> {{email}}</p>
            <p><strong>New Password:</strong> {{password}}</p>
        </div>

        <p>
            For security reasons, please change this password immediately after logging in.
        </p>

        <p>Regards,<br /><strong>IHIS Admin Team</strong></p>

        <div class="footer">
            <p>
                Need help? <a href="mailto:support@ihis.com">support@ihis.com</a>
            </p>
        </div>
    </div>
</body>

</html>
`;

