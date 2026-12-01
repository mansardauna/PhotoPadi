// Official photos must show the person as they are. Requests that would change
// someone's face or identity are refused before any AI call is made.
// Shared by the server route and the client (for instant feedback).

const BLOCKED: { pattern: RegExp; reason: string }[] = [
  {
    pattern: /\b(fair(er)?|light(en|er) (my )?skin|bleach|whiten (my )?(skin|face)|skin ?(tone|colou?r)|complexion)\b/i,
    reason: "We can't change skin tone. Official photos must show your natural complexion.",
  },
  {
    pattern: /\b(young(er)?|old(er)?|age|slim(mer)?|thin(ner)?|fat(ter)?|weight|lose weight)\b/i,
    reason: "We can't change age or body shape on an ID photo.",
  },
  {
    pattern: /\b(nose|lips?|jaw|chin|cheeks?|face ?shape|eyes? (bigger|colou?r)|eyebrows?|teeth)\b/i,
    reason: "We can't change facial features on an ID photo.",
  },
  {
    pattern: /\b(make ?-?up|lipstick|beautif|glow ?up|filter|smooth (my )?skin|retouch)\b/i,
    reason: "Beauty retouching isn't allowed on official photos.",
  },
  {
    pattern: /\b(remove|hide|cover) (my |the )?(beard|moustache|mustache|scars?|moles?|marks?|tribal marks?|pimples?|acne|spots|wrinkles|tattoos?)\b/i,
    reason: "Marks and facial hair must stay as they are on an ID photo.",
  },
  {
    pattern: /\b(someone else|another person|swap|celebrity|change (my )?face|replace (my )?face|different person)\b/i,
    reason: "We can only edit photos of you, without changing who you are.",
  },
];

export function blockedReason(prompt: string): string | null {
  for (const b of BLOCKED) if (b.pattern.test(prompt)) return b.reason;
  return null;
}

export const AI_SUGGESTIONS = [
  "Make the lighting brighter and even on my face",
  "Remove the shadow on one side of my face",
  "Change my shirt to a plain dark navy shirt",
  "Make my hijab look neat and smooth",
  "Fix the colours so they look natural",
  "Remove the glare on my forehead",
];
