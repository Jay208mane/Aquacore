import ServiceTeam from '../models/ServiceTeam.js';

function tokenizeLocation(value) {
  return String(value || '')
    .toLowerCase()
    .split(/[\s,;\-/]+/)
    .map((part) => part.trim())
    .filter((part) => part.length >= 3);
}

/**
 * Finds the best Available service team for a customer booking:
 * 1. First attempts a case-insensitive city/pincode substring match against serviceArea.
 * 2. Otherwise falls back to the Available team with the lowest activeAssignments count.
 * Increments activeAssignments by 1 on the chosen team and returns the updated record.
 */
export async function assignBestAvailableTeam(cityPincode) {
  const availableTeams = await ServiceTeam.find({ status: 'Available' })
    .sort({ activeAssignments: 1, createdAt: 1 })
    .lean();

  if (!availableTeams.length) {
    return null;
  }

  const cityLower = String(cityPincode || '').toLowerCase().trim();
  const cityTokens = tokenizeLocation(cityPincode);

  const areaMatch = availableTeams.find((team) => {
    const areaLower = String(team.serviceArea || '').toLowerCase().trim();
    if (!areaLower || !cityLower) return false;

    if (areaLower.includes(cityLower) || cityLower.includes(areaLower)) {
      return true;
    }

    const areaTokens = tokenizeLocation(areaLower);
    return (
      cityTokens.some((tok) => areaLower.includes(tok)) ||
      areaTokens.some((tok) => cityLower.includes(tok))
    );
  });

  const chosenTeam = areaMatch || availableTeams[0];

  const updatedTeam = await ServiceTeam.findByIdAndUpdate(
    chosenTeam._id,
    { $inc: { activeAssignments: 1 } },
    { new: true }
  ).lean();

  return updatedTeam || chosenTeam;
}

export default assignBestAvailableTeam;
