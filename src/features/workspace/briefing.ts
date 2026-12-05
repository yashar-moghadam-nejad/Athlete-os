import { withScope, type Actor } from "../../lib/domain";
import { bodyEntries } from "../body/service";
import { featuredRace } from "../races/service";

export async function readSharedBriefing(actor: Actor, now: string) {
  return withScope(actor, async (tx, { athleteId, viewer }) => {
    const canReadRaces = !viewer || viewer.shareRaces;
    const [race, body] = await Promise.all([
      canReadRaces ? featuredRace(tx, athleteId, now) : null,
      !viewer || viewer.shareBody ? bodyEntries(tx, athleteId, 2) : null,
    ]);
    return { canReadRaces, race, body };
  }, false, "dashboard");
}
