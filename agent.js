import { GoogleGenerativeAI } from "@google/generative-ai";
import * as fs from "fs";
import * as path from "path";
import * as readline from "readline";

//color declaration
const colors = {
  reset: "\x1b[0m",
  bright: "\x1b[1m",
  dim: "\x1b[2m",
  cyan: "\x1b[36m",
  green: "\x1b[32m",
  yellow: "\x1b[33m",
  blue: "\x1b[34m",
  magenta: "\x1b[35m",
  red: "\x1b[31m",
  white: "\x1b[37m",
};
console.log("\x1b[31mHello\x1b[0m");
const c = (color, text) => `${colors[color]}${text}${colors.reset}`;
const bold = (text) => `${colors.bright}${text}${colors.reset}`;

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const modelName = process.env.GEMINI_MODEL || "gemini-2.0-flash-lite";

function formatGeminiError(error) {
  const rawMessage = error?.message || String(error);

  if (rawMessage.includes("429 Too Many Requests") && rawMessage.includes("quota")) {
    return [
      "Gemini quota error:",
      `- Model: ${modelName}`,
      "- This API key's project is being treated as Free Tier and currently has an effective quota of 0.",
      "- Creating a new key does not help if the linked Google Cloud project/account is still not eligible for free usage or paid billing is not active on that project.",
      "- Check Google AI Studio > Usage and Billing for the exact project tied to this key.",
      "- If needed, enable billing or switch to a project that already has paid tier access.",
      "- You can also try another model with: export GEMINI_MODEL=gemini-2.5-flash",
    ].join("\n");
  }

  return rawMessage;
}

const toolDefinitions = {
  functionDeclarations: [
    {
      name: "read_file",
      description: "Read the contents of a file from the current directory.",
      parameters: {
        type: "OBJECT",
        properties: {
          filename: {
            type: "STRING",
            description: "The name of the file to read (e.g., index.js)",
          },
        },
        required: ["filename"],
      },
    },
    {
      name: "write_file",
      description: "Write or create a file with the given content.",
      parameters: {
        type: "OBJECT",
        properties: {
          filename: {
            type: "STRING",
            description: "The name of the file to write (e.g., solution.js)",
          },
          content: {
            type: "STRING",
            description: "The full content to write to the file",
          },
        },
        required: ["filename", "content"],
      },
    },
    {
      name: "list_files",
      description: "List all files in the current working directory.",
      parameters: {
        type: "OBJECT",
        properties: {},
      },
    },
  ],
};

// ─── Tool Execution ────────────────────────────────────────────────────────────
function executeTool(toolName, toolInput) {
  switch (toolName) {
    case "read_file": {
      const filePath = path.join(process.cwd(), toolInput.filename);
      if (!fs.existsSync(filePath)) {
        return `Error: File "${toolInput.filename}" does not exist.`;
      }
      const content = fs.readFileSync(filePath, "utf-8");
      console.log(c("blue", `  📖 Reading file: `) + c("cyan", toolInput.filename));
      return content;
    }
    case "write_file": {
      const filePath = path.join(process.cwd(), toolInput.filename);
      fs.writeFileSync(filePath, toolInput.content, "utf-8");
      console.log(c("green", `  💾 File saved: `) + c("cyan", toolInput.filename));
      return `Successfully wrote ${toolInput.content.length} characters to "${toolInput.filename}"`;
    }
    case "list_files": {
      const files = fs
        .readdirSync(process.cwd())
        .filter((f) => !f.startsWith(".") && f !== "node_modules");
      console.log(c("blue", `  📁 Listing files in current directory`));
      return `Files in current directory:\n${files.map((f) => `  - ${f}`).join("\n")}`;
    }
    default:
      return `Error: Unknown tool "${toolName}"`;
  }
}

