export const sendWelcomeEmail = async (userId: number, email: string) => {
  console.log('----------------------------------------');
  console.log(`[EMAIL DISPATCH] To: ${email}`);
  console.log(`Subject: Welcome to our platform!`);
  console.log(`Body: Hello user ${userId}, thanks for joining.`);
  console.log('----------------------------------------');
};
