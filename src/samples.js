// One made-up account per type, used by the "All sixteen kinds" list and the tests.
const base = { login: 'someone', id: 4242, stars: 5, topStars: 2, newStars: 0, followers: 5, own: 4, forks: 1, rate: 1.4, idleDays: 2, ageDays: 2000 };
const V = {
  nebula: { own: 0, forks: 0, stars: 0, topStars: 0, followers: 0, rate: 0, ageDays: 40 },
  protostar: { ageDays: 100 }, browndwarf: { own: 0, forks: 9, rate: 0.1, stars: 0, followers: 2 }, reddwarf: { rate: 0.1, stars: 1, followers: 3 }, sunlike: {}, bluestar: { rate: 9, followers: 80 }, wolfrayet: { rate: 60, followers: 200 },
  redgiant: { stars: 2000, topStars: 900, rate: 0.2 }, bluegiant: { stars: 2000, topStars: 900, rate: 8 },
  redsuper: { stars: 5e4, topStars: 9000, rate: 0.1 }, bluesuper: { stars: 5e4, topStars: 9000, rate: 12 },
  pulsar: { stars: 4000, topStars: 3900 }, whitedwarf: { idleDays: 800, rate: 0 }, neutron: { idleDays: 800, rate: 0, stars: 3000, topStars: 900 },
  supernova: { stars: 4000, topStars: 3000, newStars: 3200 }, blackhole: { stars: 4e5, topStars: 1e5 },
};
export default Object.fromEntries(Object.entries(V).map(([k, v]) => [k, { ...base, ...v }]));
