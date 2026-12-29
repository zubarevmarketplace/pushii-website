// Product mapping from the PUSHII Ozon card register, 29 December 2026.
// Enable each destination only after checking its live buyer-facing listing.
export const outlets: Record<string, { id: string; available: boolean }> = {
  'SH-DOG-DAILY': { id: '6797386759', available: false },
  'SH-CAT-DAILY': { id: '6797386985', available: false },
  'SH-CAT-PAR': { id: '6797421966', available: false },
  'SH-DOG-PAR': { id: '6797419348', available: false },
  'SP-CAT-YES': { id: '6797387563', available: false },
  'SP-DOG-YES': { id: '6797388308', available: false },
  'SP-CAT-NO': { id: '6797388229', available: false },
  'SP-DOG-NO': { id: '6797387693', available: false },
};

// Publish only verified feedback cleared for use on the site.
export const feedback: { sku: string; author: string; text: string; photo?: string; alt?: string }[] = [];
