[out:json][timeout:90];
(
way[railway=rail](-7.825,110.805,-7.574,110.941);
nwr[railway~"^(station|halt|platform|stop|level_crossing|crossing)$"](-7.825,110.805,-7.574,110.941);
way[building=train_station](-7.825,110.805,-7.574,110.941);
);
out geom;
