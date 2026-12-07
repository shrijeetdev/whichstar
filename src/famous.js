// Public GitHub numbers observed on 7 December 2026. Shown on the chart without spending your API quota.
const K = ['login', 'id', 'followers', 'stars', 'topStars', 'newStars', 'own', 'forks', 'rate', 'ageDays', 'idleDays'];
export default `shrijeetdev 165110037 3 15 2 13 13 0 1.87 985 0
torvalds 1024025 334207 270000 257630 5334 9 4 2.17 5574 0
karpathy 241138 236463 511815 101582 104883 54 9 0 6084 90
gaearon 810438 93789 45499 12147 1261 62 68 61.02 5674 0
sindresorhus 170270 85767 1017244 548956 393 168 6 7.46 6195 0
yyx990803 499550 111815 15174 2543 47 75 64 0 5853 288
antirez 65632 32912 90592 24538 33898 106 6 0.57 6469 0
tj 25254 54373 138613 28471 0 138 8 0 6653 0
mitchellh 1299 25757 46623 8005 5594 105 13 3.3 6857 0
octocat 583231 25565 21588 14266 0 6 2 0 5794 838
gvanrossum 2894642 27593 1652 1036 0 12 17 1.4 5123 1
dhh 2741 30678 470 139 256 8 12 86.62 6845 0`.split('\n').map(l => Object.fromEntries(l.split(' ').map((v, i) => [K[i], i ? +v : v])));
