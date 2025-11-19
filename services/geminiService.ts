import { ConicType, ConicTypeCN, GeminiResponse } from '../types';

// 从环境变量获取配置
const OPENAI_BASE_URL = process.env.OPENAI_BASE_URL || 'https://openrouter.ai/api/v1';
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;

export const fetchConicExplanation = async (conicType: ConicType): Promise<GeminiResponse> => {
  try {
    const model = "openai/gpt-5.1";
    const typeNameCN = ConicTypeCN[conicType];
    
    const prompt = `请用中文解释几何图形 "${typeNameCN}"。特别是它是如何通过平面截取圆锥而形成的（圆锥曲线定义）。内容需要通俗易懂，适合学生观看。`;

    const response = await fetch(`${OPENAI_BASE_URL}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: model,
        messages: [
          {
            role: "system",
            content: "你是一位风趣幽默的数学老师，擅长用简单的语言解释复杂的几何概念。请返回JSON格式，包含以下字段：title（图形的中文名称）、explanation（解释截面与圆锥的关系）、realWorldExample（生活中的实际例子）、equation（标准方程形式）。"
          },
          {
            role: "user",
            content: prompt
          }
        ],
        response_format: { type: "json_object" },
        reasoning_effort: "minimal"
      })
    });

    if (!response.ok) {
      throw new Error(`API request failed: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    const text = data.choices?.[0]?.message?.content;
    
    if (!text) throw new Error("No response text");
    
    return JSON.parse(text) as GeminiResponse;

  } catch (error) {
    console.error("OpenAI API Error:", error);
    // Fallback content in case of API failure
    return {
      title: ConicTypeCN[conicType],
      explanation: "圆锥曲线是平面与双圆锥相交形成的曲线。包括圆、椭圆、抛物线和双曲线。",
      realWorldExample: "数据不可用 (请检查 API Key)",
      equation: "Unavailable"
    };
  }
};