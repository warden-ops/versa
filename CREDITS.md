# Credits and image sources

Since 2026-10-14 all images are exported in natural colour (no navy duotone, no blue overlay) with tools/natural.py from the originals in src-img/ and ../uploads. tools/grade.py is the old duotone pipeline, kept for reference only.

## Team photography (client supplied)
- versa-photo-1.jpg to versa-photo-4.jpg, supplied by Versa Capital (/workspace/versa/uploads). Used as equipe-versa-capital-* (natural colour).

## Stock photography (Pexels License, free to use, attribution not required but given here)
- excavatrice-chantier-vue-aerienne: "Aerial View of Construction Excavator on Site" by Volker Braun (no people). https://www.pexels.com/photo/aerial-view-of-construction-excavator-on-site-33122153/
- tours-centre-ville-nuit: "Skyscrapers at Night" (downtown Montreal) by Julia Barrantes. https://www.pexels.com/photo/skyscrapers-at-night-15452183/
- facade-immeuble-moderne: "Modern Architectural Building Facade Design" by Glenn Deblaere. https://www.pexels.com/photo/modern-architectural-building-facade-design-35528879/
- horizon-urbain-commercial: "Montreal Cityscape with Skyscrapers and Clouds" by Daoud Saeed. https://www.pexels.com/photo/montreal-cityscape-with-skyscrapers-and-clouds-38633406/
- machine-industrielle-cnc: "Advanced Industrial CNC Machine Close-Up" (Pexels). https://www.pexels.com/photo/advanced-industrial-cnc-machine-close-up-36522027/

## Logo
- Wordmark from https://versacapital.ca/wp-content/uploads/2021/01/image-1.png. The live site returned HTTP 429 (rate limited), so the identical file was retrieved from the Internet Archive snapshot of 2026-09-17: http://web.archive.org/web/20260917151554/https://versacapital.ca/wp-content/uploads/2021/01/image-1.png
- logo-navy.png is derived from it (white letters recoloured to #003459). The intro V mark is an SVG redrawn from the logo geometry and sampled colours.

## Libraries and fonts
- GSAP + ScrollTrigger (npm gsap), Lenis (npm lenis), Vite.
- Inter (weights 200–700) and Poppins (weight 600), self-hosted woff2 in `src/fonts/` under the SIL Open Font License (`OFL-Inter.txt`, `OFL-Poppins.txt`). The pages do not request Google Fonts.

## Révision v2 (2026-10-20), photos des secteurs et de Versa Équipements (Pexels License)
Exportées en 4:3 légères (600 et 1000 px) avec tools/secteurs.py.
- secteur-construction-chargeuse: "Heavy Machinery in Construction Site with Blue Sky". https://www.pexels.com/photo/heavy-machinery-in-construction-site-with-blue-sky-33321431/
- secteur-agriculture-tracteur: "Tractor Plowing Field" by Mark Stebnicki. https://www.pexels.com/photo/tractor-plowing-field-2253413/
- secteur-foresterie-chargeuse-billots: "A Tractor Lifting the Tree Logs" by Mark Stebnicki. https://www.pexels.com/photo/a-tractor-lifting-the-tree-logs-12278582/
- secteur-medical-irm: "Magnetic Resonance Imaging Machine in the Hospital". https://www.pexels.com/photo/magnetic-resonance-imaging-machine-in-the-hospital-13176450/ (remplace le cadrage précédent, trop peu lisible, de la photo 7089017)
- secteur-transport-camion: "Kenworth T680 Semi-Trailer Truck Driving Down the Road" by Tom Jackson. https://www.pexels.com/photo/kenworth-t680-semi-trailer-truck-driving-down-the-road-27099095/
- secteur-manutention-chariot-elevateur: "Forklift in Warehouse" by Léster Lau. https://www.pexels.com/photo/forklift-in-warehouse-17229385/
- secteur-restauration-cuisine: "Commercial Kitchen with Stainless Steel Equipment". https://www.pexels.com/photo/commercial-kitchen-with-stainless-steel-equipment-28704740/
- versa-equipements-excavatrices: "Row of Yellow Excavators in Equipment Yard". https://www.pexels.com/photo/row-of-yellow-excavators-in-equipment-yard-36465273/
