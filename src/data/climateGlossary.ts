export interface GlossaryTerm {
  id: string;
  term: string;
  abbreviation?: string;
  category: 'ocean' | 'enso' | 'instruments' | 'zones' | 'climate';
  categoryLabel: string;
  shortSummary: string; // Résumé en 1 phrase accessible
  fullExplanation: string; // Explication pédagogique détaillée
  scientificDetail: string; // Formule, unité ou détail technique
  climateImpact: string; // Conséquence météo ou écologique
  historicalExample?: string; // Événement historique marquant
}

export const GLOSSARY_CATEGORIES = [
  { id: 'all', label: 'Tous les termes' },
  { id: 'ocean', label: 'Océanographie physique' },
  { id: 'enso', label: 'El Niño & Oscillations' },
  { id: 'zones', label: 'Régions & Bassins' },
  { id: 'instruments', label: 'Satellites & Données' },
  { id: 'climate', label: 'Réchauffement global' }
] as const;

export const CLIMATE_TERMS: GlossaryTerm[] = [
  {
    id: 'sst',
    term: 'Température de Surface de la Mer',
    abbreviation: 'SST (Sea Surface Temperature)',
    category: 'ocean',
    categoryLabel: 'Océanographie physique',
    shortSummary: 'La température de la pellicule superficielle de l\'océan. Dans l\'application, il s\'agit de la moyenne spatiale estimée sur la zone sélectionnée.',
    fullExplanation:
      'La SST mesure la température de l\'eau sur le premier millimètre de surface (SST cutanée mesurée par radiométrie infrarouge satellitaire) ou sur le premier mètre (mesurée par des bouées in situ). Dans cette application, chaque métrique régionale correspond à la moyenne spatiale pondérée de toutes les cellules de grille (0.25°) de la zone, et non à une mesure prise en un point unique.',
    scientificDetail: 'Unité : Degré Celsius (°C) · Incertitude type OISST : ±0.20 °C.',
    climateImpact:
      'Plus l\'eau de surface est chaude, plus elle transfère d\'humidité et d\'énergie à l\'air : un réchauffement de seulement 1 °C au-dessus de 26.5 °C démultiplie la violence des cyclones tropicaux.',
    historicalExample: 'À l\'été 2023, la SST de l\'Atlantique Nord a battu tous ses records historiques absolus en dépassant de plus de 1.4 °C les moyennes normales.'
  },
  {
    id: 'anomalie',
    term: 'Anomalie Thermique Marine',
    abbreviation: 'Anom (°C)',
    category: 'ocean',
    categoryLabel: 'Océanographie physique',
    shortSummary: 'L\'écart moyen estimé entre la température de la zone et la moyenne trentenaire normale observée pour ce même jour de l\'année.',
    fullExplanation:
      'Dans l\'océan, la température varie naturellement entre l\'été et l\'hiver. Pour isoler un dérèglement climatique ou une canicule marine de cette oscillation saisonnière normale, les scientifiques calculent l\'anomalie. À l\'échelle d\'une région sélectionnée, l\'application affiche la moyenne spatiale des anomalies calculées maille par maille sur la grille NOAA OISST.',
    scientificDetail: 'Formule : Anomalie_zone(t) = SST_moyenne_zone(t) - Climatologie_normale_zone(jour_de_l\'année)',
    climateImpact:
      'Une anomalie positive persistante peut traduire une canicule marine, néfaste pour les herbiers et les récifs coralliens. La définition scientifique d\'une canicule marine (Hobday et al., 2016) ne repose toutefois pas sur un seuil fixe mais sur le 90e percentile climatologique local pendant au moins 5 jours.',
    historicalExample: 'La canicule marine de Méditerranée en 2022 a enregistré des anomalies locales dépassant +4 °C à +5 °C.'
  },
  {
    id: 'baseline',
    term: 'Baseline Climatologique (1991–2020)',
    abbreviation: 'Normale Climatologique',
    category: 'climate',
    categoryLabel: 'Réchauffement global',
    shortSummary: 'La période trentenaire officielle adoptée par les climatologues comme repère de référence de la météo "normale".',
    fullExplanation:
      'L\'Organisation Météorologique Mondiale (OMM) exige que les normales climatiques soient calculées sur des blocs fixes de 30 années complètes (afin de lisser les variations annuelles aléatoires). La période 1991–2020 est le standard international actuel, ayant remplacé la période 1981–2010.',
    scientificDetail: 'Standard OMM (WMO-No. 1203) · Période : 01/01/1991 au 31/12/2020 (10 958 jours calendaires).',
    climateImpact:
      'Comme la période 1991–2020 est déjà environ 0.5 °C plus chaude que l\'ère préindustrielle (1850–1900), une anomalie de 0 °C par rapport à 1991–2020 intègre déjà une partie du réchauffement contemporain.',
    historicalExample: 'La baseline sera à nouveau actualisée en 2031 avec la période 2001–2030.'
  },
  {
    id: 'enso',
    term: 'Oscillation Australe ENSO',
    abbreviation: 'ENSO (El Niño – Southern Oscillation)',
    category: 'enso',
    categoryLabel: 'El Niño & Oscillations',
    shortSummary: 'Le plus puissant phénomène climatique naturel de la planète, alternant entre réchauffement (El Niño) et refroidissement (La Niña).',
    fullExplanation:
      'ENSO est une valse géante entre l\'océan Pacifique et l\'atmosphère terrestre. Tous les 2 à 7 ans, l\'orientation et la force des alizés (les vents d\'est équatoriaux) changent, déplaçant des millions de kilomètres cubes d\'eau chaude d\'un bout à l\'autre du Pacifique et bousculant la météo mondiale.',
    scientificDetail: 'Trois phases : El Niño (anomalie ≥ +0.5 °C), Neutre (-0.5 °C < anom < +0.5 °C), La Niña (≤ -0.5 °C).',
    climateImpact:
      'Modifie les jet-streams planétaires : influence les sécheresses en Afrique et en Asie, les moussons en Inde, les feux de brousse en Australie et le nombre d\'ouragans dans l\'Atlantique.',
    historicalExample: 'Le Super El Niño de 1997-1998 et celui de 2015-2016 ont déclenché des catastrophes climatiques sur tous les continents.'
  },
  {
    id: 'el-nino',
    term: 'Phénomène El Niño',
    abbreviation: 'Phase Chaude ENSO',
    category: 'enso',
    categoryLabel: 'El Niño & Oscillations',
    shortSummary: 'Réchauffement anormal des eaux équatoriales du Pacifique centre et est dû à l\'affaiblissement des alizés.',
    fullExplanation:
      'En temps normal, les alizés repoussent les eaux chaudes vers l\'Indonésie. Lors d\'un El Niño, ces vents faiblissent ou s\'inversent : l\'eau chaude refluent vers les côtes du Pérou et de l\'Équateur, écrasant la remontée d\'eau froide nutritive. Nommé "El Niño" (l\'Enfant Jésus) par les pêcheurs péruviens car il culminait souvent autour de Noël.',
    scientificDetail: 'Déclaré quand l\'indice ONI dans Niño 3.4 est ≥ +0.5 °C pendant au moins 5 saisons glissantes consécutives.',
    climateImpact:
      'Fait grimper la température globale moyenne de la Terre. Provoque des pluies diluviennes et inondations en Amérique du Sud, de graves sécheresses en Indonésie et en Australie, et réduit le nombre d\'ouragans dans l\'Atlantique.',
    historicalExample: 'L\'épisode El Niño de 2023-2024 a propulsé l\'année 2024 au rang d\'année la plus chaude jamais enregistrée dans l\'histoire humaine.'
  },
  {
    id: 'la-nina',
    term: 'Phénomène La Niña',
    abbreviation: 'Phase Froide ENSO',
    category: 'enso',
    categoryLabel: 'El Niño & Oscillations',
    shortSummary: 'Refroidissement anormal des eaux du Pacifique équatorial sous l\'action d\'alizés surpuissants.',
    fullExplanation:
      'C\'est l\'opposé d\'El Niño. Les alizés soufflent avec une vigueur exceptionnelle, accumulant encore plus d\'eau chaude à l\'ouest (vers l\'Asie) et forçant une remontée massive d\'eaux profondes très froides à l\'est (upwelling péruvien).',
    scientificDetail: 'Caractérisé par une anomalie SST ≤ -0.5 °C dans la région Niño 3.4.',
    climateImpact:
      'Tend à tempérer légèrement la moyenne planétaire. Augmente drastiquement le nombre et la violence des ouragans en Atlantique Nord et intensifie les moussons en Asie.',
    historicalExample: 'Un épisode rare de "Triple La Niña" consécutif s\'est étalé sur 3 années de 2020 à début 2023.'
  },
  {
    id: 'nino34',
    term: 'Région Climatologique Niño 3.4',
    abbreviation: 'Boîte Niño 3.4',
    category: 'zones',
    categoryLabel: 'Régions & Bassins',
    shortSummary: 'La zone géographique officielle de référence surveillée par la NOAA pour déclarer les alertes El Niño mondiales.',
    fullExplanation:
      'Située en plein milieu de l\'océan Pacifique équatorial (entre 5° Sud et 5° Nord, et entre 170° Ouest et 120° Ouest), cette zone est stratégique : c\'est là que les variations de température de l\'eau ont le couplage le plus immédiat et puissant avec la circulation atmosphérique globale.',
    scientificDetail: 'Coordonnées : Lat [-5°, +5°] · Lon [190°E, 240°E] (170°W à 120°W) · Superficie : ~6 millions de km².',
    climateImpact:
      'Toutes les agences météo (NOAA, Météo-France, BoM australien, JMA japonais) basent leurs modèles saisonniers sur cette unique région.',
    historicalExample: 'Durant le pic de novembre 2023, l\'anomalie de la boîte Niño 3.4 a atteint +2.0 °C (El Niño fort).'
  },
  {
    id: 'amoc',
    term: 'Circulation Méridienne de Retournement Atlantique',
    abbreviation: 'AMOC (Atlantic Meridional Overturning Circulation)',
    category: 'ocean',
    categoryLabel: 'Océanographie physique',
    shortSummary: 'Le gigantesque tapis roulant océanique qui transporte la chaleur des tropiques vers l\'Europe du Nord.',
    fullExplanation:
      'L\'AMOC comprend le Gulf Stream et les courants profonds de l\'Atlantique Nord. L\'eau chaude remonte vers le nord, s\'évapore, se refroidit, devient plus dense et salée, puis plonge vers les abysses au large du Groenland pour repartir vers le sud. Ce système adoucit considérablement le climat de la France, du Royaume-Uni et de la Scandinavie.',
    scientificDetail: 'Débit : ~18 Sverdrups (18 millions de mètres cubes d\'eau par seconde).',
    climateImpact:
      'La fonte accélérée de la calotte groenlandaise injecte de l\'eau douce non salée, ce qui allège l\'eau de surface et ralentit ce plongeon. Un affaiblissement de l\'AMOC bouleverserait le climat européen.',
    historicalExample: 'Des études paléoclimatiques montrent qu\'un effondrement passé de l\'AMOC a déjà plongé l\'Europe dans des hivers glaciaires.'
  },
  {
    id: 'canicule-marine',
    term: 'Canicule Marine',
    abbreviation: 'MHW (Marine Heatwave)',
    category: 'ocean',
    categoryLabel: 'Océanographie physique',
    shortSummary: 'Période prolongée durant laquelle la température de l\'océan dépasse un seuil de chaleur extrême.',
    fullExplanation:
      'Tout comme l\'air subit des canicules l\'été, l\'océan connaît des vagues de chaleur sous-marines. Une canicule marine est déclarée lorsque la SST dépasse le 90e percentile des températures historiques pour cette saison pendant au moins 5 jours consécutifs.',
    scientificDetail: 'Catégories NOAA : Catégorie 1 (Modérée), Catégorie 2 (Forte), Catégorie 3 (Sévère), Catégorie 4 (Extrême).',
    climateImpact:
      'Catastrophique pour la biodiversité marine : mortalité massive des coraux, étouffement des poissons par baisse de l\'oxygène dissous, prolifération d\'algues toxiques.',
    historicalExample: 'La canicule du Pacifique nord baptisée "The Blob" (2014-2016) a ravagé les populations d\'oiseaux marins et de saumons de l\'Alaska à la Californie.'
  },
  {
    id: 'thermocline',
    term: 'Thermocline Océanique',
    abbreviation: 'Couche de transition thermique',
    category: 'ocean',
    categoryLabel: 'Océanographie physique',
    shortSummary: 'La couche d\'eau charnière où la température chute brutalement entre la surface tiède et les profondeurs glaciales.',
    fullExplanation:
      'Dans les océans tropicaux, l\'eau de surface chauffée par le soleil forme une couche chaude de 50 à 150 mètres d\'épaisseur. Juste en dessous, dans la thermocline, la température s\'effondre rapidement de 25 °C à moins de 5 °C. Lors d\'El Niño, la thermocline s\'enfonce à l\'est du Pacifique.',
    scientificDetail: 'Sépare la couche de mélange superficielle (mixed layer) des eaux bathypélagiques profondes.',
    climateImpact:
      'La profondeur de la thermocline détermine si le vent parvient ou non à faire remonter des eaux fraîches et nutritives vers la surface.',
    historicalExample: 'Les ondes de Kelvin sous-marines se propagent le long de la thermocline à travers tout le Pacifique des semaines avant qu\'El Niño ne soit visible en surface.'
  },
  {
    id: 'upwelling',
    term: 'Upwelling (Remontée d\'eaux profondes)',
    category: 'ocean',
    categoryLabel: 'Océanographie physique',
    shortSummary: 'Remontée verticale d\'eaux sous-marines froides et ultra-riches en nutriments vers la surface.',
    fullExplanation:
      'Sous l\'effet de la rotation de la Terre (force de Coriolis) et des vents réguliers le long des côtes (comme au Pérou, en Californie ou en Mauritanie), les eaux chaudes de surface sont chassées vers le large. Pour combler ce vide, des eaux très froides du fond remontent, apportant nitrates et phosphates.',
    scientificDetail: 'Transport d\'Ekman dirigé à 90° de la direction du vent.',
    climateImpact:
      'Ces zones d\'upwelling couvrent moins de 1 % de la surface des océans mais abritent plus de 20 % des captures mondiales de pêche.',
    historicalExample: 'Lors d\'un fort El Niño, l\'upwelling péruvien est bloqué : les bancs d\'anchois s\'effondrent, ruinant l\'économie de la pêche locale.'
  },
  {
    id: 'oisst',
    term: 'Dataset NOAA OISST v2.1',
    abbreviation: 'DOISST (Daily Optimum Interpolation SST)',
    category: 'instruments',
    categoryLabel: 'Satellites & Données',
    shortSummary: 'Le produit scientifique officiel de la NOAA qui produit chaque jour une carte thermique mondiale à haute précision.',
    fullExplanation:
      'Créé par les centres nationaux d\'information environnementale (NCEI) de la NOAA, OISST v2.1 est la référence dorée de la recherche climatique. Il compile les données quotidiennes depuis septembre 1981 sur une grille mondiale continue à 0.25° de résolution spatiale.',
    scientificDetail: 'Grille mondiale : 720 latitudes × 1440 longitudes = 1 036 800 cellules de calcul quotidiennes.',
    climateImpact:
      'Permet aux scientifiques et aux décideurs politiques de suivre au jour le jour l\'évolution du contenu thermique marin et de détecter les canicules océaniques.',
    historicalExample: 'La version 2.1 a corrigé en 2020 les biais de calibration des anciens capteurs satellites des années 1980 et 1990.'
  },
  {
    id: 'avhrr',
    term: 'Radiomètre Satellitaire AVHRR',
    abbreviation: 'AVHRR (Advanced Very High Resolution Radiometer)',
    category: 'instruments',
    categoryLabel: 'Satellites & Données',
    shortSummary: 'Les capteurs optiques embarqués sur les satellites en orbite polaire pour photographier l\'océan dans l\'infrarouge thermique.',
    fullExplanation:
      'Embarqués sur les satellites de la NOAA et de l\'agence européenne MetOp à environ 830 km d\'altitude, les instruments AVHRR mesurent le rayonnement infrarouge émis par l\'océan. La loi physique du rayonnement du corps noir permet de déduire la température cutanée de l\'eau à distance, de jour comme de nuit.',
    scientificDetail: 'Mesure dans 6 bandes spectrales (dont 3 canaux infrarouges thermiques de 3.7 µm à 12.0 µm).',
    climateImpact:
      'Fournit une couverture mondiale continue deux fois par jour pour chaque point du globe.',
    historicalExample: 'La série des instruments AVHRR fonctionne sans interruption depuis NOAA-6 en 1979 jusqu\'aux satellites actuels.'
  },
  {
    id: 'argo',
    term: 'Réseau de Bouées Argo',
    abbreviation: 'Flotte Internationale Argo',
    category: 'instruments',
    categoryLabel: 'Satellites & Données',
    shortSummary: 'Une armada internationale de 4 000 balises autonomes robotisées qui plongent jusqu\'à 2 000 m de profondeur.',
    fullExplanation:
      'Contrairement aux satellites qui ne voient que la surface, les flotteurs Argo sont des robots sous-marins autonomes. Tous les 10 jours, ils plongent à 2 000 mètres puis remontent à la surface en mesurant en continu la température et la salinité, avant d\'émettre leurs données par satellite.',
    scientificDetail: 'Plus de 4 000 flotteurs actifs en permanence à travers tous les océans du globe.',
    climateImpact:
      'Permet de calibrer les mesures des satellites et de mesurer la chaleur stockée dans les profondeurs de l\'océan (la vraie batterie thermique de la Terre).',
    historicalExample: 'Argo a permis de prouver que 90 % de l\'énergie supplémentaire due à l\'effet de serre est absorbée par les océans profonds.'
  },
  {
    id: 'erddap',
    term: 'Serveur Scientifique ERDDAP',
    abbreviation: 'NOAA CoastWatch ERDDAP',
    category: 'instruments',
    categoryLabel: 'Satellites & Données',
    shortSummary: 'La plateforme logicielle libre développée par la NOAA pour diffuser les données environnementales massives.',
    fullExplanation:
      'ERDDAP est le pont informatique utilisé par notre application. Il permet d\'interroger des téraoctets de données scientifiques complexes (fichiers NetCDF satellite) et de n\'extraire par requête que la petite tranche temporelle et spatiale exacte requise, au format JSON ou CSV.',
    scientificDetail: 'Protocoles supportés : OPeNDAP, WMS, JSON, CSV · Serveur : coastwatch.pfeg.noaa.gov.',
    climateImpact:
      'Démocratise l\'accès ouvert aux données climatiques pour les chercheurs, les gouvernements et le grand public.',
    historicalExample: 'Développé par Bob Simons au NOAA Pacific Fisheries Environmental Laboratory.'
  },
  {
    id: 'global-60',
    term: 'Moyenne Mondiale 60°S – 60°N',
    category: 'zones',
    categoryLabel: 'Régions & Bassins',
    shortSummary: 'L\'indicateur de référence mondial excluant les zones polaires englacées pour une mesure thermique purement marine.',
    fullExplanation:
      'Aux pôles (au-delà de 60°N et 60°S), la banquise empêche de mesurer directement la température de l\'eau liquide libre. En restreignant la moyenne mondiale entre les 60e parallèles, on obtient une série continue ininterrompue représentant plus de 90 % de la surface océanique planétaire.',
    scientificDetail: 'Représente ~335 millions de km² de surface liquide.',
    climateImpact:
      'Cet indicateur est celui qui a déclenché l\'alerte mondiale en 2023 et 2024 en restant au-dessus des records pendant plus de 400 jours consécutifs.',
    historicalExample: 'En mars 2024, la SST globale 60°S-60°N a atteint un pic historique absolu de 21.2 °C.'
  },
  {
    id: 'pdo',
    term: 'Oscillation Décennale du Pacifique',
    abbreviation: 'PDO (Pacific Decadal Oscillation)',
    category: 'enso',
    categoryLabel: 'El Niño & Oscillations',
    shortSummary: 'Un cycle climatique lent qui module les températures du Pacifique Nord sur des périodes de 20 à 30 ans.',
    fullExplanation:
      'Contrairement à El Niño qui varie sur 2 à 7 ans, la PDO est une oscillation à très basse fréquence dans le Pacifique Nord. Elle alterne entre une phase chaude (côtes américaines chaudes, centre du Pacifique froid) et une phase froide.',
    scientificDetail: 'Calculé comme le premier mode de décomposition en fonctions empiriques orthogonales (EOF) de la SST au nord de 20°N.',
    climateImpact:
      'Modifie durablement la trajectoire des tempêtes hivernales sur le Canada et les États-Unis, et régule la productivité biologique du saumon et du phytoplancton.',
    historicalExample: 'Un basculement brutal de phase de la PDO en 1976 a entraîné une décennie de réchauffement marquée sur l\'Alaska.'
  },
  {
    id: 'circulation-walker',
    term: 'Circulation Atmosphérique de Walker',
    category: 'enso',
    categoryLabel: 'El Niño & Oscillations',
    shortSummary: 'La boucle géante de vent qui tourne dans le plan vertical le long de l\'équateur au-dessus du Pacifique.',
    fullExplanation:
      'Au-dessus des eaux chaudes d\'Indonésie, l\'air s\'échauffe, monte en créant des orages puissants, voyage en haute altitude vers l\'est, redescend au-dessus des eaux froides du Pérou, puis revient vers l\'ouest sous forme d\'alizés à la surface. Lors d\'El Niño, cette boucle se brise.',
    scientificDetail: 'Nommée d\'après Sir Gilbert Walker, pionnier des moussons asiatiques.',
    climateImpact:
      'Contrôle la pluviométrie tropicale de l\'Asie du Sud-Est jusqu\'à l\'Amazonie.',
    historicalExample: 'L\'effondrement de la cellule de Walker pendant les années El Niño est la cause directe des grandes sécheresses indonésiennes.'
  }
];
