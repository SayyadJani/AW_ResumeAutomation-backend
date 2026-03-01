import geminiModel from '../../config/gemini';
const pdf = require('pdf-parse');

export const extractTextFromPDF = async (buffer: Buffer): Promise<string> => {
  try {
    const data = await pdf(buffer);
    return data.text;
  } catch (error) {
    console.error('Error parsing PDF:', error);
    throw new Error('Failed to extract text from PDF');
  }
};

export const processResumeAnalysis = async (
  resumeText: string,
  targetRole: string
): Promise<any> => {
  const trimmedResume = resumeText.slice(0, 12000);

  const prompt = `
You are an expert HR recruiter and ATS simulation tool.
Return ONLY valid JSON strictly matching the schema below.

SCHEMA:
{
  "score": number,
  "potential": string,
  "matchRate": number,
  "skillsFound": number,
  "proficiency": [
    { "label": string, "score": number, "good": boolean, "desc": string }
  ],
  "fixes": [
    { "n": number, "title": string, "desc": string }
  ],
  "impactSummary": [
    { "label": string, "desc": string, "ok": boolean }
  ],
  "nextSteps": [ string ],
  "competencyMap": [ string ],
  "recruiterTip": string
}

Resume Text:
${trimmedResume}

Target Role: ${targetRole}
`;

  try {
    const result = await geminiModel.generateContent(prompt);

    let output = result.response.text().trim();

    output = output
      .replace(/^```json/, "")
      .replace(/^```/, "")
      .replace(/```$/, "")
      .trim();

    console.log("Gemini Raw Output:", output);

    return JSON.parse(output);
  } catch (error: any) {
    console.error("Gemini Analysis REAL Error:", error);
    throw new Error(`Failed to analyze resume: ${error.message}`);
  }
};
