export type Network = {
  key: string;
  name: string;
  minimum: number;
  // a plain badge stands in for each network's mark
  badge: string;
  badgeColor: string;
};

export const POPULAR_NETWORKS: Network[] = [
  {
    key: "arbitrum",
    name: "Arbitrum",
    minimum: 2,
    badge: "A",
    badgeColor: "#2D374B",
  },
  { key: "base", name: "Base", minimum: 2, badge: "B", badgeColor: "#0052FF" },
  {
    key: "ethereum",
    name: "Ethereum",
    minimum: 3,
    badge: "E",
    badgeColor: "#25292E",
  },
  { key: "tron", name: "Tron", minimum: 2, badge: "T", badgeColor: "#EB0029" },
  {
    key: "bnb",
    name: "BNB Smart Chain",
    minimum: 2,
    badge: "B",
    badgeColor: "#F0B90B",
  },
];

export const MORE_NETWORKS: Network[] = [
  {
    key: "optimism",
    name: "Optimism",
    minimum: 2,
    badge: "O",
    badgeColor: "#FF0420",
  },
  {
    key: "monad",
    name: "Monad",
    minimum: 2,
    badge: "M",
    badgeColor: "#836EF9",
  },
  {
    key: "hyperevm",
    name: "HyperEVM",
    minimum: 2,
    badge: "H",
    badgeColor: "#3FD9C0",
  },
];
