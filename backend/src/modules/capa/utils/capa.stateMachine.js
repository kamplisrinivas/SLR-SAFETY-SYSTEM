const transitions = {
  OPEN: ["IN_PROGRESS", "REJECTED"],
  IN_PROGRESS: ["RESOLVED", "REJECTED"],
  RESOLVED: ["CLOSED"],
  CLOSED: ["VERIFIED"],
  VERIFIED: [],
  REJECTED: []
};

const canTransition = (current, next) => {
  return transitions[current]?.includes(next);
};

module.exports = { canTransition };