[out:json][timeout:110];
(
way[highway](-7.736,110.829,-7.684,110.88);
way[highway](-7.781,110.848,-7.72,110.927);
way[highway](-7.828,110.886,-7.766,110.95);
way[waterway=river](-7.83,110.83,-7.685,110.95);
way[landuse~"^(farmland|grass|meadow|forest)$"](-7.83,110.83,-7.685,110.95);
way[leisure~"^(park|pitch)$"](-7.83,110.83,-7.685,110.95);
way[building](-7.82,110.912,-7.8,110.934);
way[building](-7.758,110.864,-7.723,110.894);
nwr[name~"Pasar|Alun.Alun|Giri Krida|Taman|Patung|Stasiun|Terminal|Tugu|Gapura|Jembatan|Nguter",i](-7.829,110.835,-7.685,110.948);
);
out geom;
