// lib/sms.js
// SMS integration with Africa's Talking

// Temporarily disable SMS for development
const SMS_ENABLED = false; // Set to true when you have AT credentials

let sms;
if (SMS_ENABLED && process.env.AFRICAS_TALKING_API_KEY && process.env.AFRICAS_TALKING_USERNAME) {
  const AfricasTalking = require('africastalking');
  const africastalking = AfricasTalking({
    apiKey: process.env.AFRICAS_TALKING_API_KEY,
    username: process.env.AFRICAS_TALKING_USERNAME
  });
  sms = africastalking.SMS;
}

/**
 * Send check-in confirmation SMS
 */
export async function sendCheckInSMS(phoneNumber, memberName, churchName) {
  // If SMS is disabled, just log and return success
  if (!SMS_ENABLED) {
    console.log(`[SMS Disabled] Would send to ${phoneNumber}: Hi ${memberName}! Your attendance at ${churchName} has been marked.`);
    return { success: true, message: 'SMS disabled in development' };
  }

  try {
    const message = `✅ Hi ${memberName}! Your attendance at ${churchName} has been marked. God bless you! 🙏`;
    
    const result = await sms.send({
      to: [phoneNumber],
      message: message,
      from: 'ATTENDEASE' // Your sender ID (needs approval from AT)
    });
    
    console.log('SMS sent successfully:', result);
    return { success: true, data: result };
    
  } catch (error) {
    console.error('Error sending SMS:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Send welcome SMS to new members
 */
export async function sendWelcomeSMS(phoneNumber, memberName, churchName) {
  if (!SMS_ENABLED) {
    console.log(`[SMS Disabled] Would send welcome to ${phoneNumber}: Welcome ${memberName} to ${churchName}!`);
    return { success: true, message: 'SMS disabled in development' };
  }

  try {
    const message = `🙏 Welcome to ${churchName}, ${memberName}! We're glad to have you. Your attendance has been recorded. See you next time!`;
    
    const result = await sms.send({
      to: [phoneNumber],
      message: message
    });
    
    return { success: true, data: result };
    
  } catch (error) {
    console.error('Error sending welcome SMS:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Send follow-up SMS to absent members
 */
export async function sendFollowUpSMS(phoneNumber, memberName, churchName) {
  if (!SMS_ENABLED) {
    console.log(`[SMS Disabled] Would send follow-up to ${phoneNumber}`);
    return { success: true, message: 'SMS disabled in development' };
  }

  try {
    const message = `Hi ${memberName}, we missed you at ${churchName}! Hope everything is okay. We'd love to see you soon! 🙏`;
    
    const result = await sms.send({
      to: [phoneNumber],
      message: message
    });
    
    return { success: true, data: result };
    
  } catch (error) {
    console.error('Error sending follow-up SMS:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Send bulk SMS to multiple members
 */
export async function sendBulkSMS(phoneNumbers, message) {
  if (!SMS_ENABLED) {
    console.log(`[SMS Disabled] Would send bulk SMS to ${phoneNumbers.length} numbers`);
    return { success: true, message: 'SMS disabled in development' };
  }

  try {
    const result = await sms.send({
      to: phoneNumbers, // Array of phone numbers
      message: message
    });
    
    return { success: true, data: result };
    
  } catch (error) {
    console.error('Error sending bulk SMS:', error);
    return { success: false, error: error.message };
  }
}