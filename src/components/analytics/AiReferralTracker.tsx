import React from "react";
import { trackAiReferral } from "@/lib/aiReferral";

/**
 * Reports a visit that arrived from an AI answer engine. Mounted once near the
 * app root; the detector itself no-ops when no analytics tag is installed.
 */
export const AiReferralTracker = () => {
  React.useEffect(() => {
    trackAiReferral();
  }, []);
  return null;
};

export default AiReferralTracker;