async function runAgent(userTask) {
  console.log("\n" + c("magenta", "━".repeat(60)));
  console.log(bold(c("magenta", "  🤖 Agent starting task...")));
  console.log(c("magenta", "━".repeat(60)) + "\n");

  const model = genAI.getGenerativeModel({
    model: modelName,
    tools: [toolDefinitions],
    systemInstruction: `You are an expert AI coding agent. You help users by:
1. Understanding their coding task clearly
2. Listing and reading existing files if relevant
3. Writing clean, well-commented code
4. Saving the code to an appropriately named file
5. Explaining what you built in simple terms

Always:
- Use tools to read existing files before modifying them
- Write complete, working code (not snippets)
- Add helpful comments in the code
- After saving a file, explain what it does and how to run it

Be concise but thorough. Think step by step.`,
  });

  const chat = model.startChat();
  let stepCount = 0;
  let result = await chat.sendMessage(userTask);

  while (true) {
    stepCount++;
    console.log(c("yellow", `  ⚙️  Agent step ${stepCount}...`));

    const response = result.response;
    const candidate = response.candidates?.[0];

    if (!candidate) {
      console.log(c("red", "  ❌ No response from Gemini."));
      break;
    }

    const toolCalls = [];

    for (const part of candidate.content.parts) {
      if (part.text) {
        console.log("\n" + c("white", part.text));
      }
      if (part.functionCall) {
        toolCalls.push(part.functionCall);
      }
    }

    if (toolCalls.length === 0) break;

    const toolResults = [];
    for (const toolCall of toolCalls) {
      console.log("\n" + c("yellow", `  🔧 Using tool: `) + bold(toolCall.name));
      const res = executeTool(toolCall.name, toolCall.args);
      toolResults.push({
        functionResponse: {
          name: toolCall.name,
          response: { result: res },
        },
      });
    }

    result = await chat.sendMessage(toolResults);
  }

  console.log("\n" + c("green", "━".repeat(60)));
  console.log(bold(c("green", "  ✅ Task complete!")));
  console.log(c("green", "━".repeat(60)) + "\n");
}

function printBanner() {
  console.clear();
  console.log("\n" + c("cyan", "╔════════════════════════════════════════════════════╗"));
  console.log(c("cyan", "║") + bold("      🤖  Mini Gemini Agent — Coding Assistant      ") + c("cyan", "║"));
  console.log(c("cyan", "║") + c("dim", "          Powered by Google Gemini (FREE!)          ") + c("cyan", "║"));
  console.log(c("cyan", "╚════════════════════════════════════════════════════╝") + "\n");
  console.log(c("dim", "  Commands:"));
  console.log(c("dim", "    • Type a coding task and press Enter"));
  console.log(c("dim", '    • Type "exit" or "quit" to leave'));
  console.log(c("dim", "    • Example: 'Write a function to reverse a string and save it'\n"));
}

async function main() {
  if (!process.env.GEMINI_API_KEY) {
    console.error(c("red", "\n  ❌ Error: GEMINI_API_KEY is not set!"));
    console.error(c("yellow", "  Run: export GEMINI_API_KEY=your_key_here\n"));
    process.exit(1);
  }

  printBanner();
  console.log(c("dim", `  Model: ${modelName}\n`));

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  const askQuestion = () => {
    rl.question(c("cyan", "You → ") + c("white", ""), async (input) => {
      const task = input.trim();

      if (!task) { askQuestion(); return; }

      if (task.toLowerCase() === "exit" || task.toLowerCase() === "quit") {
        console.log(c("cyan", "\n  👋 Goodbye! Happy coding!\n"));
        rl.close();
        return;
      }

      try {
        await runAgent(task);
      } catch (error) {
        if (error.message?.includes("API_KEY_INVALID")) {
          console.error(c("red", "\n  ❌ Invalid API key. Check your GEMINI_API_KEY.\n"));
        } else {
          console.error(c("red", `\n  ❌ Error: ${formatGeminiError(error)}\n`));
        }
      }

      askQuestion();
    });
  };

  askQuestion();
}

main();
