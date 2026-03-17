
import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResponse } from "../types";

export async function analyzeBloodTestImage(imageSub: string): Promise<AnalysisResponse> {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `
    请分析提供的血常规 (CBC) 报告图像。
    1. 提取关键指标：WBC, RBC, HGB, HCT, MCV, MCH, MCHC, PLT, RET%, 和 NRBC。
    2. 识别危急值 (例如：HGB < 70 g/L 为危急，RBC < 3.5 为严重异常)。
    3. 如果存在贫血，请进行分类 (例如：正常细胞正色素性贫血)。
    4. 根据这些结果，提供关于可能潜在病情的结构化医学分析。
    5. 如果属于医疗紧急情况，请务必明确说明。
    
    请确保所有返回的 text、summary、description、recommendations 等字段均为中文。
    
    参考指标逻辑：
    - WBC: 白细胞
    - RBC: 红细胞
    - HGB: 血红蛋白
    - HCT: 红细胞压积
    - MCV: 平均红细胞体积
    - MCH: 平均血红蛋白含量
    - RET%: 网织红细胞百分比
    - NRBC: 有核红细胞

    按照提供的 JSON 模式返回结果。
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: [
      {
        parts: [
          { inlineData: { mimeType: 'image/png', data: imageSub } },
          { text: prompt }
        ]
      }
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          summary: { type: Type.STRING, description: "分析总结 (中文)" },
          abnormalities: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                parameter: { type: Type.STRING, description: "指标名称 (例如：血红蛋白)" },
                value: { type: Type.STRING, description: "数值" },
                level: { type: Type.STRING, description: "级别: normal, warning, critical" },
                description: { type: Type.STRING, description: "临床意义简述 (中文)" }
              },
              required: ["parameter", "value", "level", "description"]
            }
          },
          differential_diagnosis: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "鉴别诊断建议 (中文)"
          },
          recommendations: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "后续行动建议 (中文)"
          },
          classification: { type: Type.STRING, description: "病情分类 (例如：重度贫血)" }
        },
        required: ["summary", "abnormalities", "differential_diagnosis", "recommendations", "classification"]
      }
    }
  });

  return JSON.parse(response.text.trim());
}
