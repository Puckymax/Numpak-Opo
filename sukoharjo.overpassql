[out:json][timeout:90];
(
way[highway](-7.614,110.813,-7.585,110.831);
way[highway](-7.641,110.815,-7.613,110.834);
way[highway](-7.673,110.825,-7.640,110.844);
way[highway](-7.687,110.833,-7.672,110.848);
way[waterway=river](-7.688,110.81,-7.585,110.85);
way[landuse~"^(farmland|grass|meadow)$"](-7.688,110.81,-7.585,110.85);
way[leisure~"^(park|pitch)$"](-7.688,110.81,-7.585,110.85);
way[building](-7.686,110.837,-7.676,110.845);
way[building](-7.649,110.827,-7.644,110.834);
way[building](-7.607,110.815,-7.595,110.823);
way[building](-7.625,110.819,-7.616,110.826);
nwr[name~"Patung Jamu|Alun.Alun Satya|Pasar Sukoharjo|Patung.*[Pp]andawa|The Park Mall|Patung.*[Kk]uda|Simpang.*Telukan|Simpang.*Grogol|Tugu.*Sukoharjo",i](-7.69,110.81,-7.585,110.85);
node[highway=traffic_signals](-7.687,110.813,-7.585,110.848);
);
out geom;
