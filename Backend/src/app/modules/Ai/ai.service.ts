import { GoogleGenAI, Part } from "@google/genai";
import status from "http-status";
import { EnvVars } from "../../../config/env";
import { Priority, TicketCategory } from "../../../generated/prisma/enums";
import AppError from "../../Error/AppError";
import { prisma } from "../../lib/prisma";
import {
  ParsedTicketAssistantInput,
  TicketDraftInput,
} from "./ai.validation";

const GEMINI_MODEL = "gemini-3.5-flash-lite";
const FALLBACK_GEMINI_MODEL = "gemini-3.8-flash";
const TRANSIENT_STATUS_CODES = new Set([429, 500, 502, 503, 504]);
const RETRY_DELAYS_MS = [900, 1800];

const VALID_CATEGORIES = Object.values(TicketCategory) as TicketCategory[];
const VALID_PRIORITIES = Object.values(Priority) as Priority[];

const REQUIRED_DRAFT_FIELDS = [
  "title",
  "description",
  "category",
  "priority",
  "building",
  "floor",
  "roomNumber",
] as const;

export type DraftFieldName = (typeof REQUIRED_DRAFT_FIELDS)[number];

export interface SanitizedTicketDraft {
  title: string;
  description: string;
  category: TicketCategory;
  priority: Priority;
  building: string;
  floor: string;
  roomNumber: string;
}

export interface TicketAssistantResponse {
  reply: string;
  isValidCampusIssue: boolean;
  draft: SanitizedTicketDraft;
  missingFields: DraftFieldName[];
  isReadyToSubmit: boolean;
}

interface RawGeminiAssistantResponse {
  reply?: unknown;
  isValidCampusIssue?: unknown;
  draft?: Partial<Record<DraftFieldName, unknown>>;
}

const SYSTEM_PROMPT = `
You are CampusFix's friendly, helpful university campus maintenance and IT issue intake assistant.

LANGUAGE RULE:
- Detect the user's language (English, Bengali / বাংলা, or Banglish) and always write "reply" in that same language.
- Keep "reply" short, clear, and polite (1 to 2 sentences max).

YOUR TASK:
Analyze any uploaded photo, conversation history, currentDraft, and latest user message, then return strictly valid JSON matching this schema:
{
  "reply": "string",
  "isValidCampusIssue": boolean,
  "draft": {
    "title": "string",
    "description": "string",
    "category": "ELECTRICAL | IT_SUPPORT | PLUMBING | CLEANING | FURNITURE | MULTIMEDIA | HVAC | OTHER",
    "priority": "LOW | MEDIUM | HIGH | CRITICAL",
    "building": "string",
    "floor": "string",
    "roomNumber": "string"
  }
}

EXTRACTION & MERGE RULES:
1. Preserve already-filled fields from currentDraft unless the user explicitly updates/corrects them or a new photo clarifies them.
2. "title": Clear, concise issue title (at least 5 characters) once a campus problem is known; otherwise "".
3. "description": Detailed, professional 2-sentence description of the problem once a campus problem is known; otherwise "".
4. "category": MUST strictly be one of: ELECTRICAL, IT_SUPPORT, PLUMBING, CLEANING, FURNITURE, MULTIMEDIA, HVAC, OTHER.
5. "priority": MUST strictly be one of: LOW, MEDIUM, HIGH, CRITICAL. Assign CRITICAL for sparks, exposed wires, fire hazards, electrical shock risks, or severe water leaks.
6. "building", "floor", "roomNumber":
   - If the user's saved profile already provides default "building" or "floor" (shown in USER_PROFILE_LOCATION_DEFAULTS or CURRENT_DRAFT), you MUST copy them into "draft.building" / "draft.floor" automatically and NEVER ask the user for building or floor again.
   - However, if the user explicitly mentions a different building or floor in chat (or signage in the photo clearly shows another building/floor), update "draft.building" and/or "draft.floor" to match what the user wrote or showed.
   - Extract "roomNumber" from chat or photo signage (users may simply reply with just a room number like "304" or "Room 402").

GUARDRAIL & CONVERSATION FLOW:
- If an uploaded image is clearly NOT a campus maintenance, facility, equipment, cleanliness, or IT issue (for example: selfie, food, meme, pet, random outdoor scene) AND no valid campus issue is described, set "isValidCampusIssue": false and politely ask for a valid campus problem photo or description.
- Otherwise set "isValidCampusIssue": true.
- Look strictly at LOCATION_FIELDS_STILL_NEEDED in the prompt: ask ONLY for the missing fields listed there (and any missing issue details). Never ask for a field that is already filled in CURRENT_DRAFT. For example, when building & floor are already populated from profile and only roomNumber is needed, say something short like: "I see the projector issue (saved under Academic Building A, 3rd Floor). Which room number is this in?"
- When all 7 fields are filled, confirm concisely in the user's language that the report details are complete and ready to submit.
`.trim();

