export const sendEmail = async (to, subject, body) => {
  try {
    console.log('--- 📧 EMAIL SYSTEM ---');
    console.log(`TO: ${to}`);
    console.log(`SUBJECT: ${subject}`);
    console.log(`BODY: ${body}`);
    console.log('------------------------');

    return {
      success: true,
      message: 'Email simulated successfully',
    };
  } catch (err) {
    console.error('❌ Email sending failed:', err.message);

    return {
      success: false,
      error: err.message,
    };
  }
};