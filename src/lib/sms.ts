export async function sendOtpSms(
  phone: string,
  code: string
): Promise<{ success: boolean; devOtp?: string }> {
  const provider = process.env.SMS_PROVIDER || "console";

  if (provider === "msg91" && process.env.MSG91_AUTH_KEY && process.env.MSG91_TEMPLATE_ID) {
    try {
      const mobile = phone.replace(/\D/g, "");
      const res = await fetch("https://control.msg91.com/api/v5/otp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          authkey: process.env.MSG91_AUTH_KEY,
        },
        body: JSON.stringify({
          template_id: process.env.MSG91_TEMPLATE_ID,
          mobile,
          otp: code,
        }),
      });
      return { success: res.ok };
    } catch {
      return { success: false };
    }
  }

  console.info(`[OTP-DEV] Mobile: ${phone} | Code: ${code}`);
  return {
    success: true,
    ...(process.env.NODE_ENV !== "production" ? { devOtp: code } : {}),
  };
}
