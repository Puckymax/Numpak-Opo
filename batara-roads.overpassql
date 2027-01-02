[out:json][timeout:90];
node[railway~"^(level_crossing|crossing)$"](-7.825,110.805,-7.575,110.941)->.c;
(
way(bn.c)[highway];
way[highway](-7.610,110.835,-7.577,110.856);
way[highway](-7.637,110.836,-7.610,110.851);
way[highway](-7.647,110.833,-7.637,110.841);
way[building](-7.606,110.838,-7.581,110.854);
);
out geom;
