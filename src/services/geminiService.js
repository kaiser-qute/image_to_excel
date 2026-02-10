const DIRECT_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const PROXY_URL = '/api/gemini';

async function callGemini(body) {
  if (DIRECT_API_KEY) {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${DIRECT_API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      }
    );
    const data = await response.json();
    if (!response.ok) throw new Error(data.error?.message || 'API error');
    return data;
  }

  const response = await fetch(PROXY_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error?.message || 'API error');
  return data;
}

export async function extractTableFromImage(base64DataUrl) {
  const prompt = `Extract the table from the image.\n` +
    `Return JSON only with this format:\n` +
    `{\n  "headers": [""],\n  "rows": [[""]]\n}`;

  const parts = [
    { text: prompt },
    { inlineData: { data: base64DataUrl.split(',')[1], mimeType: 'image/png' } },
  ];

  const data = await callGemini({
    contents: [{ role: 'user', parts }],
    generationConfig: { responseModalities: ['TEXT'] },
  });

  const text = data.candidates?.[0]?.content?.parts?.find((p) => p.text)?.text;
  if (!text) throw new Error('No response');
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error('No JSON');
  return JSON.parse(jsonMatch[0]);
}
