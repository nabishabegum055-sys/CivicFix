import { GoogleGenAI } from '@google/genai';

export interface IAiAnalysisResult {
  suggestedCategory: string;
  suggestedTitle: string;
  severity: 'Low' | 'Medium' | 'High' | 'Critical';
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
  priorityScore: number;
  suggestedDepartment: string;
  summary: string;
  safetyRisk: boolean;
  confidence: number;
}

export async function analyzeCivicIssue(
  title: string,
  description: string,
  categoryHint?: string,
  imageBase64?: string
): Promise<IAiAnalysisResult> {
  const apiKey = process.env.GEMINI_API_KEY;

  if (apiKey) {
    try {
      const ai = new GoogleGenAI({ apiKey });

      const prompt = `You are the CivicFix AI civic intelligence triage assistant for municipal operations.
Analyze the following civic issue report submitted by a citizen:

Title: "${title || 'Untitled'}"
Description: "${description || 'No description'}"
Category Hint: "${categoryHint || 'None'}"

Perform automated municipal classification and respond STRICTLY with a valid JSON object matching this schema:
{
  "suggestedCategory": "Pothole" | "Road Damage" | "Garbage" | "Water Leakage" | "Drainage" | "Broken Streetlight" | "Electricity" | "Fallen Tree" | "Public Property Damage" | "Other",
  "suggestedTitle": "Short, clear professional title (max 8 words)",
  "severity": "Low" | "Medium" | "High" | "Critical",
  "priority": "Low" | "Medium" | "High" | "Critical",
  "suggestedDepartment": "Road Maintenance" | "Water & Sanitation" | "Solid Waste Management" | "Electrical & Lighting" | "Parks & Public Amenities",
  "summary": "1-2 sentence municipal summary of the civic hazard and required repair",
  "safetyRisk": true | false,
  "confidence": number between 75 and 99
}

Analyze realistic urgency: live electrical wires, sewer cave-ins, and deep potholes on main roads are High/Critical. Overflowing litter is Medium. Damaged benches are Low.`;

      const contents: any[] = [];
      if (imageBase64 && imageBase64.startsWith('data:image')) {
        const mimeType = imageBase64.substring(imageBase64.indexOf(':') + 1, imageBase64.indexOf(';'));
        const base64Data = imageBase64.split(',')[1];
        contents.push({
          inlineData: {
            mimeType,
            data: base64Data,
          },
        });
      }
      contents.push(prompt);

      const response = await ai.models.generateContent({
        model: 'gemini-3.7-flash',
        contents,
        config: {
          responseMimeType: 'application/json',
          temperature: 0.2,
        },
      });

      const text = response.text?.trim() || '';
      const parsed = JSON.parse(text);

      // Compute priority score
      let baseScore = 50;
      if (parsed.severity === 'Critical') baseScore = 90;
      else if (parsed.severity === 'High') baseScore = 75;
      else if (parsed.severity === 'Medium') baseScore = 55;
      else baseScore = 35;

      if (parsed.safetyRisk) baseScore = Math.min(100, baseScore + 10);

      return {
        suggestedCategory: parsed.suggestedCategory || 'Other',
        suggestedTitle: parsed.suggestedTitle || title || 'Civic Infrastructure Issue',
        severity: parsed.severity || 'Medium',
        priority: parsed.priority || 'Medium',
        priorityScore: baseScore,
        suggestedDepartment: parsed.suggestedDepartment || 'Road Maintenance',
        summary: parsed.summary || 'Municipal maintenance review requested.',
        safetyRisk: !!parsed.safetyRisk,
        confidence: parsed.confidence || 92,
      };
    } catch (err: any) {
      console.warn('[CivicFix Gemini AI] API fallback triggered:', err.message);
    }
  }

  // Smart Heuristic NLP Fallback (when API key is absent or in offline demo mode)
  const fullText = `${title} ${description} ${categoryHint}`.toLowerCase();

  let category = 'Other';
  let department = 'Road Maintenance';
  let severity: 'Low' | 'Medium' | 'High' | 'Critical' = 'Medium';
  let safetyRisk = false;
  let summary = 'Reported civic issue requiring municipal verification and scheduling.';

  if (fullText.includes('pothole') || fullText.includes('crater') || fullText.includes('asphalt') || fullText.includes('road')) {
    category = fullText.includes('pothole') ? 'Pothole' : 'Road Damage';
    department = 'Road Maintenance';
    severity = fullText.includes('deep') || fullText.includes('accident') || fullText.includes('severe') ? 'High' : 'Medium';
    safetyRisk = severity === 'High';
    summary = 'Road cavity or surface structural deterioration requiring asphalt patching.';
  } else if (fullText.includes('water') || fullText.includes('leak') || fullText.includes('burst') || fullText.includes('pipe')) {
    category = 'Water Leakage';
    department = 'Water & Sanitation';
    severity = fullText.includes('burst') || fullText.includes('flooding') ? 'Critical' : 'High';
    safetyRisk = true;
    summary = 'Potable water supply or distribution pipeline leak requiring hydraulic valve crew.';
  } else if (fullText.includes('drain') || fullText.includes('sewer') || fullText.includes('manhole') || fullText.includes('overflow')) {
    category = 'Drainage';
    department = 'Water & Sanitation';
    severity = 'High';
    safetyRisk = true;
    summary = 'Storm drain or sewer blockage posing local waterlogging and hygiene concerns.';
  } else if (fullText.includes('garbage') || fullText.includes('trash') || fullText.includes('waste') || fullText.includes('dump')) {
    category = 'Garbage';
    department = 'Solid Waste Management';
    severity = fullText.includes('toxic') || fullText.includes('burning') ? 'High' : 'Medium';
    safetyRisk = fullText.includes('toxic');
    summary = 'Solid waste overflow requiring compactor truck dispatch and area sanitization.';
  } else if (fullText.includes('light') || fullText.includes('dark') || fullText.includes('lamp') || fullText.includes('bulb')) {
    category = 'Broken Streetlight';
    department = 'Electrical & Lighting';
    severity = 'Medium';
    safetyRisk = true;
    summary = 'Streetlight illumination outage affecting pedestrian visibility.';
  } else if (fullText.includes('electric') || fullText.includes('wire') || fullText.includes('shock') || fullText.includes('spark') || fullText.includes('transformer')) {
    category = 'Electricity';
    department = 'Electrical & Lighting';
    severity = 'Critical';
    safetyRisk = true;
    summary = 'High-hazard electrical or live wire exposure requiring immediate grid isolation.';
  } else if (fullText.includes('tree') || fullText.includes('branch') || fullText.includes('fallen') || fullText.includes('bough')) {
    category = 'Fallen Tree';
    department = 'Parks & Public Amenities';
    severity = fullText.includes('block') || fullText.includes('crush') ? 'High' : 'Medium';
    safetyRisk = true;
    summary = 'Fallen arboriculture obstruction requiring chainsaw clearance and debris removal.';
  } else if (fullText.includes('bench') || fullText.includes('park') || fullText.includes('sign') || fullText.includes('vandal')) {
    category = 'Public Property Damage';
    department = 'Parks & Public Amenities';
    severity = 'Low';
    safetyRisk = false;
    summary = 'Public infrastructure amenity maintenance or fixture repair requested.';
  }

  let baseScore = severity === 'Critical' ? 92 : severity === 'High' ? 78 : severity === 'Medium' ? 58 : 38;
  if (safetyRisk) baseScore += 5;

  return {
    suggestedCategory: category,
    suggestedTitle: title || `${category} on Public Roadway`,
    severity,
    priority: severity,
    priorityScore: Math.min(100, baseScore),
    suggestedDepartment: department,
    summary,
    safetyRisk,
    confidence: 88,
  };
}
