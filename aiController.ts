import { Request, Response } from 'express';
import { analyzeCivicIssue } from '../services/geminiService.js';

export async function analyzeIssue(req: Request, res: Response) {
  try {
    const { title, description, category, imageBase64 } = req.body;

    const analysis = await analyzeCivicIssue(
      title || '',
      description || '',
      category || '',
      imageBase64
    );

    return res.json({
      success: true,
      analysis,
    });
  } catch (error: any) {
    console.error('analyzeIssue error:', error);
    return res.status(500).json({
      success: false,
      message: 'AI analysis encountered an error.',
      error: error.message,
    });
  }
}
