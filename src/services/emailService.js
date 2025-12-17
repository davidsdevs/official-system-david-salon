/**
 * Email Service - Handles all email notifications
 * Uses Brevo (formerly Sendinblue) API for sending emails
 * Module: M01 - User & Role Management
 */

import axios from 'axios';

// Brevo API configuration
const BREVO_API_URL = 'https://api.brevo.com/v3/smtp/email';
const BREVO_API_KEY = import.meta.env.VITE_BREVO_API_KEY || import.meta.env.REACT_APP_BREVO_API_KEY;
const SENDER_EMAIL = import.meta.env.VITE_SENDER_EMAIL || import.meta.env.REACT_APP_SENDER_EMAIL || 'noreply@davidsalon.com';
const SENDER_NAME = import.meta.env.VITE_SENDER_NAME || import.meta.env.REACT_APP_SENDER_NAME || 'David\'s Salon';

/**
 * Check if email service is configured
 * @returns {boolean}
 */
export const isEmailConfigured = () => {
  return !!BREVO_API_KEY && !!SENDER_EMAIL;
};

/**
 * Base email sending function using Brevo API
 * @param {Object} emailData - Email data { to, subject, text, html }
 * @returns {Promise<{success: boolean, error?: string}>}
 */
export const sendEmail = async ({ to, subject, text, html }) => {
  try {
    // Check if email service is configured
    if (!isEmailConfigured()) {
      console.warn('Email service not configured. Skipping email send.');
      return {
        success: false,
        error: 'Email service is not configured. Please set VITE_BREVO_API_KEY and VITE_SENDER_EMAIL environment variables.'
      };
    }

    // Validate required fields
    if (!to || !subject || (!text && !html)) {
      return {
        success: false,
        error: 'Missing required email fields: to, subject, and text/html are required'
      };
    }

    // Prepare email payload for Brevo API
    const emailPayload = {
      sender: {
        email: SENDER_EMAIL,
        name: SENDER_NAME
      },
      to: [
        {
          email: to
        }
      ],
      subject: subject,
      htmlContent: html || text,
      textContent: text
    };

    // Send email via Brevo API
    const response = await axios.post(BREVO_API_URL, emailPayload, {
      headers: {
        'api-key': BREVO_API_KEY,
        'Content-Type': 'application/json'
      }
    });

    if (response.status === 201) {
      return { success: true };
    } else {
      return {
        success: false,
        error: `Email sending failed with status: ${response.status}`
      };
    }
  } catch (error) {
    console.error('Error sending email:', error);
    return {
      success: false,
      error: error.response?.data?.message || error.message || 'Failed to send email'
    };
  }
};

/**
 * Send welcome email when client self-registers
 * @param {Object} data - { email, displayName, role }
 * @returns {Promise<{success: boolean, error?: string}>}
 */
