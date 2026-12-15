(()=>{
  const STORE_KEY='pokemon-champions-language';
  const translations={
    "Registros de combate":"Battle records", "Showdown · Ladder y BO3":"Showdown · Ladder and BO3", "Tu historial de Showdown: resultados, replays y series BO3.":"Your Showdown history: results, replays and BO3 series.", "Ver historial →":"View history →", "Preparar enfrentamientos →":"Prepare matchups →", "06 / MÓDULOS":"06 / MODULES", "VGC · Dobles":"VGC · Doubles", "Formato":"Format",
    'Pokémon Champions · Inicio':'Pokémon Champions · Home', 'Pokémon Champions · Team Builder':'Pokémon Champions · Team Builder', 'Pokémon Champions · Team Builder':'Pokémon Champions · Team Builder',
    'TU CENTRO DE ESTRATEGIA':'YOUR STRATEGY HUB',
    'Prepara tu equipo.':'Build your team.',
    'Domina el combate.':'Master the battle.',
    'Tu espacio para construir equipos, estudiar enfrentamientos y guardar los cálculos importantes. Todo organizado en una sola aplicación.':'Your space to build teams, study matchups and save important calculations. Everything organised in one app.',
    'Abrir Team Builder':'Open Team Builder',
    'Ir a la calculadora':'Go to the Calculator',
    'Equipos creados':'Teams created',
    'Cálculos guardados':'Saved calculations', 'Cálculo guardado':'Saved calculation', 'Velocidades':'Speed tiers',
    'Pokémon por equipo':'Pokémon per team',
    'Tu espacio de trabajo':'Your workspace',
    'Accede directamente a cada herramienta.':'Jump straight to each tool.',
    'Crea tus equipos, configura Pokémon, habilidades, objetos, naturalezas y movimientos.':'Build teams and configure Pokémon, abilities, held items, natures and moves.',
    'Gestionar equipos →':'Manage teams →',
    'Comprueba el daño de tus movimientos y analiza enfrentamientos con las condiciones del combate.':'Calculate move damage and analyse matchups with battle conditions.',
    'Calcular daño →':'Calculate damage →',
    'Guarda resultados por equipo, revisa configuraciones, duplica pruebas y compara escenarios.':'Save results by team, review configurations, duplicate tests and compare scenarios.',
    'Ver biblioteca →':'View library →',
    'Tabla de velocidades':'Speed tiers',
    'Busca Pokémon, ordena sus velocidades y compara los valores de la tabla.':'Search Pokémon, sort their Speed and compare table values.',
    'Consultar velocidades →':'View Speed tiers →',
    'Pokémon Champions · Herramientas de equipo y combate':'Pokémon Champions · Team and battle tools',
    'Los datos se guardan en este navegador.':'Data is saved in this browser.',
    'Inicio':'Home', 'Portada principal':'Main page', 'Creador de equipo':'Team Builder',
    'Crear y editar equipos':'Build and edit teams',
    'Calculadora':'Damage Calculator',
    'Calcular daños y enfrentamientos':'Calculate damage and matchups',
    'Consultar tus pruebas':'Review your saved tests',
    'Velocidades':'Speed tiers', 'Tabla y comparación':'Table and comparison',
    'Analizador de combates':'Battle analyser', 'Preparar enfrentamientos':'Prepare matchups',
    'Nombre del equipo':'Team name', 'Equipos guardados':'Saved teams',
    'Mi equipo':'My team', 'Duplicar':'Duplicate', 'Eliminar':'Delete',
    'Tarjetas':'Cards', 'Lista':'List',
    'Configuración del Pokémon':'Pokémon configuration',
    'OBJETO EQUIPADO':'HELD ITEM', 'HABILIDAD':'ABILITY',
    'Naturaleza':'Nature', 'MOVIMIENTOS':'MOVES',
    'Restaurar Pokémon original':'Restore original Pokémon',
    'Ficha del Pokémon':'Pokémon details',
    'Elige una especie, forma y configuración':'Choose a species, form and configuration',
    'Estadísticas base':'Base stats',
    'Valores base de la especie, sin SP ni naturaleza · El rombo muestra el valor final con SP y naturaleza · Nivel 50':'Species base values, without SP or nature · The radar shows final values with SP and nature · Level 50',
    'Los valores finales usan la fórmula de Pokémon Champions: PS = base + SP + 75; otras estadísticas = suelo((base + SP + 20) × naturaleza).':'Final values use the Pokémon Champions formula: HP = base + SP + 75; other stats = floor((base + SP + 20) × nature).',
    'REPARTO DE SP':'SP DISTRIBUTION',
    'Máx. 32 por estadística · 66 SP en total':'Max. 32 per stat · 66 SP total',
    'Total de SP utilizados':'Total SP used',
    'Análisis de tipos del equipo':'Team type analysis',
    'Coberturas, debilidades y resistencias de tus seis Pokémon.':'Coverage, weaknesses and resistances of your six Pokémon.',
    'Pokémon seleccionado':'Selected Pokémon', 'Equipo completo':'Full team',
    'Formato Showdown':'Showdown format',
    'Pega los seis sets del equipo.':'Paste the six Pokémon sets.',
    'Abrir archivo .txt':'Open .txt file', 'Copiar texto':'Copy text',
    'Descargar .txt':'Download .txt', 'Cargar equipo':'Load team',
    'Nuevo equipo':'New team', 'Guardar equipo':'Save team', 'Compartir':'Share',
    'POKÉMON':'POKÉMON', 'Sin objeto':'No item',
    'Pokémon seleccionado':'Selected Pokémon',
    'Pokémon 1':'Pokémon 1', 'Pokémon 2':'Pokémon 2',
    'ATACANTE':'ATTACKER', 'DEFENSOR':'DEFENDER',
    'Atacante':'Attacker', 'Defensor':'Defender',
    'Movimiento':'Move', 'Movimiento 1':'Move 1', 'Movimiento 2':'Move 2', 'Movimiento 3':'Move 3', 'Movimiento 4':'Move 4',
    'Selecciona un movimiento para ver el daño detallado.':'Select a move to see detailed damage results.',
    'Daño calculado automáticamente con las estadísticas y el set actual.':'Damage is calculated automatically using the current stats and set.',
    'Guardar el cálculo seleccionado en:':'Save the selected calculation to:',
    'Guardar cálculo':'Save calculation',
    'Campo':'Field', 'Formato de combate':'Battle format', 'Singles':'Singles', 'Doubles':'Doubles',
    'Terreno (compartido por ambos Pokémon)':'Terrain (shared by both Pokémon)',
    'Clima (compartido por ambos Pokémon)':'Weather (shared by both Pokémon)',
    'Salas y gravedad (efectos globales)':'Rooms and Gravity (global effects)',
    'Lado izquierdo · afecta al rival que entra aquí':'Left side · affects the opponent entering here',
    'Lado derecho · afecta al rival que entra aquí':'Right side · affects the opponent entering here',
    'Peligros de entrada':'Entry hazards', 'Pantallas':'Screens',
    'Otros efectos de combate':'Other battle effects',
    'Hierba':'Grassy', 'Niebla':'Misty', 'Campo Psíquico':'Psychic Terrain',
    'Sol':'Sun', 'Lluvia':'Rain', 'Tormenta de arena':'Sand', 'Nieve':'Snow',
    'Zona Mágica':'Magic Room', 'Zona Extraña':'Wonder Room',
    'Trampa Rocas':'Stealth Rock', 'Púas':'Spikes',
    'Reflejo':'Reflect', 'Pantalla Luz':'Light Screen',
    'Protección':'Protect', 'Drenadoras':'Leech Seed', 'Pesadilla':'Nightmare',
    'Limpieza Salina':'Salt Cure', 'Carga':'Charge', 'Absorbe Fuego':'Flash Fire',
    'Refuerzo':'Helping Hand', 'Viento Afín':'Tailwind', 'Truco Fuerza':'Power Trick',
    'Compiescolta':'Friend Guard', 'Velo Aurora':'Aurora Veil',
    'Lado izquierdo · afecta al rival que entra aquí':'Left side · affects the opponent entering here',
    'Lado derecho · afecta al rival que entra aquí':'Right side · affects the opponent entering here',
    'Tus enfrentamientos quedan archivados por equipo. Guardarlos aquí no modifica los seis Pokémon del Team Builder.':'Your matchups are archived by team. Saving them here does not change the six Pokémon in Team Builder.',
    'Equipo':'Team', 'Todos los equipos':'All teams',
    'Buscar Pokémon o movimiento…':'Search Pokémon or move…',
    'No hay cálculos guardados para esta selección.':'There are no saved calculations for this selection.',
    'Haz un cálculo, selecciona un movimiento en la calculadora y pulsa «Guardar cálculo».':'Run a calculation, select a move in the calculator and click “Save calculation”.',
    'Ver detalles':'View details', 'Fecha desconocida':'Unknown date',
    'Configuración de ambos Pokémon':'Both Pokémon configurations',
    'Resultados':'Results', 'Daño:':'Damage:', 'Campo:':'Field:',
    'Los cálculos se guardan en este navegador. Usa «Exportar copia» en Team Builder para conservar una copia general de tus equipos; los cálculos guardados tienen su propio almacenamiento en este dispositivo.':'Calculations are saved in this browser. Use “Export backup” in Team Builder to keep a general copy of your teams; saved calculations have their own storage on this device.',
    'Buscar Pokémon':'Search Pokémon', 'Ordenar por':'Sort by', 'Orden':'Order',
    'Cargando Pokémon…':'Loading Pokémon…', 'Datos de tu tabla':'Your table data',
    'Pokémon':'Pokémon', 'Máx.':'Max.', 'Neutra':'Neutral', 'Reducida':'Reduced',
    'Choice Scarf (Máx.)':'Choice Scarf (Max.)', 'Choice Scarf (Neutra)':'Choice Scarf (Neutral)',
    'No se encontraron Pokémon con esa búsqueda.':'No Pokémon matched that search.',
    'Los valores se muestran tal como aparecen en el documento facilitado. «Ref.» conserva la última cifra de referencia de la tabla original.':'Values are shown exactly as they appear in the supplied document. “Ref.” preserves the final reference figure from the original table.',
    'Consulta equipos del meta y prepara enfrentamientos.':'Browse meta teams and prepare matchups.',
    '① Equipos del meta':'① Meta teams', '② Analizador de combates':'② Battle analyser',
    'Equipos del meta · Reglamento M-D':'Meta teams · Regulation M-D',
    'CATÁLOGO LOCAL':'LOCAL CATALOGUE',
    'Catálogo local: 101 registros · 99 composiciones distintas · 2 duplicados exactos conservados.':'Local catalogue: 101 records · 99 distinct compositions · 2 exact duplicates retained.',
    'Importar más equipos desde texto Showdown':'Import more teams from Showdown text',
    'Importar equipos en bloque':'Import teams in bulk',
    'Pega varios equipos seguidos en formato Showdown. Cada equipo debe contener seis Pokémon; no hace falta separarlos ni importarlos uno por uno.':'Paste several teams consecutively in Showdown format. Each team must contain six Pokémon; you do not need to separate or import them one by one.',
    'IMPORTACIÓN MÚLTIPLE':'BULK IMPORT',
    'Añadir todos los equipos pegados':'Add all pasted teams',
    'Guardar catálogo en JSON':'Save catalogue as JSON',
    'Los equipos importados quedan guardados en este navegador.':'Imported teams are saved in this browser.',
    'Buscar equipo o Pokémon':'Search team or Pokémon', 'Ordenar estos equipos':'Sort these teams',
    '1. Prepara el enfrentamiento':'1. Prepare the matchup',
    'TUS EQUIPOS GUARDADOS':'YOUR SAVED TEAMS', 'Tu equipo':'Your team', 'Equipo rival':'Opponent team',
    'Selecciona los Pokémon que hayas identificado.':'Select the Pokémon you have identified.',
    'Formato de Showdown':'Showdown format', 'Datos competitivos':'Competitive data',
    'Puedes cargar un equipo completo desde la pestaña «Equipos del meta».':'You can load a full team from the “Meta teams” tab.',
    'Cargar estadísticas de Pokémon':'Load Pokémon stats',
    'Analizar enfrentamiento':'Analyse matchup', 'Limpiar rival':'Clear opponent',
    'Los cambios se analizan en esta página; no modifican tus equipos guardados.':'Changes are analysed on this page; they do not modify your saved teams.',
    '2. Resumen del enfrentamiento':'2. Matchup summary', 'LECTURA RÁPIDA':'QUICK READ',
    '3. Amenazas del rival y tus respuestas':'3. Opponent threats and your answers',
    '4. Puntos de atención':'4. Points to watch', '5. Sets habituales del rival':'5. Opponent standard sets',
    'Selecciona Pokémon rivales y carga sus datos competitivos.':'Select opposing Pokémon and load their competitive data.',
    'Estadísticas':'Stats', 'Ataque':'Attack', 'Defensa':'Defense', 'At. Especial':'Sp. Atk', 'Def. Especial':'Sp. Def', 'Velocidad':'Speed', 'PS':'HP',
    'Sube':'Raises', 'Baja':'Lowers', 'Sin cambios en estadísticas':'No stat changes',
    'TIPO':'TYPE', 'Físico':'Physical', 'Especial':'Special', 'Estado':'Status',
    'Normal':'Normal', 'Fuego':'Fire', 'Agua':'Water', 'Eléctrico':'Electric', 'Planta':'Grass', 'Hielo':'Ice', 'Lucha':'Fighting', 'Veneno':'Poison', 'Tierra':'Ground', 'Volador':'Flying', 'Psíquico':'Psychic', 'Bicho':'Bug', 'Roca':'Rock', 'Fantasma':'Ghost', 'Dragón':'Dragon', 'Siniestro':'Dark', 'Acero':'Steel', 'Hada':'Fairy',
    'Resistencias':'Resistances', 'Debilidades':'Weaknesses', 'Inmunidades':'Immunities', 'Coberturas':'Coverage',
    'Ningún tipo':'No types', 'Tipos no disponibles para:':'Types unavailable for:',
    'Sin condiciones de campo especiales':'No special field conditions',
    'Cambios guardados automáticamente.':'Changes saved automatically.',
    'Equipo nuevo creado. Edita cada uno de sus seis espacios.':'New team created. Edit each of its six slots.',
    'Equipo duplicado.':'Team duplicated.', 'Equipo eliminado.':'Team deleted.',
    'Movimiento seleccionado:':'Move selected:', 'Movimiento vaciado.':'Move cleared.',
    'Objeto seleccionado.':'Item selected.', 'No hay objetos que coincidan.':'No matching items.',
    'No hay movimientos coincidentes.':'No matching moves.',
    'No hay coincidencias en el catálogo M-D.':'No matches in the M-D catalogue.',
    'Disponible en el catálogo M-D':'Available in the M-D catalogue',
    'Objeto disponible en el catálogo':'Item available in the catalogue',
    'Buscar movimiento…':'Search move…', 'Ej. Focus Sash, Life Orb…':'e.g. Focus Sash, Life Orb…',
    'Ej. Pika, Raichu, Garchomp Mega…':'e.g. Pika, Raichu, Mega Garchomp…',
    'Equipo principal':'Main team', 'Nuevo equipo':'New team', 'Equipo eliminado.':'Team deleted.',
    'Sin instantánea detallada':'No detailed snapshot',
    'Habilidad':'Ability', 'Objeto':'Item', 'Naturaleza':'Nature', 'Movimientos:':'Moves:',
    'Equipo completo':'Full team', 'Atacante':'Attacker', 'Defensor':'Defender',
    'Estadística':'Stat', 'Nivel':'Level', 'Forma':'Form', 'Género':'Gender', 'Tipo':'Type', 'Tipo tera':'Tera Type', 'Etapa':'Stage', 'Total':'Total', 'Base':'Base', 'SP':'SP',
    'Salud':'Health', 'Porcentaje de salud':'Health percentage', 'PS actuales / máximos':'Current / maximum HP',
    'Exportar':'Export', 'Importar':'Import', 'Exportar copia':'Export backup',
    'Sin Pokémon':'No Pokémon', 'Sin objeto':'No item', 'Sin habilidad':'No ability',
    'Crea un equipo.':'Build a team.',
    'Pokémon Champions · Tabla de velocidades':'Pokémon Champions · Speed tiers',
    'Pokémon Champions · Creador de equipos':'Pokémon Champions · Team Builder',
    'Pokémon Champions · Calculadora de daño':'Pokémon Champions · Damage Calculator',
    'Calculadora de daño Pokémon':'Pokémon Damage Calculator',
    'Pokémon Champions · Cálculos guardados':'Pokémon Champions · Saved calculations',
    'Preparación competitiva · Pokémon Champions':'Competitive preparation · Pokémon Champions',
    'Preparación competitiva':'Competitive preparation',
    'TABLA DE VELOCIDADES':'SPEED TIERS', 'CÁLCULOS GUARDADOS':'SAVED CALCULATIONS',
    'TU CENTRO DE ESTRATEGIA':'YOUR STRATEGY HUB', 'POKÉMON CHAMPIONS · PREPARACIÓN':'POKÉMON CHAMPIONS · PREPARATION',
    'REGULACIÓN M-D':'REGULATION M-D', 'Equipo seleccionado':'Selected team',
    'Ninguno':'None', 'Ninguna':'None', 'Ninguna habilidad':'No ability',
    'Estadísticas base':'Base stats', 'Reparto de SP':'SP distribution',
    'Objeto equipado':'Held item', 'Habilidad normal · oculta':'Standard · hidden ability',
    'Naturaleza neutral':'Neutral nature', 'Sin objeto equipado':'No held item',
    'Guardar cambios':'Save changes', 'Cancelar':'Cancel', 'Confirmar':'Confirm',
    'Cerrar':'Close', 'Volver':'Back', 'Cargando…':'Loading…',
  };
  const reverseTranslations=Object.fromEntries(Object.entries(translations).map(([source,target])=>[target,source]));
  // Official Pokémon move names (English -> Spanish). The simulator keeps English IDs;
  // only the visible label changes, so calculations and imported/exported sets stay intact.
  const pokemonNames={
    'Fake Out':'Sorpresa','Zap Cannon':'Electrocañón','Thunderbolt':'Rayo','Thunder':'Trueno',
    'Protect':'Protección','Focus Blast':'Onda certera','Close Combat':'A bocajarro',
    'Shadow Ball':'Bola sombra','Make It Rain':'Fiebre dorada','U-turn':'Ida y vuelta',
    'Volt Switch':'Voltiocambio','Parting Shot':'Última palabra','Knock Off':'Desarme',
    'Sucker Punch':'Golpe bajo','Iron Head':'Cabeza de hierro','Kowtow Cleave':'Genufendiente',
    'King’s Shield':'Escudo real','King\'s Shield':'Escudo real','Swords Dance':'Danza espada',
    'Stealth Rock':'Trampa rocas','Spikes':'Púas','Toxic Spikes':'Púas tóxicas',
    'Sticky Web':'Red viscosa','Rapid Spin':'Giro rápido','Defog':'Despejar',
    'Tailwind':'Viento afín','Trick Room':'Espacio raro','Icy Wind':'Viento hielo',
    'Heat Wave':'Onda ígnea','Earthquake':'Terremoto','High Horsepower':'Fuerza equina',
    'Rock Slide':'Avalancha','Stone Edge':' Roca afilada'.trim(),'Flare Blitz':'Envite ígneo',
    'Overheat':'Sofoco','Flamethrower':'Lanzallamas','Fire Blast':'Llamarada',
    'Hydro Pump':'Hidrobomba','Surf':'Surf','Scald':'Escaldar','Water Spout':'Salpicar',
    'Ice Beam':'Rayo hielo','Blizzard':'Ventisca','Freeze-Dry':'Liofilización',
    'Moonblast':'Fuerza lunar','Dazzling Gleam':'Brillo mágico','Play Rough':'Carantoña',
    'Draco Meteor':'Cometa draco','Dragon Pulse':'Pulso dragón','Dragon Claw':'Garra dragón',
    'Outrage':' enfado'.trim(),'Roost':'Respiro','Recover':'Recuperación','Slack Off':'Relajo',
    'Will-O-Wisp':'Fuego fatuo','Thunder Wave':'Onda trueno','Toxic':'Tóxico',
    'Encore':'Otra vez','Taunt':'Mofa','Helping Hand':'Refuerzo','Follow Me':'Señuelo',
    'Rage Powder':'Polvo ira','Wide Guard':'Vastaguardia','Quick Guard':'Anticipo',
    'Fake Tears':'Llanto falso','Nasty Plot':'Maquinación','Calm Mind':'Paz mental',
    'Bulk Up':'Corpulencia','Dragon Dance':'Danza dragón','Agility':'Agilidad',
    'Extreme Speed':'Velocidad extrema','Quick Attack':'Ataque rápido','Bullet Punch':'Puño bala',
    'Mach Punch':'Ultrapuño','Aqua Jet':'Acua jet','Ice Shard':'Canto helado',
    'Grassy Glide':'Fitoimpulso','Wild Charge':'Voltio cruel','Play Rough':'Carantoña',
    'Drain Punch':'Puño drenaje','Body Press':'Plancha','Body Slam':'Golpe cuerpo',
    'Facade':'Imagen','Return':'Retribución','Frustration':'Frustración','Explosion':'Explosión',
    'Self-Destruct':'Autodestrucción','Protect':'Protección','Detect':'Detección',
    'Substitute':'Sustituto','Baton Pass':'Relevo','Trick':'Truco','Switcheroo':'Trapicheo',
    'Foul Play':'Juego sucio','Dark Pulse':'Pulso umbrío','Crunch':'Triturar',
    'Bite':'Mordisco','Pursuit':'Persecución','Shadow Sneak':'Sombra vil',
    'Phantom Force':'Golpe fantasma','Poltergeist':'Poltergeist','Shadow Claw':'Garra umbría',
    'Air Slash':'Tajo aéreo','Hurricane':' vendaval'.trim(),'Brave Bird':'Pájaro osado',
    'Dual Wingbeat':'Aleteo doble','Aerial Ace':'Golpe aéreo','Pollen Puff':'Bola de polen',
    'Uproar':'Alboroto','Hyper Voice':'Vozarrón','Boomburst':'Estruendo',
    'Energy Ball':'Energibola','Giga Drain':'Gigadrenado','Leaf Storm':'Lluevehojas',
    'Leaf Blade':'Hoja aguda','Wood Hammer':'Mazazo','Power Whip':'Latigazo',
    'Razor Leaf':'Hoja afilada','Solar Beam':'Rayo solar','Leech Seed':'Drenadoras',
    'Spore':'Espora','Sleep Powder':'Somnífero','Stun Spore':'Paralizador',
    'Powder Snow':'Nieve polvo','Electroweb':'Electrotela','Discharge':'Chispazo',
    'Thunder Punch':'Puño trueno','Wildbolt Storm':'Electormenta',
    'Electro Shot':'Electroimpacto','Electro Drift':'Deriva eléctrica',
    'Iron Defense':'Defensa férrea','Body Slam':'Golpe cuerpo','Gyro Ball':'Giro bola',
    'Heavy Slam':'Cuerpo pesado','Flash Cannon':'Foco resplandor','Meteor Mash':'Puño meteoro',
    'Bullet Seed':'Recurrente','Pin Missile':' misil pin'.trim(),'Icicle Crash':'Chuzos',
    'Icicle Spear':'Carámbano','Triple Axel':'Triple axel','High Jump Kick':'Patada salto',
    'Close Combat':'A bocajarro','Superpower':'Fuerza bruta','Low Kick':'Patada baja',
    'Drain Punch':'Puño drenaje','Cross Chop':'Tajo cruzado','Aura Sphere':'Esfera aural',
    'Psyshock':'Psicocarga','Psychic':'Psíquico','Psycho Cut':'Psicocorte',
    'Expanding Force':'Expansión mental','Trick Room':'Espacio raro',
    'Memento':'Legado','Parting Shot':'Última palabra','Haze':'Niebla',
    'Clear Smog':'Niebla clara','Roar':'Rugido','Whirlwind':'Remolino',
    'Dragon Tail':'Cola dragón','Circle Throw':'Llave giro','Yawn':'Bostezo',
    'Encore':'Otra vez','Disable':'Anulación','Imprison':'Sellar',
    'Perish Song':'Canto mortal','Protect':'Protección','Wide Guard':'Vastaguardia',
    'Helping Hand':'Refuerzo','Quick Guard':'Anticipo','Follow Me':'Señuelo',
    'Fake Out':'Sorpresa','Feint':'Amago','Extreme Speed':'Velocidad extrema',
    // Objetos competitivos
    'Life Orb':'Vidasfera','Choice Scarf':'Pañuelo elegido','Choice Band':'Cinta elegida',
    'Choice Specs':'Gafas elegidas','Focus Sash':'Banda focus','Assault Vest':'Chaleco asalto',
    'Leftovers':'Restos','Rocky Helmet':'Casco dentado','Heavy-Duty Boots':'Botas gruesas',
    'Clear Amulet':'Amuleto puro','Covert Cloak':'Capa furtiva','Eviolite':'Mineral evolutivo',
    'Sitrus Berry':'Baya zidra','Lum Berry':'Baya ziuela','Safety Goggles':'Gafas protectoras',
    'Mental Herb':'Hierba mental','Weakness Policy':'Seguro debilidad','Booster Energy':'Energía potenciadora',
    'Black Glasses':'Gafas de sol','Mystic Water':'Agua mística','Charcoal':'Carbón',
    'Miracle Seed':'Semilla milagro','Magnet':'Imán','Never-Melt Ice':'Antiderretir',
    'Expert Belt':'Cinta experto','Life Orb':'Vidasfera','Wide Lens':'Lupa',
    // Habilidades
    'Defiant':'Competitivo','Supreme Overlord':'General supremo','Intimidate':'Intimidación',
    'Pressure':'Presión','Inner Focus':'Foco interno','Prankster':'Bromista',
    'Regenerator':'Regeneración','Levitate':'Levitación','Mold Breaker':'Rompemoldes',
    'Adaptability':'Adaptable','Huge Power':'Potencia','Guts':'Agallas',
    'Technician':'Experto','Protean':'Mutatipo','Libero':'Líbero','Unaware':'Ignorante',
    'Flash Fire':'Absorbe fuego','Water Absorb':'Absorbe agua','Volt Absorb':'Absorbe electricidad',
    'Lightning Rod':'Pararrayos','Swift Swim':'Nado rápido','Chlorophyll':'Clorofila',
    'Drought':'Sequía','Drizzle':'Llovizna','Sand Stream':'Chorro arena','Snow Warning':'Nevada',
    // Naturalezas
    'Adamant':'Firme','Jolly':'Alegre','Timid':'Miedosa','Modest':'Modesta',
    'Brave':'Audaz','Quiet':'Mansa','Bold':'Osada','Calm':'Serena',
    'Careful':'Cauta','Impish':'Agitada','Relaxed':'Plácida','Sassy':'Grosera',
    'Naive':'Ingenua','Hasty':'Activa','Lonely':'Huraña','Naughty':'Pícara',
    'Lax':'Floja','Rash':'Alocada','Mild':'Afable','Gentle':'Amable',
    'Bashful':'Tímida','Docile':'Dócil','Hardy':'Fuerte','Quirky':'Rara','Serious':'Seria'
  };


  Object.assign(translations,{
    'TU CENTRO DE ESTRATEGIA':'YOUR STRATEGY HUB',
    'Pokémon Champions · Regulación M-D':'Pokémon Champions · Regulation M-D',
    'Prepara tu equipo.':'Build your team.',
    'Domina el combate.':'Master the battle.',
    'Tu espacio para construir equipos, estudiar enfrentamientos y guardar los cálculos importantes. Todo organizado en una sola aplicación.':'Your space to build teams, study matchups and save important calculations. Everything organised in one app.',
    'Abrir Team Builder':'Open Team Builder',
    'Ir a la calculadora':'Go to the Calculator',
    'Equipos creados':'Teams created',
    'Pokémon por equipo':'Pokémon per team',
    'Tu espacio de trabajo':'Your workspace',
    'Accede directamente a cada herramienta.':'Jump straight to each tool.',
    'Crear y editar equipos':'Build and edit teams',
    'Calcular daños y enfrentamientos':'Calculate damage and matchups',
    'Consultar tus pruebas':'Review your saved tests',
    'Tabla y comparación':'Table and comparison',
    'Creador de equipo':'Team Builder',
    'Gestionar equipos →':'Manage teams →',
    'Calculadora':'Damage Calculator',
    'Calcular daño →':'Calculate damage →',
    'Cálculos guardados':'Saved calculations',
    'Ver biblioteca →':'View library →',
    'Tabla de velocidades':'Speed tiers',
    'Velocidades':'Speed tiers',
    'Consultar velocidades →':'View Speed tiers →',
    'Pokémon Champions · Herramientas de equipo y combate':'Pokémon Champions · Team and battle tools',
    'Los datos se guardan en este navegador.':'Data is saved in this browser.',
    'Análisis de tipos del equipo':'Team Type Analysis',
    'Análisis de tipos':'Type Analysis',
    'Coberturas, debilidades y resistencias de tus seis Pokémon.':'Coverage, weaknesses and resistances for your six Pokémon.',
    'Debilidades':'Weaknesses','Resistencias':'Resistances','Inmunidades':'Immunities',
    'Ningún tipo':'No types','Tipos no disponibles para:':'Types unavailable for:',
    'Pokémon seleccionado':'Selected Pokémon','Equipo completo':'Full team',
    'Nevada':'Snow Warning','Fuego':'Fire','Agua':'Water','Eléctrico':'Electric',
    'Planta':'Grass','Hielo':'Ice','Lucha':'Fighting','Veneno':'Poison',
    'Tierra':'Ground','Volador':'Flying','Psíquico':'Psychic','Bicho':'Bug',
    'Roca':'Rock','Fantasma':'Ghost','Dragón':'Dragon','Siniestro':'Dark',
    'Acero':'Steel','Hada':'Fairy','Normal':'Normal'
  });
  Object.assign(reverseTranslations,Object.fromEntries(Object.entries(translations).map(([es,en])=>[en,es])));

  Object.assign(pokemonNames,{
    'Accelerock':'Roca veloz','Acoso':'Infestación','Acrobatics':'Acróbata','Aerial Ace':'Golpe aéreo',
    'Ancient Power':'Poder pasado','Armor Cannon':'Cañón armadura','Aurora Veil':'Velo aurora',
    'Baton Pass':'Relevo','Beat Up':'Paliza','Body Press':'Plancha','Brave Bird':'Pájaro osado',
    'Bulldoze':'Terratemblor','Burn Up':'Llama final','Burning Jealousy':'Envidia ardiente',
    'Calm Mind':'Paz mental','Charm':'Encanto','Clangorous Soul':' resonancia'.trim(),
    'Crush Grip':'Prensión','Dark Pulse':'Pulso umbrío','Darkest Lariat':'Lariat oscuro',
    'Detect':'Detección','Dire Claw':'Garra Nociva','Doodle':'Dibujo','Double Shock':'Electroderrape',
    'Double-Edge':'Doble filo','Dragon Darts':' драко dardos'.replace(' драко','Cola'),
    'Dragon Energy':'Dracoenergía','Draining Kiss':' beso drenaje'.trim(),'Drill Run':'Excavar',
    'Drum Beating':'Batería','Earth Power':'Tierra viva','Electro Ball':'Bola voltio',
    'Electroweb':'Electrotela','Encore':'Otra vez','Endure':'Aguante','Entrainment':'Danza amiga',
    'Eruption':'Estallido','Expanding Force':'Vasta fuerza','Explosion':'Explosión',
    'Extreme Speed':'Velocidad extrema','Facade':'Imagen','Fake Tears':'Llanto falso',
    'Final Gambit':'Sacrificio','Fire Punch':'Puño fuego','First Impression':'Escaramuza',
    'Fissure':'Fisura','Flamethrower':'Lanzallamas','Flash Cannon':'Foco resplandor',
    'Flip Turn':'Viraje','Follow Me':'Señuelo','Freeze-Dry':'Liofilización',
    'Giga Drain':'Gigadrenado','Gigaton Hammer':'Martillo colosal','Glaive Rush':'Asalto espadón',
    'Grass Knot':'Hierba lazo','Grassy Glide':'Fitoimpulso','Gunk Shot':'Lanzamugre',
    'Hammer Arm':'Machada','Head Smash':'Testarazo','Heal Pulse':'Pulso cura',
    'Heat Wave':'Onda ígnea','Heavy Slam':'Cuerpo pesado','Helping Hand':'Refuerzo',
    'High Horsepower':'Fuerza equina','High Jump Kick':'Patada salto','Hurricane':'Vendaval',
    'Hyper Beam':'Hiperrayo','Hyper Voice':'Vozarrón','Ice Beam':'Rayo hielo',
    'Ice Punch':'Puño hielo','Ice Shard':'Canto helado','Ice Spinner':'Giro hielo',
    'Icicle Crash':'Chuzos','Icy Wind':'Viento hielo','Imprison':'Sellar',
    'Iron Defense':'Defensa férrea','Iron Head':'Cabeza de hierro','Knock Off':'Desarme',
    'Kowtow Cleave':'Genufendiente','Last Resort':'Última baza','Last Respects':'Homenaje póstumo',
    'Leaf Blade':'Hoja aguda','Leech Life':'Chupavidas','Leech Seed':'Drenadoras',
    'Life Dew':'Gota vital','Light Screen':'Pantalla luz','Liquidation':'Acua cola',
    'Low Kick':'Patada baja','Luster Purge':'Resplandor','Magma Storm':'Lluvia ígnea',
    'Matcha Gotcha':'Hachazo de matcha','Meteor Mash':'Puño meteoro','Mirror Coat':'Manto espejo',
    'Mist Ball':'Bola neblina','Moonblast':'Fuerza lunar','Moonlight':'Luz lunar',
    'Mortal Spin':'Giro mortífero','Mud Shot':'Disparo lodo','Muddy Water':'Agua lodosa',
    'Mystical Fire':'Llama embrujada','Nasty Plot':'Maquinación','Order Up':'Oído cocina',
    'Outrage':'Enfado','Overheat':'Sofoco','Parting Shot':'Última palabra',
    'Perish Song':'Canto mortal','Phantom Force':'Golpe fantasma','Play Rough':'Carantoña',
    'Poison Jab':'Puya nociva','Population Bomb':'Lluvia de balas','Power Gem':'Joya de luz',
    'Power Whip':'Latigazo','Psych Up':'Más psique','Psychic':'Psíquico',
    'Psychic Fangs':'Psicocolmillo','Psychic Noise':'Psicorruido','Quick Attack':'Ataque rápido',
    'Quick Guard':'Anticipo','Rage Powder':'Polvo ira','Rain Dance':'Danza lluvia',
    'Recover':'Recuperación','Reflect':'Reflejo','Rising Voltage':'Alto voltaje',
    'Rock Slide':'Avalancha','Rock Tomb':'Tumba rocas','Roost':'Respiro','Round':'Canon',
    'Sacred Sword':'Espada santa','Sandstorm':'Torm. arena','Scale Shot':'Ráfaga escamas',
    'Scary Face':'Cara susto','Scorching Sands':'Arenas ardientes','Screech':'Chirrido',
    'Shadow Ball':'Bola sombra','Shadow Claw':'Garra umbría','Shadow Sneak':'Sombra vil',
    'Skill Swap':'Intercambio','Sludge Bomb':'Bomba lodo','Snarl':'Alarido',
    'Soak':'Anegar','Solar Beam':'Rayo solar','Sparkling Aria':'Aria burbuja',
    'Spikes':'Púas','Spiky Shield':'Barrera espinosa','Spirit Break':'Choque anímico',
    'Stealth Rock':'Trampa rocas','Steel Roller':'Allanador férreo','Stomping Tantrum':'Pataleta',
    'Stone Edge':'Roca afilada','Stored Power':'Poder reserva','Storm Throw':'Llave giro',
    'Strength Sap':'Absorbefuerza','Substitute':'Sustituto','Sucker Punch':'Golpe bajo',
    'Sunny Day':'Día soleado','Superpower':'Fuerza bruta','Swords Dance':'Danza espada',
    'Synthesis':'Síntesis','Tailwind':'Viento afín','Taunt':'Mofa','Throat Chop':'Golpe mordaza',
    'Thunder':'Trueno','Thunder Cage':'Electrojaula','Thunder Punch':'Puño trueno',
    'Thunder Wave':'Onda trueno','Thunderbolt':'Rayo','Topsy-Turvy':'Reversión',
    'Toxic':'Tóxico','Trick':'Truco','Trick Room':'Espacio raro','U-turn':'Ida y vuelta',
    'Volt Switch':'Voltiocambio','Volt Tackle':'Placaje eléctrico','Water Shuriken':'Shuriken de agua',
    'Wave Crash':'Envite acuático','Weather Ball':'Meteorobola','Wild Charge':'Voltio cruel',
    'Will-O-Wisp':'Fuego fatuo','Wood Hammer':'Mazazo','Worry Seed':'Abatidoras','Yawn':'Bostezo',
    // Traducciones oficiales de habilidades presentes en los equipos guardados
    'Adaptability':'Adaptable','Armor Tail':'Cola armadura','Battle Bond':'Fuerte vínculo',
    'Blaze':'Mar llamas','Clear Body':'Cuerpo puro','Commander':'Comandar',
    'Competitive':'Competitivo','Contrary':'Respondón','Costar':'Compatriota',
    'Cursed Body':'Cuerpo maldito','Disguise':'Disfraz','Defiant':'Competitivo',
    'Dragon\'s Maw':'Mandíbula dragón','Emergency Exit':'Retirada','Flower Veil':'Velo flor',
    'Frisk':' cacheo'.trim(),'Gale Wings':'Alas vendaval','Good as Gold':'Cuerpo áureo',
    'Grassy Surge':'Herbogénesis','Hospitality':'Hospitalidad','Hyper Cutter':'Corte fuerte',
    'Ice Body':'Gélido','Iron Fist':'Puño férreo','Justified':'Justiciero','Leaf Guard':'Defensa hoja',
    'Liquid Voice':'Voz fluida','Magic Bounce':'Espejo mágico','Mega Sol':'Mega Sol',
    'Merciless':'Ensañamiento','Natural Cure':'Cura natural','Own Tempo':'Ritmo propio',
    'Pixilate':'Piel feérica','Poison Heal':'Antídoto','Poison Touch':'Toque tóxico',
    'Psychic Surge':'Psicogénesis','Queenly Majesty':'Regia presencia','Rock Head':'Cabeza roca',
    'Sand Rush':'Ímpetu arena','Sand Veil':'Velo arena','Slow Start':'Inicio lento',
    'Snow Cloak':'Manto níveo','Solar Power':'Poder solar','Solid Rock':'Roca sólida',
    'Soundproof':'Insonorizar','Speed Boost':'Impulso','Stamina':'Resistencia',
    'Stance Change':'Cambio táctico','Storm Drain':'Colector','Swarm':'Enjambre',
    'Synchronize':'Sincronía','Thermal Exchange':'Termoconversión','Thick Fat':'Sebo',
    'Torrent':'Torrente','Tough Claws':'Garra dura','Toxic Boost':'Ímpetu tóxico',
    'Toxic Debris':'Restos tóxicos','Transistor':'Transistor','Unburden':'Liviano',
    'Unnerve':'Nerviosismo','Water Compaction':'Hidrorrefuerzo','Weak Armor':'Armadura frágil',
    'Zero to Hero':'Cambio heroico'
  });

  // Revisión ampliada de nombres oficiales. Se traducen etiquetas completas,
  // nunca IDs internos usados por el simulador.
  Object.assign(pokemonNames, {
    // Movimientos frecuentes y nombres oficiales contrastados
    'Aerial Ace':'Golpe Aéreo','Acrobatics':'Acróbata','Acid Spray':'Bomba Ácida',
    'Air Slash':'Tajo Aéreo','Aqua Jet':'Acua Jet','Aqua Cutter':'Tajo Acuático',
    'Aqua Step':'Danza Acuática','Aura Sphere':'Esfera Aural','Avalanche':'Alud',
    'Baby-Doll Eyes':'Ojitos Tiernos','Baton Pass':'Relevo','Blizzard':'Ventisca',
    'Body Press':'Plancha Corporal','Boomburst':'Estruendo','Brave Bird':'Pájaro Osado',
    'Brick Break':'Demolición','Bug Buzz':'Zumbido','Bullet Seed':'Semilladora',
    'Calm Mind':'Paz Mental','Close Combat':'A Bocajarro','Dark Pulse':'Pulso Umbrío',
    'Dazzling Gleam':'Brillo Mágico','Draco Meteor':'Cometa Draco','Dragon Dance':'Danza Dragón',
    'Dragon Pulse':'Pulso Dragón','Dragon Tail':'Cola Dragón','Draining Kiss':'Beso Drenaje',
    'Earth Power':'Tierra Viva','Earthquake':'Terremoto','Electro Shot':'Electrorrayo',
    'Electro Ball':'Bola Voltio','Electroweb':'Electrotela','Energy Ball':'Energibola',
    'Extreme Speed':'Velocidad Extrema','Fake Tears':'Llanto Falso','Fire Fang':'Colmillo Ígneo',
    'Fire Punch':'Puño Fuego','Flare Blitz':'Envite Ígneo','Flash Cannon':'Foco Resplandor',
    'Flamethrower':'Lanzallamas','Flower Trick':'Truco Floral','Focus Blast':'Onda Certera',
    'Foul Play':'Juego Sucio','Giga Drain':'Gigadrenado','Glacial Lance':'Lanza Glacial',
    'Glare':'Deslumbrar','Grass Knot':'Hierba Lazo','Grassy Glide':'Fitoimpulso',
    'Gyro Ball':'Giro Bola','Heat Wave':'Onda Ígnea','Heavy Slam':'Cuerpo Pesado',
    'High Horsepower':'Fuerza Equina','Hydro Pump':'Hidrobomba','Ice Beam':'Rayo Hielo',
    'Ice Shard':'Canto Helado','Icicle Spear':'Carámbano','Icy Wind':'Viento Hielo',
    'Iron Defense':'Defensa Férrea','Iron Head':'Cabeza de Hierro','Knock Off':'Desarme',
    'Leaf Blade':'Hoja Aguda','Leaf Storm':'Lluevehojas','Leech Seed':'Drenadoras',
    'Life Dew':'Gota Vital','Low Kick':'Patada Baja','Mach Punch':'Ultrapuño',
    'Make It Rain':'Fiebre Dorada','Meteor Mash':'Puño Meteoro','Moonblast':'Fuerza Lunar',
    'Nasty Plot':'Maquinación','Play Rough':'Carantoña','Poison Jab':'Puya Nociva',
    'Protect':'Protección','Psychic Fangs':'Psicocolmillo','Psyshock':'Psicocarga',
    'Quick Attack':'Ataque Rápido','Rage Powder':'Polvo Ira','Rapid Spin':'Giro Rápido',
    'Recover':'Recuperación','Roost':'Respiro','Scald':'Escaldar','Shadow Ball':'Bola Sombra',
    'Shadow Sneak':'Sombra Vil','Sludge Bomb':'Bomba Lodo','Spikes':'Púas',
    'Stealth Rock':'Trampa Rocas','Stone Edge':'Roca Afilada','Sucker Punch':'Golpe Bajo',
    'Tailwind':'Viento Afín','Thunderbolt':'Rayo','Thunder Wave':'Onda Trueno',
    'Trick Room':'Espacio Raro','U-turn':'Ida y Vuelta','Volt Switch':'Voltiocambio',
    'Waterfall':'Cascada','Wild Charge':'Voltio Cruel','Will-O-Wisp':'Fuego Fatuo',
    'X-Scissor':'Tijera X','Zap Cannon':'Electrocañón',
    // Objetos
    'Assault Vest':'Chaleco Asalto','Choice Band':'Cinta Elegida',
    'Choice Scarf':'Pañuelo Elegido','Choice Specs':'Gafas Elegidas',
    'Covert Cloak':'Capa Furtiva','Eviolite':'Mineral Evolutivo',
    'Focus Sash':'Banda Focus','Heavy-Duty Boots':'Botas Gruesas',
    'Leftovers':'Restos','Life Orb':'Vidasfera','Lum Berry':'Baya Ziuela',
    'Mental Herb':'Hierba Mental','Rocky Helmet':'Casco Dentado',
    'Safety Goggles':'Gafas Protectoras','Sitrus Berry':'Baya Zidra',
    'Sitrus Berry':'Baya Zidra','Clear Amulet':'Amuleto Puro',
    'Booster Energy':'Energía Potenciadora','Loaded Dice':'Dado Trucado',
    'Punching Glove':'Guante de Boxeo','Red Card':'Tarjeta Roja',
    'Weakness Policy':'Seguro Debilidad','Throat Spray':'Pañuelo de Voz',
    // Habilidades: Defiant y Competitive son distintas
    'Defiant':'Competitivo','Competitive':'Tenacidad',
    'Intimidate':'Intimidación','Regenerator':'Regeneración',
    'Prankster':'Bromista','Unaware':'Ignorante','Sheer Force':'Potencia Bruta',
    'Technician':'Experto','Protean':'Mutatipo','Libero':'Líbero',
    'Supreme Overlord':'General Supremo','Supersweet Syrup':'Néctar Dulce',
    // Naturalezas
    'Adamant':'Firme','Bold':'Osada','Brave':'Audaz','Calm':'Serena',
    'Careful':'Cauta','Impish':'Agitada','Jolly':'Alegre','Modest':'Modesta',
    'Quiet':'Mansa','Timid':'Miedosa','Relaxed':'Plácida','Sassy':'Grosera',
    'Naive':'Ingenua','Naughty':'Pícara','Rash':'Alocada','Lonely':'Huraña',
    'Mild':'Afable','Hasty':'Activa','Lax':'Floja','Gentle':'Amable',
    'Hardy':'Fuerte','Docile':'Dócil','Serious':'Seria','Bashful':'Tímida',
    'Quirky':'Rara'
  });
  // Corregir nombres que antes estaban mal traducidos o tenían variantes no oficiales.
  Object.assign(pokemonNames, {
    'Body Press':'Plancha Corporal','Dual Wingbeat':'Ala Bis',
    'Electro Shot':'Electrorrayo','Bullet Seed':'Semilladora',
    'Icicle Spear':'Carámbano','Defiant':'Competitivo','Competitive':'Tenacidad'
  });



  Object.assign(pokemonNames,{
    'Chandelurite':'Chandelurita','Chesnaughtite':'Chesnaughtita','Chimechite':'Chimechita',
    'Chople Berry':'Baya Pomaro','Clefablite':'Clefablita','Coba Berry':'Baya Caoca',
    'Colbur Berry':'Baya Dillo','Crabominite':'Crabominita','Delphoxite':'Delphoxita',
    'Dragalgeite':'Dragalgita','Dragoninite':'Dragoninita','Drampanite':'Drampanita',
    'Eelektrossite':'Eelektrossita','Emboarite':'Emboarita','Excadrite':'Excadrillita',
    'Fairy Feather':'Pluma Hada','Falinksite':'Falinksite','Feraligite':'Feraligatríta',
    'Floettite':'Floettita','Froslassite':'Froslassita','Garchompite Z':'Garchompita Z',
    'Glimmoranite':'Glimmoranita','Golisopite':'Golisopodita','Golurkite':'Golurkita',
    'Greninjite':'Greninjita','Hawluchanite':'Hawluchanita','Kasib Berry':'Baya Dillo',
    'Kebia Berry':'Baya Kebia','King\'s Rock':'Roca del Rey','Leek':'Puerro',
    'Lucarionite Z':'Lucarionita Z','Malamarite':'Malamarita','Mawileite':'Mawilita',
    'Meganiumite':'Meganiumita','Meowsticite':'Meowsticita','Pyroarite':'Pyroarita',
    'Raichunite X':'Raichunita X','Raichunite Y':'Raichunita Y','Sceptileite':'Sceptilita',
    'Scolipedeite':'Scolipedita','Scovillainite':'Scovillainita','Scraftyite':'Scraftyita',
    'Skarmorite':'Skarmorita','Staraptorite':'Staraptorita','Starminite':'Starminita',
    'Victreebelite':'Victreebelita'
  });

  Object.assign(pokemonNames,{
    'Abomasite':'Abomasnowita','Absolite':'Absolita','Absolite Z':'Absolita Z',
    'Adrenaline Orb':'Esfera Adrenalina','Aerodactylite':'Aerodactylita','Aggronite':'Aggronita',
    'Air Balloon':'Globo Helio','Alakazite':'Alakazamita','Altarianite':'Altarianita',
    'Ampharosite':'Ampharosita','Aspear Berry':'Baya Perasi','Assault Vest':'Chaleco Asalto',
    'Audinite':'Audinita','Babiri Berry':'Baya Baribá','Banettite':'Banettita',
    'Barbaracleite':'Barbaraclita','Baxcalibrite':'Baxcalibrita','Beedrillite':'Beedrillita',
    'Big Root':'Raíz Grande','Binding Band':'Banda Atadura','Black Belt':'Cinturón Negro',
    'Black Glasses':'Gafas de Sol','BrightPowder':'Polvo Brillo','Charcoal':'Carbón',
    'Charti Berry':'Baya Alcho','Cheri Berry':'Baya Zreza','Chesto Berry':'Baya Atania',
    'Chilan Berry':'Baya Chilan','Choice Band':'Cinta Elegida','Choice Scarf':'Pañuelo Elegido',
    'Choice Specs':'Gafas Elegidas','Damp Rock':'Roca Lluvia','Dragon Fang':'Colmillo Dragón',
    'Eject Button':'Botón Escape','Electric Seed':'Semilla Eléctrica','Expert Belt':'Cinta Experto',
    'Flame Orb':'Llamasfera','Focus Band':'Cinta Focus','Focus Sash':'Banda Focus',
    'Grassy Seed':'Semilla Hierba','Haban Berry':'Baya Rimoya','Hard Stone':'Piedra Dura',
    'Heat Rock':'Roca Calor','Icy Rock':'Roca Helada','Iron Ball':'Bola Férrea',
    'King’s Rock':'Roca del Rey','King\'s Rock':'Roca del Rey','Leppa Berry':'Baya Ziuela',
    'Light Ball':'Bola Luz','Light Clay':'Refleluz','Magnet':'Imán','Metal Coat':'Metalocapa',
    'Metronome':'Metrónomo','Miracle Seed':'Semilla Milagro','Mirror Herb':'Hierba Espejo',
    'Misty Seed':'Semilla Bruma','Muscle Band':'Banda X','Mystic Water':'Agua Mística',
    'Never-Melt Ice':'Antiderretir','Normal Gem':'Gema Normal','Occa Berry':'Baya Caoca',
    'Oran Berry':'Baya Aranja','Passho Berry':'Baya Pasio','Payapa Berry':'Baya Payapa',
    'Pecha Berry':'Baya Meloc','Persim Berry':'Baya Caquic','Poison Barb':'Flecha Veneno',
    'Psychic Seed':'Semilla Psique','Quick Claw':'Garra Rápida','Rawst Berry':'Baya Safre',
    'Rindo Berry':'Baya Tamar','Roseli Berry':'Baya Hibis','Scope Lens':'Periscopio',
    'Sharp Beak':'Pico Afilado','Shed Shell':'Muda Concha','Shell Bell':'Campana Concha',
    'Shuca Berry':'Baya Acardo','Silk Scarf':'Pañuelo Seda','SilverPowder':'Polvo Plata',
    'Smooth Rock':'Roca Suave','Soft Sand':'Arena Fina','Spell Tag':'Hechizo',
    'Starf Berry':'Baya Enigma','Tanga Berry':'Baya Drasi','Terrain Extender':'Cubresuelos',
    'Toxic Orb':'Toxisfera','TwistedSpoon':'Cuchara Torcida','Wacan Berry':'Baya Gualot',
    'White Herb':'Hierba Blanca','Wide Lens':'Lupa','Wise Glasses':'Gafas Especiales',
    'Yache Berry':'Baya Rimoya','Zoom Lens':'Telescopio',
    'Abomasnowite':'Abomasnowita','Baxcalibrite':'Baxcalibrita',
    'Venusaurite':'Venusaurita','Charizardite X':'Charizardita X','Charizardite Y':'Charizardita Y',
    'Blastoisinite':'Blastoisita','Gengarite':'Gengarita','Kangaskhanite':'Kangaskhanita',
    'Pinsirite':'Pinsirita','Gyaradosite':'Gyaradosita','Aerodactylite':'Aerodactylita',
    'Mewtwonite X':'Mewtwoita X','Mewtwonite Y':'Mewtwoita Y','Ampharosite':'Ampharosita',
    'Scizorite':'Scizorita','Heracronite':'Heracronita','Houndoominite':'Houndoominita',
    'Tyranitarite':'Tyranitarita','Blazikenite':'Blazikenita','Gardevoirite':'Gardevoirita',
    'Mawilite':'Mawilita','Aggronite':'Aggronita','Medichamite':'Medichamita',
    'Manectite':'Manectita','Banettite':'Banettita','Absolite':'Absolita',
    'Latiasite':'Latiasita','Latiosite':'Latiosita','Lucarionite':'Lucarionita',
    'Abomasite':'Abomasnowita','Galladite':'Galladita','Audinite':'Audinita',
    'Diancite':'Diancita','Metagrossite':'Metagrossita','Salamencite':'Salamencita',
    'Lopunnite':'Lopunnita','Garchompite':'Garchompita','Sceptilite':'Sceptilita',
    'Swampertite':'Swampertita','Sablenite':'Sableynita','Altarianite':'Altarianita',
    'Sharpedonite':'Sharpedonita','Cameruptite':'Cameruptita','Glalitite':'Glalitita',
    'Steelixite':'Steelixita','Pidgeotite':'Pidgeotita','Slowbronite':'Slowbronita',
    'Beedrillite':'Beedrillita','Pidgeotite':'Pidgeotita',
    'Defiant':'Competitivo','Competitive':'Tenacidad','Intimidate':'Intimidación',
    'Pressure':'Presión','Inner Focus':'Foco Interno','Prankster':'Bromista',
    'Regenerator':'Regeneración','Levitate':'Levitación','Mold Breaker':'Rompemoldes',
    'Adaptability':'Adaptable','Huge Power':'Potencia','Guts':'Agallas','Technician':'Experto',
    'Protean':'Mutatipo','Libero':'Líbero','Unaware':'Ignorante','Flash Fire':'Absorbe Fuego',
    'Water Absorb':'Absorbe Agua','Volt Absorb':'Absorbe Electricidad','Lightning Rod':'Pararrayos',
    'Swift Swim':'Nado Rápido','Chlorophyll':'Clorofila','Drought':'Sequía','Drizzle':'Llovizna',
    'Sand Stream':'Chorro Arena','Snow Warning':'Nevada','Sheer Force':'Potencia Bruta',
    'Supreme Overlord':'General Supremo','Supersweet Syrup':'Néctar Dulce','Clear Body':'Cuerpo Puro',
    'Cursed Body':'Cuerpo Maldito','Electric Surge':'Electrogénesis','Tough Claws':'Garra Dura',
    'Cute Charm':'Gran Encanto','Magic Guard':'Muro Mágico','Solar Power':'Poder Solar',
    'Thick Fat':'Sebo','Shadow Tag':'Sombratrampa','Moody':'Veleta','Swarm':'Enjambre',
    'Overgrow':'Espesura','Sniper':'Francotirador','Soundproof':'Insonorizar','Justified':'Justiciero',
    'Shed Skin':'Mudar','Unnerve':'Nerviosismo','Own Tempo':'Ritmo Propio',
    'Synchronize':'Sincronía','Tangled Feet':'Tumbos','Analytic':'Cálculo Final',
    'Rain Dish':'Cura Lluvia','Quick Feet':'Pies Rápidos','Static':'Electricidad Estática',
    'Gluttony':'Gula','Steadfast':'Impasible','No Guard':'Indefenso','Mega Launcher':'Megadisparador',
    'Contrary':'Respondón','Big Pecks':'Sacapecho','Quick Draw':'Mano Rápida','Rock Head':'Cabeza Roca',
    'Imposter':'Impostor','Limber':'Flexibilidad','Fur Coat':'Pelaje Recio','Rattled':'Cobardía',
    'Trace':'Calco','Shell Armor':'Caparazón','Snow Cloak':'Manto Níveo','Filter':'Filtro',
    'Hyper Cutter':'Corte Fuerte','Anger Point':'Irascible','Parental Bond':'Amor Filial',
    'Fairy Aura':'Aura Feérica','Dark Aura':'Aura Oscura'
  });
  const extraTranslations={
    'Sin habilidad registrada':'No ability registered','No hay habilidades registradas para esta entrada':'No abilities registered for this entry',
    'Elige una de las':'Choose one of the','habilidades disponibles':'available abilities',
    '174 objetos disponibles en la Regulación M-D':'174 items available in Regulation M-D',
    'Elige un objeto':'Choose an item','Seleccionar objeto':'Select item',
    'Sin objeto':'No item','Sin habilidad':'No ability','Objeto':'Held item','Habilidad':'Ability',
    'Objeto equipado':'Held item','OBJETO EQUIPADO':'HELD ITEM','HABILIDAD':'ABILITY',
    'Calculadora de daño':'Damage Calculator','Cálculos guardados':'Saved calculations',
    'Tabla de velocidades':'Speed tiers','Analizador de combates':'Battle analyser',
    'No hay cálculos guardados para esta selección.':'There are no saved calculations for this selection.',
    'Buscar Pokémon o movimiento…':'Search Pokémon or move…','Buscar equipo o Pokémon':'Search team or Pokémon',
    'Ordenar por':'Sort by','Velocidad máxima':'Maximum Speed','Velocidad efectiva':'Effective Speed',
    'Velocidad calculada':'Calculated Speed','Pañuelo Elegido':'Choice Scarf','Viento Afín':'Tailwind',
    'No hay Pokémon que coincidan con esa búsqueda.':'No Pokémon match that search.',
    'No se encontraron Pokémon con esa búsqueda.':'No Pokémon found for that search.',
    'Cargando Pokémon…':'Loading Pokémon…','Selecciona un equipo…':'Select a team…',
    'Guardar cálculo':'Save calculation','Ver detalles':'View details','Eliminar':'Delete',
    'Duplicar':'Duplicate','Equipo rival':'Opponent team','Amenazas del rival y tus respuestas':'Opponent threats and your answers',
    'Puntos de atención':'Points to watch','Sets habituales del rival':'Common opponent sets',
    'Preparación competitiva':'Competitive preparation','Datos competitivos':'Competitive data',
    'Analizar enfrentamiento':'Analyze matchup','Limpiar rival':'Clear opponent',
    'Objeto:':'Held item:','Habilidad:':'Ability:','Naturaleza:':'Nature:'
  };
  Object.assign(translations,extraTranslations);

  Object.assign(reverseTranslations,Object.fromEntries(Object.entries(translations).map(([es,en])=>[en,es])));
  const reversePokemonNames=Object.fromEntries(Object.entries(pokemonNames).map(([en,es])=>[es,en]));

  window.appLanguage=()=>lang;
  window.appDisplayCompetitiveName=(name)=>{if(!name)return name;return lang==='es'?(pokemonNames[name]||name):(reversePokemonNames[name]||name);};
  window.appCanonicalCompetitiveName=(name)=>{if(!name)return name;return reversePokemonNames[name]||name;};
  const translateValue=(value)=>{
    if(!value)return value;
    if(lang==='es')return pokemonNames[value]||reverseTranslations[value]||null;
    return reversePokemonNames[value]||translations[value]||null;
  };

  const wordMap={
    'Inicio':'Home','Portada':'Page','principal':'main','Nombre':'Name','equipo':'team','Equipo':'Team',
    'guardar':'save','Guardar':'Save','Cargar':'Load','Nuevo':'New','Duplicar':'Duplicate','Eliminar':'Delete',
    'Configuración':'Configuration','del':'of the','Pokémon':'Pokémon','seleccionado':'selected','seleccionada':'selected',
    'Objeto':'Item','equipado':'held','Habilidad':'Ability','Naturaleza':'Nature','Movimientos':'Moves','Movimiento':'Move',
    'Estadísticas':'Stats','estadísticas':'stats','Ataque':'Attack','Defensa':'Defense','Velocidad':'Speed',
    'Fuego':'Fire','Agua':'Water','Eléctrico':'Electric','Planta':'Grass','Hielo':'Ice','Lucha':'Fighting','Veneno':'Poison','Tierra':'Ground','Volador':'Flying','Psíquico':'Psychic','Bicho':'Bug','Roca':'Rock','Fantasma':'Ghost','Dragón':'Dragon','Siniestro':'Dark','Acero':'Steel','Hada':'Fairy',
    'Resistencias':'Resistances','Debilidades':'Weaknesses','Inmunidades':'Immunities','Análisis':'Analysis',
    'Equipo':'Team','completo':'full','Físico':'Physical','Especial':'Special','Estado':'Status','Sin':'No','objeto':'item',
    'Atacante':'Attacker','Defensor':'Defender','Daño':'Damage','Cálculo':'Calculation','cálculo':'calculation',
    'Buscar':'Search','Ordenar':'Sort','por':'by','Orden':'Order','Tabla':'Table','velocidades':'Speed tiers',
    'Importar':'Import','Exportar':'Export','duplicado':'duplicate','guardados':'saved','Guardados':'Saved',
    'naturaleza':'nature','base':'base','reparto':'distribution','Total':'Total','utilizados':'used','Nivel':'Level',
    'Baja':'Lowers','Sube':'Raises','Sin':'No','cambios':'changes','en':'in','tipos':'types','Tipo':'Type',
    'Habilidad':'Ability','Forma':'Form','Género':'Gender','PS':'HP','Potencia':'Power',
    'Terreno':'Terrain','Clima':'Weather','Ninguno':'None','Ninguna':'None',
    'Seleccionar':'Select','Selecciona':'Select','Seleccionado':'Selected','Seleccionada':'Selected',
    'Establecer':'Set','Limpiar':'Clear','Reiniciar':'Reset','Detalles':'Details',
    'Amenazas':'Threats','Respuestas':'Answers','Rival':'Opponent','Enfrentamiento':'Matchup',
    'Preparar':'Prepare','Análisis':'Analysis','Resumen':'Summary','Comparar':'Compare',
    'Categoría':'Category','Daño':'Damage','Probabilidad':'Chance','Precisión':'Accuracy',
    'Crítico':'Critical','Críticos':'Critical hits','Efectos':'Effects','Efecto':'Effect',
    'Pantalla':'Screen','Pantallas':'Screens','Gravedad':'Gravity','Velocidades':'Speed tiers',
    'Jugador':'Player','Equipo':'Team','Equipos':'Teams','Oponente':'Opponent',
    'Guardar':'Save','Cargar':'Load','Exportar':'Export','Importar':'Import'
  };
  const exactAttrs={
    'Abrir menú':'Open menu','Cerrar':'Close','Buscar movimiento':'Search move','Buscar Pokémon':'Search Pokémon',
    'Abrir archivo .txt':'Open .txt file','Cerrar menú':'Close menu'
  };
  const originals=new WeakMap(), originalAttrs=new WeakMap();
  let lang='es';
  const escapeRe=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  function setAttrIfChanged(el,attr,value){if(el.getAttribute(attr)!==value)el.setAttribute(attr,value);}

  function translateCompound(value){
    const pairs=lang==='es'
      ? [...Object.entries(pokemonNames),...Object.entries(Object.fromEntries(Object.entries(translations).map(([es,en])=>[en,es])))]
      : [...Object.entries(reversePokemonNames),...Object.entries(translations)];
    let result=value;
    pairs.sort((a,b)=>b[0].length-a[0].length).forEach(([from,to])=>{
      if(!from||from===to)return;
      const escaped=escapeRe(from);
      result=result.replace(new RegExp(`(^|[^\\p{L}\\p{N}])${escaped}(?=$|[^\\p{L}\\p{N}])`,'giu'),(m,prefix)=>prefix+to);
    });
    return result;
  }

  function translateText(node){
    if(!node||!node.parentElement)return;
    if(node.parentElement.closest('script,style,textarea,pre,code,option[data-no-translate]'))return;
    if(!originals.has(node))originals.set(node,node.nodeValue);
    const source=originals.get(node);
    const trimmed=source.trim();if(!trimmed)return;
    let out=translateValue(trimmed);
    if(!out&&lang==='en')out=translations[trimmed]||(!trimmed.includes(' ')?wordMap[trimmed]||trimmed:trimmed);
    if(!out)out=translateCompound(trimmed);
    const leading=source.match(/^\s*/)?.[0]||'',trailing=source.match(/\s*$/)?.[0]||'';
    const result=leading+(out||trimmed)+trailing;if(node.nodeValue!==result)node.nodeValue=result;
  }
  function translateElement(el){
    if(el.nodeType===Node.TEXT_NODE){translateText(el);return;}
    if(el.nodeType!==Node.ELEMENT_NODE)return;
    if(el.tagName==='SCRIPT'||el.tagName==='STYLE'||el.tagName==='TEXTAREA'||el.tagName==='CODE'||el.tagName==='PRE')return;
    const attrs=['placeholder','title','aria-label','aria-description'];
    let store=originalAttrs.get(el);if(!store){store={};originalAttrs.set(el,store);}
    attrs.forEach(attr=>{if(!el.hasAttribute(attr))return;if(!(attr in store))store[attr]=el.getAttribute(attr);const src=store[attr];if(lang==='es')setAttrIfChanged(el,attr,src);else setAttrIfChanged(el,attr,exactAttrs[src]||translateValue(src)||src);});
    el.childNodes.forEach(translateElement);
  }
  function makeControl(className){
    const wrap=document.createElement('div');wrap.className=className;
    const label=document.createElement('label');label.textContent='Idioma';
    const select=document.createElement('select');select.setAttribute('aria-label','Idioma / Language');
    const es=document.createElement('option');es.value='es';es.textContent='Español';
    const en=document.createElement('option');en.value='en';en.textContent='English';
    select.append(es,en);select.value=lang;select.addEventListener('change',()=>setLanguage(select.value));
    wrap.append(label,select);return wrap;
  }
  function addLanguageControls(){
    const home=document.body.hasAttribute('data-language-home');
    const top=document.querySelector('.top,header.top');
    const menu=document.querySelector('.menu-drawer');
    const nav=document.querySelector('.nav');
    if(home&&top&&!top.querySelector('.home-language-control')){
      const wrap=makeControl('app-language-control home-language-control');const menuWrap=top.querySelector('.menu-wrap');top.insertBefore(wrap,menuWrap||null);
    }else if(menu&&!menu.querySelector('.menu-language-control')){
      menu.appendChild(makeControl('app-language-control menu-language-control'));
    }else if(!menu&&nav&&!nav.querySelector('.menu-language-control')){
      nav.appendChild(makeControl('app-language-control menu-language-control'));
    }else if(!menu&&!nav&&!document.querySelector('.app-language-control')){
      document.body.appendChild(makeControl('app-language-control floating-language-control'));
    }
  }
  function setLanguage(next){lang=next==='en'?'en':'es';try{localStorage.setItem(STORE_KEY,lang)}catch(e){}document.documentElement.lang=lang;document.title=lang==='en'?(originalTitle==='Pokémon Champions · Team Builder'?originalTitle:(translations[originalTitle]||originalTitle)):(originalTitle==='Pokémon Champions · Team Builder'?'Pokémon Champions · Creador de equipo':(reverseTranslations[originalTitle]||originalTitle));document.querySelectorAll('.app-language-control select').forEach(s=>s.value=lang);document.querySelectorAll('.app-language-control label').forEach(l=>l.textContent=lang==='en'?'Language':'Idioma');document.querySelectorAll('body *').forEach(el=>{el.childNodes.forEach(n=>{if(n.nodeType===Node.TEXT_NODE)translateText(n)});const a=originalAttrs.get(el);if(a)Object.keys(a).forEach(k=>{if(el.hasAttribute(k)){const v=a[k];setAttrIfChanged(el,k,lang==='es'?v:(exactAttrs[v]||translateValue(v)||v));}})});document.dispatchEvent(new CustomEvent('app-language-changed',{detail:{language:lang}}));}
  const originalTitle=document.title;
  try{lang=localStorage.getItem(STORE_KEY)==='en'?'en':'es'}catch(e){}
  addLanguageControls();
  const observer=new MutationObserver(records=>{for(const r of records){if(r.type==='childList')r.addedNodes.forEach(n=>{if(n.isConnected)translateElement(n)});else if(r.type==='characterData')translateText(r.target);else if(r.type==='attributes'&&r.target.isConnected)translateElement(r.target);}});
  observer.observe(document.documentElement,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['placeholder','title','aria-label','aria-description']});
  setLanguage(lang);
})();