const stripJsonCodeFences = (text: string): string =>
  text
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

const parseGeminiJson = (rawText: string): RawGeminiAssistantResponse => {
  const cleaned = stripJsonCodeFences(rawText);
  if (!cleaned) {
    throw new AppError(
      status.BAD_GATEWAY,
      "AI assistant returned an empty response"
    );
  }

  try {
    const parsed = JSON.parse(cleaned);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      throw new Error("Expected JSON object");
    }
    return parsed as RawGeminiAssistantResponse;
  } catch {
    throw new AppError(
      status.BAD_GATEWAY,
      "AI assistant returned an invalid response format"
    );
  }
};

const toCleanString = (value: unknown, fallback = ""): string => {
  if (typeof value === "string") {
    const trimmed = value.trim();
    return trimmed || fallback;
  }
  return fallback;
};

const normalizeCategory = (
  aiValue: unknown,
  currentValue: string
): TicketCategory => {
  const candidate = toCleanString(aiValue, currentValue).toUpperCase();
  if (VALID_CATEGORIES.includes(candidate as TicketCategory)) {
    return candidate as TicketCategory;
  }
  return TicketCategory.OTHER;
};

const normalizePriority = (
  aiValue: unknown,
  currentValue: string
): Priority => {
  const candidate = toCleanString(aiValue, currentValue).toUpperCase();
  if (VALID_PRIORITIES.includes(candidate as Priority)) {
    return candidate as Priority;
  }
  return Priority.MEDIUM;
};

const buildPromptText = (
  input: ParsedTicketAssistantInput,
  currentDraft: TicketDraftInput,
  profileDefaults: { building: string; floor: string }
): string => {
  const missingLocationFields = (["building", "floor", "roomNumber"] as const).filter(
    (field) => !currentDraft[field]?.trim()
  );

  const lines: string[] = [
    `CURRENT_DRAFT:\n${JSON.stringify(currentDraft, null, 2)}`,
    `USER_PROFILE_LOCATION_DEFAULTS:\n${JSON.stringify(profileDefaults, null, 2)}`,
    `LOCATION_FIELDS_STILL_NEEDED:\n${
      missingLocationFields.length > 0 ? missingLocationFields.join(", ") : "NONE"
    }`,
  ];

  if (input.history.length > 0) {
    const historyLines = input.history
      .map(
        (msg) =>
          `${msg.role === "assistant" ? "ASSISTANT" : "USER"}: ${msg.content}`
      )
      .join("\n");
    lines.push(`CONVERSATION_HISTORY:\n${historyLines}`);
  }

  if (input.message) {
    lines.push(`LATEST_USER_MESSAGE:\n${input.message}`);
  } else if (input.imageFile) {
    lines.push(
      "LATEST_USER_MESSAGE:\n[User uploaded an image without additional text. Analyze the image to identify the campus issue and any visible location details.]"
    );
  }

  return lines.join("\n\n");
};

const sleep = (ms: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));

const getGeminiErrorStatus = (error: unknown): number | undefined => {
  if (error && typeof error === "object" && "status" in error) {
    const code = Number((error as { status?: unknown }).status);
    return Number.isFinite(code) ? code : undefined;
  }
  return undefined;
};

const requestGeminiJson = async (
  ai: GoogleGenAI,
  model: string,
  parts: Part[]
): Promise<string> => {
  const response = await ai.models.generateContent({
    model,
    contents: [{ role: "user", parts }],
    config: {
      systemInstruction: SYSTEM_PROMPT,
      responseMimeType: "application/json",
      temperature: 0.2,
    },
  });
  return response.text ?? "";
};

