import { genkit } from "genkit";
import { googleAI, gemini15Pro } from "@genkit-ai/googleai";

const ai = genkit({
  plugins: [googleAI()],
  model: gemini15Pro,
});

async function run() {
  const result = await ai.generate({
    prompt: "Explain IoT devices in simple words",
  });

  console.log(result.text());
}

run();


