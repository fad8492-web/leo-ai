const MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

exports.handler = async function (event) {
  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 204, headers: corsHeaders(), body: "" };
  }
  if (event.httpMethod !== "POST") {
    return json(405, { error: "Kaedah permintaan tidak dibenarkan." });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return json(503, { error: "Kunci AI belum dipasang pada tetapan Netlify." });
  }

  let body;
  try {
    body = JSON.parse(event.body || "{}");
  } catch (_) {
    return json(400, { error: "Format mesej tidak sah." });
  }

  const incoming = Array.isArray(body.messages) ? body.messages : [];
  const messages = incoming
    .filter(m => m && ["user", "assistant"].includes(m.role) && typeof m.content === "string")
    .slice(-20)
    .map(m => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content.slice(0, 8000) }]
    }));

  if (!messages.length || messages[messages.length - 1].role !== "user") {
    return json(400, { error: "Sila hantar mesej terlebih dahulu." });
  }

  const systemInstruction = [
    "Nama anda LEO, teman AI peribadi pengguna.",
    "Balas secara mesra, jelas, semula jadi dan membantu.",
    "Gunakan bahasa yang pengguna gunakan. Fahami Bahasa Melayu Malaysia termasuk gaya percakapan Sabah, Bahasa Indonesia dan campuran bahasa.",
    "Jangan mendakwa mempunyai akses kamera, lokasi, internet, aplikasi, fail atau peranti melainkan fungsi itu benar-benar disediakan dalam permintaan semasa.",
    "Jika tidak pasti atau maklumat mungkin berubah, nyatakan batasan dengan jujur.",
    "Utamakan jawapan ringkas tetapi lengkap. Tanya satu soalan sahaja jika maklumat penting tidak mencukupi."
  ].join(" ");

  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const upstream = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemInstruction }] },
        contents: messages,
        generationConfig: { temperature: 0.8, maxOutputTokens: 1200 }
      })
    });

    const result = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      const detail = result?.error?.message || "Pembekal AI tidak dapat memproses permintaan.";
      return json(upstream.status === 429 ? 429 : 502, {
        error: upstream.status === 429
          ? "Kuota AI buat sementara waktu sudah digunakan. Cuba lagi kemudian."
          : `Sambungan pembekal AI gagal: ${detail}`
      });
    }

    const reply = (result.candidates?.[0]?.content?.parts || [])
      .map(p => p.text || "")
      .join("")
      .trim();

    if (!reply) return json(502, { error: "LEO menerima jawapan kosong daripada model AI." });
    return json(200, { reply, model: MODEL });
  } catch (_) {
    return json(502, { error: "Rangkaian ke enjin AI terganggu. Cuba lagi." });
  }
};

function corsHeaders() {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Allow-Methods": "POST, OPTIONS"
  };
}
function json(statusCode, data) {
  return {
    statusCode,
    headers: { "Content-Type": "application/json; charset=utf-8", ...corsHeaders() },
    body: JSON.stringify(data)
  };
}