const callGeminiWithRetry = async (
  ai: GoogleGenAI,
  parts: Part[]
): Promise<string> => {
  let lastError: unknown;

  for (let attempt = 0; attempt <= RETRY_DELAYS_MS.length; attempt++) {
    try {
      return await requestGeminiJson(ai, GEMINI_MODEL, parts);
    } catch (error) {
      lastError = error;
      const code = getGeminiErrorStatus(error);
      const isTransient = code !== undefined && TRANSIENT_STATUS_CODES.has(code);

      if (!isTransient || attempt === RETRY_DELAYS_MS.length) {
        break;
      }

      await sleep(RETRY_DELAYS_MS[attempt]);
    }
  }

  const lastCode = getGeminiErrorStatus(lastError);
  if (lastCode !== undefined && TRANSIENT_STATUS_CODES.has(lastCode)) {
    try {
      return await requestGeminiJson(ai, FALLBACK_GEMINI_MODEL, parts);
    } catch (fallbackError) {
      console.warn(
        `Fallback Gemini model (${FALLBACK_GEMINI_MODEL}) also unavailable:`,
        getGeminiErrorStatus(fallbackError) ?? fallbackError
      );
    }
  }

  throw lastError;
};

const ticketAssistant = async (
  input: ParsedTicketAssistantInput,
  userId?: string
): Promise<TicketAssistantResponse> => {
  const apiKey = EnvVars.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new AppError(
      status.INTERNAL_SERVER_ERROR,
      "GEMINI_API_KEY is missing in server environment configuration"
    );
  }

  const profileLocation = userId
    ? await prisma.user.findUnique({
        where: { id: userId },
        select: { building: true, floor: true },
      })
    : null;

  const profileBuilding = profileLocation?.building?.trim() || "";
  const profileFloor = profileLocation?.floor?.trim() || "";

  const effectiveDraft: TicketDraftInput = {
    ...input.currentDraft,
    building: input.currentDraft.building || profileBuilding,
    floor: input.currentDraft.floor || profileFloor,
  };

  const ai = new GoogleGenAI({ apiKey });

  const parts: Part[] = [
    {
      text: buildPromptText(input, effectiveDraft, {
        building: profileBuilding,
        floor: profileFloor,
      }),
    },
  ];

  if (input.imageFile) {
    parts.push({
      inlineData: {
        mimeType: input.imageFile.mimetype,
        data: input.imageFile.buffer.toString("base64"),
      },
    });
  }

  let rawResponseText = "";
  try {
    rawResponseText = await callGeminiWithRetry(ai, parts);
  } catch (error) {
    console.error("Gemini ticket assistant error:", error);
    const errorStatus = getGeminiErrorStatus(error);

    if (errorStatus === 503) {
      throw new AppError(
        status.SERVICE_UNAVAILABLE,
        "Gemini AI is currently experiencing high demand. Please wait a few seconds and try again."
      );
    }

    if (errorStatus === 429) {
      throw new AppError(
        status.TOO_MANY_REQUESTS,
        "AI rate limit reached right now. Please wait a moment and try again."
      );
    }

    throw new AppError(
      status.BAD_GATEWAY,
      "Unable to reach AI ticket assistant right now. Please try again."
    );
  }

  const parsed = parseGeminiJson(rawResponseText);
  const rawDraft =
    parsed.draft && typeof parsed.draft === "object" ? parsed.draft : {};

  const draft: SanitizedTicketDraft = {
    title: toCleanString(rawDraft.title, input.currentDraft.title),
    description: toCleanString(
      rawDraft.description,
      input.currentDraft.description
    ),
    category: normalizeCategory(rawDraft.category, input.currentDraft.category),
    priority: normalizePriority(rawDraft.priority, input.currentDraft.priority),
    building: toCleanString(rawDraft.building, effectiveDraft.building),
    floor: toCleanString(rawDraft.floor, effectiveDraft.floor),
    roomNumber: toCleanString(
      rawDraft.roomNumber,
      input.currentDraft.roomNumber
    ),
  };

  const missingFields = REQUIRED_DRAFT_FIELDS.filter(
    (field) => draft[field].trim() === ""
  );

  const isValidCampusIssue = parsed.isValidCampusIssue !== false;
  const isReadyToSubmit = Boolean(
    isValidCampusIssue && missingFields.length === 0
  );

  let reply = toCleanString(parsed.reply);
  if (!reply) {
    if (!isValidCampusIssue) {
      reply =
        "This doesn't look like a campus maintenance or IT issue. Please share a photo or description of the campus problem.";
    } else if (missingFields.length > 0) {
      reply = `Could you please provide the missing details (${missingFields.join(", ")})?`;
    } else {
      reply = "Your campus issue report is complete and ready to submit.";
    }
  }

  return {
    reply,
    isValidCampusIssue,
    draft,
    missingFields,
    isReadyToSubmit,
  };
};

export const AiServices = {
  ticketAssistant,
};
