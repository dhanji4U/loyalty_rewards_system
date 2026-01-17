import { GLOBALS } from "@config/constants.js";

export const generateOtpEmail = async (result: any) => {
  return `<!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>${GLOBALS.APP_NAME} - Verify Email</title>
      <style>
        body {
        font-family: 'Poppins', sans-serif;
        background-color: #f8f9fc;
        margin: 0;
        padding: 0;
        text-align: center;
      }
      .container {
        max-width: 500px;
        margin: 40px auto;
        background: #ffffff;
        padding: 30px;
        border-radius: 12px;
        box-shadow: 0px 10px 20px rgba(0, 0, 0, 0.1);
      }
      .logo {
        width: 100px;
        margin-bottom: 20px;
      }
      h2 {
        color: #333;
        font-size: 24px;
        margin-bottom: 10px;
      }
      .otp {
        font-size: 28px;
        font-weight: bold;
        color: #1e88e5;
        background: #e3f2fd;
        padding: 15px;
        border-radius: 8px;
        display: inline-block;
        letter-spacing: 4px;
      }
      p {
        color: #666;
        font-size: 16px;
        margin: 10px 0;
      }
      .footer {
        margin-top: 30px;
        font-size: 14px;
        color: #aaa;
      }
      </style>
    </head>
    <body>
      <div class="container">
      <img src="https://yourcompany.com/logo.png" alt="Company Logo" class="logo" />
      <h2>OTP Verification</h2>
      <p>Hi <strong>${result.name}</strong>, use the OTP below to verify your identity.</p>
      <div class="otp">${result.otp_code}</div>
      <p>This OTP will expire in 10 minutes. Do not share it with anyone.</p>
      <div class="footer">If you did not request this OTP, please ignore this email.</div>
      </div>
    </body>
    </html>`;
};

export const generateForgotPasswordEmail = async (result: any) => {
  return `<!DOCTYPE html>
    <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
        <title>${GLOBALS.APP_NAME} - Reset Your Password</title>
        <style>
          body {
            font-family: 'Segoe UI', sans-serif;
            background-color: #f2f4f8;
            margin: 0;
            padding: 0;
            color: #333;
          }
          .container {
            max-width: 600px;
            margin: 40px auto;
            background-color: #ffffff;
            border-radius: 10px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
            overflow: hidden;
          }
          .header {
            background-color: #343a40;
            color: white;
            padding: 25px 20px;
            text-align: center;
          }
          .header h1 {
            margin: 0;
            font-size: 24px;
          }
          .body {
            padding: 30px 20px;
          }
          .body h2 {
            color: #007bff;
            font-size: 20px;
          }
          .body p {
            font-size: 15px;
            line-height: 1.6;
          }
          .button {
            margin: 25px 0;
            text-align: center;
          }
          .button a {
            text-decoration: none;
            background-color: #007bff;
            color: white;
            padding: 12px 24px;
            border-radius: 6px;
            font-weight: bold;
            font-size: 16px;
            display: inline-block;
          }
          .footer {
            padding: 20px;
            font-size: 13px;
            text-align: center;
            color: #888;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Password Reset Request</h1>
          </div>
          <div class="body">
            <h2>Hello ${result.name},</h2>
            <p>We received a request to reset your password. You can reset it by clicking the button below:</p>
            <div class="button">
              <a href="${result.reset_link}" target="_blank">Reset Password</a>
            </div>
            <p>If you didn’t request a password reset, please ignore this email.</p>
          </div>
          <div class="footer">
            &copy; ${new Date().getFullYear()} ${GLOBALS.APP_NAME}. All rights reserved.
          </div>
        </div>
      </body>
    </html>`;
};

export const generateSubAdminEmail = async (result: any) => {
  return `<!DOCTYPE html>
    <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
        <title>${GLOBALS.APP_NAME} - Welcome Sub Admin</title>
        <style>
          body {
            font-family: 'Segoe UI', sans-serif;
            background-color: #f4f6f9;
            margin: 0;
            padding: 0;
            color: #333;
          }
          .email-container {
            max-width: 600px;
            margin: 30px auto;
            background-color: #fff;
            border-radius: 10px;
            overflow: hidden;
            box-shadow: 0 4px 8px rgba(0,0,0,0.05);
          }
          .header {
            background-color: #007bff;
            padding: 20px;
            text-align: center;
            color: white;
          }
          .header h1 {
            margin: 0;
            font-size: 24px;
          }
          .content {
            padding: 30px;
          }
          .content h2 {
            font-size: 20px;
            color: #007bff;
          }
          .content p {
            line-height: 1.6;
          }
          .credentials {
            background-color: #f0f2f5;
            padding: 15px;
            margin: 20px 0;
            border-radius: 6px;
          }
          .credentials p {
            margin: 5px 0;
            font-weight: bold;
          }
          .login-button {
            display: inline-block;
            padding: 12px 24px;
            margin-top: 15px;
            background-color: #007bff;
            color: white;
            text-decoration: none;
            border-radius: 6px;
            font-weight: bold;
          }
          .footer {
            padding: 20px;
            font-size: 13px;
            text-align: center;
            color: #888;
          }
        </style>
      </head>
      <body>
        <div class="email-container">
          <div class="header">
            <h1>Welcome to ${GLOBALS.APP_NAME} Panel</h1>
          </div>
          <div class="content">
            <h2>Hello ${result.name},</h2>
            <p>You’ve been added as a <strong>Sub Admin</strong>. Below are your credentials to log in to the admin panel:</p>
            <div class="credentials">
              <p>Email: <span>${result.email}</span></p>
              <p>Password: <span>${result.dec_password}</span></p>
            </div>
            <p>Click the button below to log in:</p>
            <a href="${GLOBALS.ADMIN_BASE_URL}" class="login-button">Login Now</a>
            <p style="margin-top: 20px;">For security reasons, we recommend changing your password after first login.</p>
          </div>
          <div class="footer">
            &copy; ${new Date().getFullYear()} ${GLOBALS.APP_NAME}. All rights reserved.
          </div>
        </div>
      </body>
    </html>
`;
};