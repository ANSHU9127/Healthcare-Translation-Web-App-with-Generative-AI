export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", ["POST"]);
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return res
      .status(500)
      .json({ error: "OPENAI_API_KEY is not set on the server." });
  }

  try {
    const { text, sourceLang, targetLang } = req.body || {};

    if (!text || !text.trim()) {
      return res
        .status(400)
        .json({ error: "Missing text to translate in request body." });
    }

    const source = sourceLang || "en-US";
    const target = targetLang || "es-ES";

    const langLabel = (code) => {
      switch (code) {
        case "en-US":
          return "English";
        case "es-ES":
          return "Spanish";
        case "hi-IN":
          return "Hindi";
        case "ar-SA":
          return "Arabic";
        default:
          return code;
      }
    };

    const systemPrompt =
      "You are a medical translation assistant helping communication between patients and clinicians. " +
      "Keep translations clear, culturally appropriate, and medically accurate. " +
      "Preserve medical terminology and medication names precisely. " +
      "Translate from " +
      langLabel(source) +
      " to " +
      langLabel(target) +
      ". " +
      "Do not add explanations, only provide the translated sentence(s). " +
      "If the text seems to contain sensitive identifiers (names, phone numbers, addresses), translate them but do not infer or add extra details.";

    const userPrompt = 'Source text:\n"""' + text + '"""';

    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-4.1-mini",
        input: [
          {
            role: "system",
            content: systemPrompt,
          },
          {
            role: "user",
            content: userPrompt,
          },
        ],
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error("OpenAI API error:", errText);
      return res.status(500).json({
        error: "OpenAI translation failed.",
        details: errText,
      });
    }

    const data = await response.json();

    let translation = "";
    try {
      translation =
        data.output[0].content[0].text ||
        data.output[0].content[0].value ||
        "";
    } catch (e) {
      translation = "";
    }

    if (!translation) {
      return res
        .status(500)
        .json({ error: "No translation text returned from OpenAI." });
    }

    return res.status(200).json({ translation });
  } catch (err) {
    console.error("Translation handler error:", err);
    return res
      .status(500)
      .json({ error: "Internal server error during translation." });
  }
}
