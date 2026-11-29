// Written by `node tests/leanconv.mjs --write-pictures`; don't edit by hand.
// For each built-in question, the facts from the picture its Lean statement needs (leanconv.js
// pictureFacts), keyed by lean-panel.js questionHash, so the Lean panel needn't search for them.
// A question that changed is no longer found here, and the panel searches for it instead.
export const PICTURES = {
  '2god8p2eown': [], // L01/1
  '26wiy738u9u': [], // L01/2
  '1vd6f5z6zxf': [], // L01/3
  '249942r91tm': ["line[ℝ, A, B].SSameSide C D"], // L01/4
  '1gp9wswhjy3': ["line[ℝ, A, B].SSameSide C D"], // L01/5
  'tqqb8at2vj': ["line[ℝ, O, A].SSameSide B C"], // L01/6
  'idwznzfgc2': [], // L01/7
  '1yzgnzj9876': ["IsTriangle A O C"], // L01/8
  '1r4yk6zn348': ["IsTriangle A O C"], // L01/9
  '2fk39n71e7o': ["line[ℝ, O, A].SSameSide B C"], // L01/10
  'p48eqf5z3b': [], // L02/1
  't6kwmklnla': [], // L02/2
  '1unlemx3uv8': [], // L02/3
  '2g4mi17kw3i': [], // L02/4
  '1j2wd7v7zh4': [], // L02/5
  '2bewuwudx4i': [], // L02/6
  '16lpgiasakb': [], // L02/7
  'y0yo0x4d6y': [], // L02/8
  '3o502d1ris': [], // L02/9
  '2815og8cewi': [], // L02/10
  '1b38o78519z': [], // L03/1
  '3hjojzqqqu': [], // L03/2
  '13lk4x0f6u9': [], // L03/3
  'g5npwcpfao': [], // L03/4
  '1z9u6ted4ji': [], // L03/5
  '1ed3tsv78u9': [], // L03/6
  'pjtb8tysl3': ["IsTriangle A B C"], // L03/7
  'rvypekc7ff': ["IsTriangle A B C"], // L03/8
  '193lg5ognl4': ["IsTriangle A B C"], // L03/9
  '1jvsalg2o92': [], // L03/10
  '2dih9sxh5of': ["line[ℝ, E, F].SSameSide A C"], // L04/1
  'ce245x46r5': ["line[ℝ, E, F].SSameSide A C"], // L04/2
  '1ta8rljhp1q': [], // L04/3
  '247dgnbz1sh': ["line[ℝ, A, B].SSameSide C D","line[ℝ, C, D].SSameSide A B","line[ℝ, E, F].SSameSide A C"], // L04/4
  '1ui68bh2euo': [], // L04/5
  '15x25vo8in4': [], // L04/6
  'u0m7scrpou': [], // L04/7
  '2fl5y2uxwsi': ["line[ℝ, C, D].SSameSide B E","line[ℝ, A, B].SSameSide D E","line[ℝ, B, E].SOppSide A D"], // L04/8
  '1hedn491yri': ["line[ℝ, C, D].SSameSide A E","line[ℝ, G, H].SSameSide A C"], // L04/9
  'v36pc839z6': [], // L04/10
  '18eh5vhtaat': [], // L05/1
  '1rknospajv4': [], // L05/2
  '1b7hhpx37aa': [], // L05/3
  '1rci62u2t5b': [], // L05/4
  'nehq6nir0b': [], // L05/5
  'e841vfkb9s': ["IsTriangle A B C","IsTriangle A C D"], // L05/6
  '1tjxsy02gn4': ["IsTriangle A B C"], // L05/7
  'v4yv6q4axm': [], // L05/8
  'g40lz8pb8x': ["IsTriangle A B C"], // L05/9
  '20hlnbty9sm': [], // L05/10
  '1rw7oj34478': [], // L06/1
  '24xvniy7no0': [], // L06/2
  '2c8gml1i3tb': [], // L06/3
  'bbpushi12f': [], // L06/4
  '271wxb36kik': [], // L06/5
  '13lxf95rk12': [], // L06/6
  'hz176ylnoj': [], // L06/7
  'fq8w3oajw9': [], // L06/8
  'zcbl92ti6s': [], // L06/9
  'y4p791j75i': [], // L06/10
  'e7jere9ocm': [], // L06/11
  '66vwlsqby2': [], // L06/12
  '1os7ehb3csb': [], // L07/1
  'bz9f6elr5v': [], // L07/2
  'a95k49kxps': [], // L07/3
  'ntsl8gf6ry': [], // L07/4
  '1srt3tmpmv2': ["line[ℝ, B, C].SSameSide A D"], // L07/5
  'hdjziqot4b': [], // L07/6
  '1011a5dbi14': [], // L07/7
  'j21d416nz9': ["line[ℝ, B, C].SSameSide A D"], // L07/8
  '1p4kqg6y9sy': [], // L07/9
  '1wesbh7uic4': [], // L07/10
  '18yggo5zq04': [], // L08/1
  '29qc2vksgkc': [], // L08/2
  '1wjqwqvtp0h': [], // L08/3
  '1xruukg4z1e': [], // L08/4
  '17g4lz7wrb9': [], // L08/5
  '28tns9tsepb': [], // L08/6
  'to20ly8ypb': [], // L08/7
  'n27plh415m': [], // L08/8
  'm9bp86ovg3': [], // L08/9
  '1g106m4rp57': [], // L08/10
  '1efuc7vi9iw': [], // L09/1
  '110g0ipc794': ["IsTriangle A B C"], // L09/2
  'pl0ac81yur': [], // L09/3
  '26g4x27pykt': [], // L09/4
  '2aixts4bfcp': [], // L09/5
  '1c6rgax1uec': ["IsTriangle A B C"], // L09/6
  '1hvcea7figq': [], // L09/7
  'r4bmrxgvnn': ["IsTriangle A B C","IsTriangle D E F"], // L09/8
  'l5q5o9f7d6': [], // L09/9
  'y6izb5m2zz': ["IsTriangle A B O"], // L09/10
  '51ekq7hoob': ["line[ℝ, O, A].SOppSide B C"], // L10/1
  'jle72ygqj0': [], // L10/2
  'l452iigq3i': [], // L10/3
  '1pneawv4ock': ["line[ℝ, B, C].SSameSide O D","line[ℝ, B, C].SSameSide O A","line[ℝ, A, B].SSameSide O C","line[ℝ, A, B].SSameSide O D"], // L10/4
  'm3d9uf7yr4': [], // L10/5
  '1m93pi3az8e': [], // L10/6
  'mrjz0halty': [], // L10/7
  'o6kikshmd8': [], // L10/8
  '6sivls0q6u': [], // L10/9
  'kr95hp8lh6': ["line[ℝ, A, B].SSameSide O D","line[ℝ, A, B].SSameSide O C","line[ℝ, B, E].SSameSide O A","line[ℝ, B, E].SSameSide O D"], // L10/10
  '2cfoocculep': [], // L11/1
  'isuywt72uw': [], // L11/2
  'y2r4r4v3p8': [], // L11/3
  'guxu1ia3tz': [], // L11/4
  '21sfvi99klr': [], // L11/5
  'tzdt5f9o8a': [], // L11/6
  '7ksxblziau': [], // L11/7
  '10aalix030g': [], // L11/8
  '17sgzzpzdsr': [], // L11/9
  '2cxdimzb2lw': [], // L11/10
  'igi4e18cab': [], // L11/11
  '25cdjbozt01': [], // L11/12
  '1jt0l2m611a': [], // L11/13
  '19m6bbjvgz2': [], // L11/14
  '3q2shyfyvb': [], // L11/15
  '1fq7ca1ifi8': [], // L11/16
  '2ajs1r9fg3x': [], // L11/17
  '1s8wl52ppdc': [], // L11/18
  'ht3z92irkw': [], // L11/19
  '26shcpw7745': [], // L11/20
  '6rinq62ixg': [], // L11/21
  'k9qpe3wd7x': [], // L11/22
};