export const sendWelcomeEmail = async ({ email, displayName, role }) => {
  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background-color: #160B53; color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
        .content { padding: 30px; background-color: #f9fafb; border-radius: 0 0 8px 8px; }
        .button { display: inline-block; padding: 12px 30px; background-color: #160B53; color: white; text-decoration: none; border-radius: 6px; margin: 20px 0; }
        .success { background-color: #d1fae5; border-left: 4px solid #10b981; padding: 15px; margin: 20px 0; }
        .footer { text-align: center; padding: 20px; color: #666; font-size: 0.9em; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Welcome to David's Salon!</h1>
        </div>
        <div class="content">
          <p>Dear ${displayName || 'Valued Client'},</p>
          
          <div class="success">
            <p><strong>Thank you for joining us!</strong> Your account has been created successfully.</p>
          </div>
          
          <p>We're excited to have you as part of the David's Salon family. You can now:</p>
          <ul>
            <li>Book appointments online</li>
            <li>View your service history</li>
            <li>Track your loyalty points</li>
            <li>Receive exclusive promotions and offers</li>
          </ul>
          
          <p><strong>Next Steps:</strong></p>
          <p>Please check your email inbox and verify your email address to complete your registration. This helps us keep your account secure.</p>
          
          <p>If you have any questions or need assistance, our team is here to help!</p>
          
          <p>Best regards,<br>
          <strong>The David's Salon Team</strong></p>
        </div>
        <div class="footer">
          <p>This is an automated email. Please do not reply directly to this message.</p>
          <p>&copy; ${new Date().getFullYear()} David's Salon. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  const textContent = `
    Welcome to David's Salon!
    
    Dear ${displayName || 'Valued Client'},
    
    Thank you for joining us! Your account has been created successfully.
    
    We're excited to have you as part of the David's Salon family. You can now:
    - Book appointments online
    - View your service history
    - Track your loyalty points
    - Receive exclusive promotions and offers
    
    Next Steps:
    Please check your email inbox and verify your email address to complete your registration. This helps us keep your account secure.
    
    If you have any questions or need assistance, our team is here to help!
    
    Best regards,
    The David's Salon Team
    
    ---
    This is an automated email. Please do not reply directly to this message.
    © ${new Date().getFullYear()} David's Salon. All rights reserved.
  `;

  return await sendEmail({
    to: email,
    subject: 'Welcome to David\'s Salon!',
    text: textContent,
    html: htmlContent
  });
};

/**
 * Send welcome email when user account is created by admin
 * @param {Object} data - { email, displayName, role, temporaryPassword }
 * @returns {Promise<{success: boolean, error?: string}>}
 */
export const sendUserCreatedEmail = async ({ email, displayName, role, temporaryPassword }) => {
  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background-color: #160B53; color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
        .content { padding: 30px; background-color: #f9fafb; border-radius: 0 0 8px 8px; }
        .button { display: inline-block; padding: 12px 30px; background-color: #160B53; color: white; text-decoration: none; border-radius: 6px; margin: 20px 0; }
        .info { background-color: #fef3c7; border-left: 4px solid #f59e0b; padding: 15px; margin: 20px 0; }
        .footer { text-align: center; padding: 20px; color: #666; font-size: 0.9em; }
        .password-box { background-color: #f3f4f6; padding: 15px; border-radius: 6px; margin: 15px 0; font-family: monospace; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Welcome to David's Salon!</h1>
        </div>
        <div class="content">
          <p>Dear ${displayName || 'User'},</p>
          
          <p>Your account has been created successfully! You can now access the David's Salon Management System.</p>
          
          <p><strong>Your Role:</strong> ${role || 'User'}</p>
          
          <div class="info">
            <p><strong>Your Temporary Password(s):</strong></p>
            <div class="password-box">
              ${temporaryPassword ? temporaryPassword.split('\n').map(p => `<div>${p}</div>`).join('') : 'Please contact your administrator for your password.'}
            </div>
            <p><strong>Important:</strong> Please change your password after your first login for security purposes.</p>
          </div>
          
          <p>You can log in using your email address: <strong>${email}</strong></p>
          
          <p>If you have any questions or need assistance, please contact your administrator.</p>
          
          <p>Best regards,<br>
          <strong>The David's Salon Team</strong></p>
        </div>
        <div class="footer">
          <p>This is an automated email. Please do not reply directly to this message.</p>
          <p>&copy; ${new Date().getFullYear()} David's Salon. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  const textContent = `
    Welcome to David's Salon!
    
    Dear ${displayName || 'User'},
    
    Your account has been created successfully! You can now access the David's Salon Management System.
    
    Your Role: ${role || 'User'}
    
    Your Temporary Password(s):
    ${temporaryPassword || 'Please contact your administrator for your password.'}
    
    Important: Please change your password after your first login for security purposes.
    
    You can log in using your email address: ${email}
    
    If you have any questions or need assistance, please contact your administrator.
    
    Best regards,
    The David's Salon Team
    
    ---
    This is an automated email. Please do not reply directly to this message.
    © ${new Date().getFullYear()} David's Salon. All rights reserved.
  `;

  return await sendEmail({
    to: email,
    subject: 'Welcome to David\'s Salon Management System',
    text: textContent,
    html: htmlContent
  });
};

/**
 * Send account activation notification email
 * @param {Object} data - { email, displayName }
 * @returns {Promise<{success: boolean, error?: string}>}
 */
export const sendAccountActivatedEmail = async ({ email, displayName }) => {
  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background-color: #160B53; color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
        .content { padding: 30px; background-color: #f9fafb; border-radius: 0 0 8px 8px; }
        .button { display: inline-block; padding: 12px 30px; background-color: #160B53; color: white; text-decoration: none; border-radius: 6px; margin: 20px 0; }
        .success { background-color: #d1fae5; border-left: 4px solid #10b981; padding: 15px; margin: 20px 0; }
        .footer { text-align: center; padding: 20px; color: #666; font-size: 0.9em; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Account Activated</h1>
        </div>
        <div class="content">
          <p>Dear ${displayName || 'User'},</p>
          
          <div class="success">
            <p><strong>Great news!</strong> Your account has been activated.</p>
          </div>
          
          <p>You can now access the David's Salon Management System with your email: <strong>${email}</strong></p>
          
          <p>If you have any questions or need assistance, please contact your administrator.</p>
          
          <p>Best regards,<br>
          <strong>The David's Salon Team</strong></p>
        </div>
        <div class="footer">
          <p>This is an automated email. Please do not reply directly to this message.</p>
          <p>&copy; ${new Date().getFullYear()} David's Salon. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  const textContent = `
    Account Activated - David's Salon Management System
    
    Dear ${displayName || 'User'},
    
    Great news! Your account has been activated.
    
    You can now access the David's Salon Management System with your email: ${email}
    
    If you have any questions or need assistance, please contact your administrator.
    
    Best regards,
    The David's Salon Team
    
    ---
    This is an automated email. Please do not reply directly to this message.
    © ${new Date().getFullYear()} David's Salon. All rights reserved.
  `;

  return await sendEmail({
    to: email,
    subject: 'Account Activated - David\'s Salon',
    text: textContent,
    html: htmlContent
  });
};

/**
 * Send account deactivation notification email
 * @param {Object} data - { email, displayName }
 * @returns {Promise<{success: boolean, error?: string}>}
 */
export const sendAccountDeactivatedEmail = async ({ email, displayName }) => {
  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background-color: #160B53; color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
        .content { padding: 30px; background-color: #f9fafb; border-radius: 0 0 8px 8px; }
        .warning { background-color: #fee2e2; border-left: 4px solid #ef4444; padding: 15px; margin: 20px 0; }
        .footer { text-align: center; padding: 20px; color: #666; font-size: 0.9em; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Account Deactivated</h1>
        </div>
        <div class="content">
          <p>Dear ${displayName || 'User'},</p>
          
          <div class="warning">
            <p><strong>Notice:</strong> Your account has been deactivated.</p>
          </div>
          
          <p>Your access to the David's Salon Management System has been temporarily suspended.</p>
          
          <p>If you believe this is an error or have any questions, please contact your administrator immediately.</p>
          
          <p>Best regards,<br>
          <strong>The David's Salon Team</strong></p>
        </div>
        <div class="footer">
          <p>This is an automated email. Please do not reply directly to this message.</p>
          <p>&copy; ${new Date().getFullYear()} David's Salon. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  const textContent = `
    Account Deactivated - David's Salon Management System
    
    Dear ${displayName || 'User'},
    
    Notice: Your account has been deactivated.
    
    Your access to the David's Salon Management System has been temporarily suspended.
    
    If you believe this is an error or have any questions, please contact your administrator immediately.
    
    Best regards,
    The David's Salon Team
    
    ---
    This is an automated email. Please do not reply directly to this message.
    © ${new Date().getFullYear()} David's Salon. All rights reserved.
  `;

  return await sendEmail({
    to: email,
    subject: 'Account Deactivated - David\'s Salon',
    text: textContent,
    html: htmlContent
  });
};

/**
 * Send profile update notification email
 * @param {Object} data - { email, firstName, lastName, changes, changedFields }
 * @returns {Promise<{success: boolean, error?: string}>}
 */
export const sendProfileUpdateEmail = async ({ email, firstName, lastName, changes, changedFields }) => {
  // Build changes list
  const changesList = changedFields.map(field => {
    const change = changes[field];
    if (!change) return '';
    
    const fieldLabel = field.charAt(0).toUpperCase() + field.slice(1).replace(/([A-Z])/g, ' $1');
    const fromValue = change.from !== null && change.from !== undefined ? String(change.from) : 'Not set';
    const toValue = change.to !== null && change.to !== undefined ? String(change.to) : 'Not set';
    
    return `<li><strong>${fieldLabel}:</strong> ${fromValue} → ${toValue}</li>`;
  }).filter(Boolean).join('');

  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background-color: #160B53; color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
        .content { padding: 30px; background-color: #f9fafb; border-radius: 0 0 8px 8px; }
        .info { background-color: #dbeafe; border-left: 4px solid #3b82f6; padding: 15px; margin: 20px 0; }
        .changes-list { list-style: none; padding: 0; }
        .changes-list li { padding: 8px 0; border-bottom: 1px solid #e5e7eb; }
        .footer { text-align: center; padding: 20px; color: #666; font-size: 0.9em; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Profile Updated</h1>
        </div>
        <div class="content">
          <p>Dear ${firstName || ''} ${lastName || ''},</p>
          
          <p>Your profile information has been updated in the David's Salon Management System.</p>
          
          <div class="info">
            <p><strong>Changes made to your account:</strong></p>
            <ul class="changes-list">
              ${changesList || '<li>No specific changes listed</li>'}
            </ul>
          </div>
          
          <p>If you did not make these changes or have any concerns, please contact your administrator immediately.</p>
          
          <p>Best regards,<br>
          <strong>The David's Salon Team</strong></p>
        </div>
        <div class="footer">
          <p>This is an automated email. Please do not reply directly to this message.</p>
          <p>&copy; ${new Date().getFullYear()} David's Salon. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  const textContent = `
    Profile Updated - David's Salon Management System
    
    Dear ${firstName || ''} ${lastName || ''},
    
    Your profile information has been updated in the David's Salon Management System.
    
    Changes made to your account:
    ${changedFields.map(field => {
      const change = changes[field];
      if (!change) return '';
      const fieldLabel = field.charAt(0).toUpperCase() + field.slice(1).replace(/([A-Z])/g, ' $1');
      const fromValue = change.from !== null && change.from !== undefined ? String(change.from) : 'Not set';
      const toValue = change.to !== null && change.to !== undefined ? String(change.to) : 'Not set';
      return `- ${fieldLabel}: ${fromValue} → ${toValue}`;
    }).filter(Boolean).join('\n')}
    
    If you did not make these changes or have any concerns, please contact your administrator immediately.
    
    Best regards,
    The David's Salon Team
    
    ---
    This is an automated email. Please do not reply directly to this message.
    © ${new Date().getFullYear()} David's Salon. All rights reserved.
  `;

  return await sendEmail({
    to: email,
    subject: 'Profile Updated - David\'s Salon',
    text: textContent,
    html: htmlContent
  });
};

/**
 * Send password reset email with new passwords
 * @param {Object} data - { email, firstName, lastName, rolePasswords }
 * @returns {Promise<{success: boolean, error?: string}>}
 */
export const sendPasswordResetEmail = async ({ email, firstName, lastName, rolePasswords }) => {
  // Build password list
  const passwordList = Object.entries(rolePasswords || {}).map(([role, password]) => {
    const roleLabel = role.charAt(0).toUpperCase() + role.slice(1).replace(/([A-Z])/g, ' $1');
    return `<li><strong>${roleLabel}:</strong> <code style="background-color: #f3f4f6; padding: 4px 8px; border-radius: 4px;">${password}</code></li>`;
  }).join('');

  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background-color: #160B53; color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
        .content { padding: 30px; background-color: #f9fafb; border-radius: 0 0 8px 8px; }
        .warning { background-color: #fef3c7; border-left: 4px solid #f59e0b; padding: 15px; margin: 20px 0; }
        .password-list { list-style: none; padding: 0; }
        .password-list li { padding: 12px 0; border-bottom: 1px solid #e5e7eb; }
        code { font-family: monospace; font-size: 14px; }
        .footer { text-align: center; padding: 20px; color: #666; font-size: 0.9em; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Password Reset</h1>
        </div>
        <div class="content">
          <p>Dear ${firstName || ''} ${lastName || ''},</p>
          
          <p>Your password(s) have been reset. Here are your new passwords:</p>
          
          <div class="warning">
            <p><strong>Your New Passwords:</strong></p>
            <ul class="password-list">
              ${passwordList || '<li>No passwords provided</li>'}
            </ul>
            <p><strong>Important:</strong> Please change your password(s) after logging in for security purposes.</p>
          </div>
          
          <p>You can log in using your email address: <strong>${email}</strong></p>
          
          <p>If you did not request this password reset, please contact your administrator immediately.</p>
          
          <p>Best regards,<br>
          <strong>The David's Salon Team</strong></p>
        </div>
        <div class="footer">
          <p>This is an automated email. Please do not reply directly to this message.</p>
          <p>&copy; ${new Date().getFullYear()} David's Salon. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  const textContent = `
    Password Reset - David's Salon Management System
    
    Dear ${firstName || ''} ${lastName || ''},
    
    Your password(s) have been reset. Here are your new passwords:
    
    ${Object.entries(rolePasswords || {}).map(([role, password]) => {
      const roleLabel = role.charAt(0).toUpperCase() + role.slice(1).replace(/([A-Z])/g, ' $1');
      return `${roleLabel}: ${password}`;
    }).join('\n')}
    
    Important: Please change your password(s) after logging in for security purposes.
    
    You can log in using your email address: ${email}
    
    If you did not request this password reset, please contact your administrator immediately.
    
    Best regards,
    The David's Salon Team
    
    ---
    This is an automated email. Please do not reply directly to this message.
    © ${new Date().getFullYear()} David's Salon. All rights reserved.
  `;

  return await sendEmail({
    to: email,
    subject: 'Password Reset - David\'s Salon',
    text: textContent,
    html: htmlContent
  });
};

/**
 * Send promotion email to client
 * @param {Object} promotion - Promotion object { title, description, discountType, discountValue, startDate, endDate, promotionCode }
 * @param {Object} client - Client object { email, firstName, lastName }
 * @returns {Promise<{success: boolean, error?: string}>}
 */
export const sendPromotionEmail = async (promotion, client) => {
  // Format dates
  const formatDate = (date) => {
    if (!date) return 'N/A';
    const d = date?.toDate ? date.toDate() : new Date(date);
    return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  // Format discount display
  const discountDisplay = promotion.discountType === 'percentage'
    ? `${promotion.discountValue}% OFF`
    : `₱${promotion.discountValue} OFF`;

  // Build client name
  const clientName = client.firstName && client.lastName
    ? `${client.firstName} ${client.lastName}`
    : client.firstName || client.lastName || 'Valued Client';

  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background-color: #160B53; color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
        .content { padding: 30px; background-color: #f9fafb; border-radius: 0 0 8px 8px; }
        .promotion-box { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; border-radius: 8px; margin: 20px 0; text-align: center; }
        .discount { font-size: 48px; font-weight: bold; margin: 10px 0; }
        .promotion-code { background-color: rgba(255, 255, 255, 0.2); padding: 10px 20px; border-radius: 6px; display: inline-block; margin: 15px 0; font-family: monospace; font-size: 18px; font-weight: bold; }
        .info-box { background-color: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0; }
        .info-box p { margin: 8px 0; }
        .button { display: inline-block; padding: 12px 30px; background-color: #160B53; color: white; text-decoration: none; border-radius: 6px; margin: 20px 0; }
        .button:hover { background-color: #12094A; }
        .footer { text-align: center; padding: 20px; color: #666; font-size: 0.9em; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🎉 Special Promotion!</h1>
        </div>
        <div class="content">
          <p>Dear ${clientName},</p>
          
          <p>We're excited to share an exclusive promotion with you!</p>
          
          <div class="promotion-box">
            <h2 style="margin-top: 0; font-size: 28px;">${promotion.title || 'Special Offer'}</h2>
            <div class="discount">${discountDisplay}</div>
            ${promotion.promotionCode ? `<div class="promotion-code">Code: ${promotion.promotionCode}</div>` : ''}
          </div>
          
          ${promotion.description ? `<p style="font-size: 16px; line-height: 1.8;">${promotion.description}</p>` : ''}
          
          <div class="info-box">
            <p><strong>📅 Valid From:</strong> ${formatDate(promotion.startDate)}</p>
            <p><strong>📅 Valid Until:</strong> ${formatDate(promotion.endDate)}</p>
            ${promotion.promotionCode ? `<p><strong>🎟️ Promotion Code:</strong> <code style="background-color: #e5e7eb; padding: 4px 8px; border-radius: 4px; font-family: monospace;">${promotion.promotionCode}</code></p>` : ''}
          </div>
          
          <p style="text-align: center;">
            <a href="#" class="button">Visit Us Today!</a>
          </p>
          
          <p style="color: #6b7280; font-size: 14px; margin-top: 30px;">
            Don't miss out on this amazing offer! Visit us soon to take advantage of this promotion.
          </p>
          
          <p>We look forward to seeing you!</p>
          
          <p>Best regards,<br>
          <strong>The David's Salon Team</strong></p>
        </div>
        <div class="footer">
          <p>This is an automated email. Please do not reply directly to this message.</p>
          <p>&copy; ${new Date().getFullYear()} David's Salon. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  const textContent = `
    Special Promotion - David's Salon
    
    Dear ${clientName},
    
    We're excited to share an exclusive promotion with you!
    
    ${promotion.title || 'Special Offer'}
    ${discountDisplay}
    ${promotion.promotionCode ? `Promotion Code: ${promotion.promotionCode}` : ''}
    
    ${promotion.description || ''}
    
    Valid From: ${formatDate(promotion.startDate)}
    Valid Until: ${formatDate(promotion.endDate)}
    ${promotion.promotionCode ? `Promotion Code: ${promotion.promotionCode}` : ''}
    
    Don't miss out on this amazing offer! Visit us soon to take advantage of this promotion.
    
    We look forward to seeing you!
    
    Best regards,
    The David's Salon Team
    
    ---
    This is an automated email. Please do not reply directly to this message.
    © ${new Date().getFullYear()} David's Salon. All rights reserved.
  `;

  return await sendEmail({
    to: client.email,
    subject: `🎉 Special Promotion: ${promotion.title || 'Exclusive Offer'} - David's Salon`,
    text: textContent,
    html: htmlContent
  });
};

