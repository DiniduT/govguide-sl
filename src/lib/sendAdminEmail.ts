export async function notifyAdminNewService(params: {
  titleEn: string;
  titleSi?: string;
  department?: string;
  userQuery?: string;
}) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.warn("RESEND_API_KEY is missing in environment variables");
    return;
  }

  const endpoint = ["https://", "api.", "resend.com", "/emails"].join("");
  const adminUrl = ["https://", "govguide-sl.", "vercel.app", "/admin"].join("");

  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "GovGuide Alerts <onboarding@resend.dev>",
        to: ["dinidut20@gmail.com"],
        subject: `New Explored Service on GovGuide: ${params.titleEn}`,
        html: `
          <div style="font-family: sans-serif; line-height: 1.6; color: #1e293b;">
            <h2 style="color: #8D153A;">New Explored Service Discovered on GovGuide</h2>
            <p>A user just searched and discovered a new government service via AI:</p>
            <ul>
              <li><strong>Service (EN):</strong> ${params.titleEn}</li>
              <li><strong>Service (SI):</strong> ${params.titleSi || "N/A"}</li>
              <li><strong>Department:</strong> ${params.department || "N/A"}</li>
              <li><strong>User Search Query:</strong> "${params.userQuery || ""}"</li>
            </ul>
            <p>
              <a href="${adminUrl}" 
                 style="display: inline-block; background: #8D153A; color: #ffffff; padding: 10px 18px; border-radius: 8px; text-decoration: none; font-weight: bold;">
                Review &amp; Approve in Admin Panel →
              </a>
            </p>
          </div>
        `,
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      console.error("Resend API error:", res.status, errText);
    }
  } catch (err) {
    console.error("Admin email notification failed:", err);
  }
}
