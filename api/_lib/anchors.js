export function chainAnchor(registry) {
  return ({ agent }) => registry.anchoredMandateHash(agent.tokenId);
}
