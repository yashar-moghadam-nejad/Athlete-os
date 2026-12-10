// Operator opt-in and the separately stored owner grant must both be present.
export const liveV2Enabled = () => process.env.INTEGRATION_V2_LIVE_ENABLED === "true";
