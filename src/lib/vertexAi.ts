import { GoogleGenAI, Type } from "@google/genai";

export interface VertexAiRequestConfig {
  contents: any;
  config?: any;
  model?: string;
}

export function buildVertexClientConfig(project: string, location: string) {
  return {
    vertexai: true,
    project,
    location,
  };
}

export function extractVertexResponseText(response: any): string {
  const candidateParts = response?.response?.candidates?.[0]?.content?.parts || response?.candidates?.[0]?.content?.parts;
  if (Array.isArray(candidateParts)) {
    const text = candidateParts
      .map((part: any) => part?.text || "")
      .join("")
      .trim();

    if (text) {
      return text;
    }
  }

  return typeof response === "string" ? response : JSON.stringify(response ?? {});
}

function normalizeContents(contents: any): any {
  if (typeof contents === "string") {
    return [{ role: "user", parts: [{ text: contents }] }];
  }

  if (Array.isArray(contents)) {
    return contents.map((item: any) => {
      if (typeof item === "string") {
        return { role: "user", parts: [{ text: item }] };
      }

      if (item && typeof item === "object" && Array.isArray(item.parts)) {
        return item;
      }

      if (item && typeof item === "object" && item.content) {
        return {
          role: item.role || "user",
          parts: Array.isArray(item.content.parts) ? item.content.parts : [{ text: String(item.content) }],
        };
      }

      return {
        role: item?.role || "user",
        parts: [{ text: String(item ?? "") }],
      };
    });
  }

  if (contents && typeof contents === "object" && Array.isArray(contents.parts)) {
    return [{ role: contents.role || "user", parts: contents.parts }];
  }

  return [{ role: "user", parts: [{ text: String(contents ?? "") }] }];
}

export async function callVertexAi(requestConfig: VertexAiRequestConfig) {
  const project = process.env.GCP_PROJECT || process.env.GCP_PROJECT_ID || process.env.GOOGLE_CLOUD_PROJECT || process.env.VERTEX_PROJECT_ID || process.env.GOOGLE_CLOUD_PROJECT_ID;
  const location = process.env.LOCATION || process.env.GCP_LOCATION || process.env.GOOGLE_CLOUD_LOCATION || process.env.VERTEX_LOCATION || "asia-southeast1";

  if (!project) {
    throw new Error("Missing Google Cloud project configuration. Set GOOGLE_CLOUD_PROJECT_ID or GOOGLE_CLOUD_PROJECT to use Vertex AI.");
  }

  const ai = new GoogleGenAI(buildVertexClientConfig(project, location));

  let modelName = requestConfig.model || "gemini-2.5-flash";
  modelName = modelName.replace(/^publishers\/google\/models\//, "");

  const request: any = {
    model: modelName,
    contents: normalizeContents(requestConfig.contents),
    config: {
      systemInstruction: requestConfig.config?.systemInstruction,
    },
  };

  if (requestConfig.config?.responseMimeType || requestConfig.config?.responseSchema) {
    request.config.responseMimeType = requestConfig.config?.responseMimeType;
    request.config.responseSchema = requestConfig.config?.responseSchema;
  }

  const response = await ai.models.generateContent(request);
  const responseText = extractVertexResponseText(response);
  return { ...response, text: responseText };
}

export const SchemaType = {
  STRING: Type.STRING,
  NUMBER: Type.NUMBER,
  BOOLEAN: Type.BOOLEAN,
  OBJECT: Type.OBJECT,
  ARRAY: Type.ARRAY,
};
